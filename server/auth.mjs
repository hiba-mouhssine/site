import crypto from 'node:crypto';
import { queryOne } from './db.mjs';

const IS_PROD = process.argv.includes('--prod') || process.env.NODE_ENV === 'production';

// En production : aucun secret par défaut n'est toléré, le serveur refuse de démarrer.
if (IS_PROD) {
  const missing = [];
  if (!process.env.ADMIN_SECRET || process.env.ADMIN_SECRET.length < 24) missing.push('ADMIN_SECRET (24+ caractères)');
  if (!process.env.ADMIN_ACCESS_KEY) missing.push('ADMIN_ACCESS_KEY');
  if (!process.env.ADMIN_PASSWORD_HASH && !process.env.ADMIN_PASSWORD) missing.push('ADMIN_PASSWORD_HASH (ou ADMIN_PASSWORD)');
  if (process.env.ADMIN_PASSWORD === 'badrphone2026') missing.push('ADMIN_PASSWORD (valeur par défaut interdite)');
  if (missing.length) {
    console.error(`[SECURITY] Variables d'environnement manquantes ou non sûres en production : ${missing.join(', ')}`);
    process.exit(1);
  }
}

// Aucun secret codé en dur : si une variable manque (dev), une valeur aléatoire est générée
// pour la session, ce qui désactive de fait la connexion admin tant que .env n'est pas rempli.
const randomValue = () => crypto.randomBytes(24).toString('hex');
const SECRET = process.env.ADMIN_SECRET || randomValue();
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || randomValue();
if (!process.env.ADMIN_PASSWORD && !process.env.ADMIN_PASSWORD_HASH) {
  console.warn('[SECURITY] ADMIN_PASSWORD / ADMIN_PASSWORD_HASH manquant dans .env — connexion admin impossible.');
}
const EPHEMERAL_ACCESS_KEY = crypto.randomBytes(16).toString('hex');
const ADMIN_ACCESS_KEY = process.env.ADMIN_ACCESS_KEY || EPHEMERAL_ACCESS_KEY;

if (!process.env.ADMIN_ACCESS_KEY) {
  console.warn('[SECURITY] ADMIN_ACCESS_KEY manquant dans .env — clé éphémère générée pour cette session (dev uniquement).');
}

export const ADMIN_COOKIE_NAME = 'bp_admin_session';
const ADMIN_SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 heures
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes
const loginAttempts = new Map();

function safeEqual(a, b) {
  const bufA = crypto.createHash('sha256').update(String(a ?? '')).digest();
  const bufB = crypto.createHash('sha256').update(String(b ?? '')).digest();
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminAccessKey(candidate) {
  if (!candidate || typeof candidate !== 'string') return false;
  return safeEqual(candidate.trim(), ADMIN_ACCESS_KEY);
}

export function verifyCredentials(username, password) {
  if (!username || !password) return false;
  if (!safeEqual(String(username), ADMIN_USER)) return false;
  if (process.env.ADMIN_PASSWORD_HASH) {
    return verifyPassword(String(password), process.env.ADMIN_PASSWORD_HASH);
  }
  return safeEqual(String(password), ADMIN_PASSWORD);
}

export function parseCookies(req) {
  const header = req?.headers?.cookie;
  const out = {};
  if (!header) return out;
  for (const part of String(header).split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}

function isHttpsRequest(req) {
  const proto = String(req?.headers?.['x-forwarded-proto'] || '').toLowerCase();
  return Boolean(req?.secure || proto.includes('https'));
}

export function setAdminSessionCookie(req, res, token) {
  const maxAgeSec = Math.floor(ADMIN_SESSION_TTL_MS / 1000);
  const parts = [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/',
    `Max-Age=${maxAgeSec}`,
  ];
  if (isHttpsRequest(req)) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearAdminSessionCookie(req, res) {
  const parts = [
    `${ADMIN_COOKIE_NAME}=`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/',
    'Max-Age=0',
  ];
  if (isHttpsRequest(req)) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function getClientIp(req) {
  const fwd = String(req?.headers?.['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || req?.ip || req?.socket?.remoteAddress || 'unknown';
}

export function checkAdminRateLimit(ip) {
  const entry = loginAttempts.get(ip);
  if (!entry) return { blocked: false, retryAfterSec: 0 };
  const now = Date.now();
  if (entry.blockedUntil && entry.blockedUntil > now) {
    return { blocked: true, retryAfterSec: Math.ceil((entry.blockedUntil - now) / 1000) };
  }
  if (entry.blockedUntil && entry.blockedUntil <= now) {
    loginAttempts.delete(ip);
  }
  return { blocked: false, retryAfterSec: 0 };
}

export function recordAdminLoginFailure(ip) {
  const now = Date.now();
  const prev = loginAttempts.get(ip);
  if (!prev || now - prev.firstAttemptAt > LOCKOUT_MS) {
    loginAttempts.set(ip, { count: 1, firstAttemptAt: now, blockedUntil: 0 });
    return { blocked: false, remaining: MAX_LOGIN_ATTEMPTS - 1, retryAfterSec: 0 };
  }
  const nextCount = prev.count + 1;
  if (nextCount >= MAX_LOGIN_ATTEMPTS) {
    const blockedUntil = now + LOCKOUT_MS;
    loginAttempts.set(ip, { count: nextCount, firstAttemptAt: prev.firstAttemptAt, blockedUntil });
    return { blocked: true, remaining: 0, retryAfterSec: Math.ceil(LOCKOUT_MS / 1000) };
  }
  loginAttempts.set(ip, { ...prev, count: nextCount });
  return { blocked: false, remaining: MAX_LOGIN_ATTEMPTS - nextCount, retryAfterSec: 0 };
}

export function clearAdminLoginFailures(ip) {
  loginAttempts.delete(ip);
}

export function createAdminToken(username) {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      sub: username,
      exp: Date.now() + ADMIN_SESSION_TTL_MS,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  if (!safeEqual(sig, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (Date.now() > data.exp) return null;
    if (data.role && data.role !== 'admin') return null;
    return data;
  } catch {
    return null;
  }
}

export function requireAdmin(req, res, next) {
  const cookies = parseCookies(req);
  const auth = req.headers.authorization || '';
  const bearerToken = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const token = cookies[ADMIN_COOKIE_NAME] || bearerToken;
  const user = verifyAdminToken(token);
  if (!user) {
    return res.status(401).json({ error: 'Authentification administrateur requise.' });
  }
  req.admin = user;
  next();
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, keyHex] = stored.split(':');
  try {
    const derived = crypto.scryptSync(String(password), salt, 64);
    const keyBuf = Buffer.from(keyHex, 'hex');
    if (derived.length !== keyBuf.length) return false;
    return crypto.timingSafeEqual(derived, keyBuf);
  } catch {
    return false;
  }
}

export function createTechToken(tech) {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'technicien',
      id: Number(tech.id),
      telephone: tech.telephone,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 30,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyTechToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  if (!safeEqual(sig, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (Date.now() > data.exp || data.role !== 'technicien') return null;
    return data;
  } catch {
    return null;
  }
}

async function resolveActiveTechnicienFromReq(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const decoded = verifyTechToken(token);
  if (!decoded?.id) return null;
  const tech = await queryOne(
    'SELECT id, nom, boutique_nom, telephone, ville, adresse, remise_defaut, is_active, date_creation FROM techniciens WHERE id = ? AND is_active = 1',
    [Number(decoded.id)]
  );
  if (!tech) return null;
  return {
    ...tech,
    id: Number(tech.id),
    remise_defaut: Number(tech.remise_defaut || 0),
    is_active: Boolean(Number(tech.is_active)),
  };
}

export async function requireTechnicien(req, res, next) {
  try {
    const tech = await resolveActiveTechnicienFromReq(req);
    if (!tech) {
      return res.status(401).json({ error: 'Authentification technicien requise.' });
    }
    req.technicien = tech;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Authentification technicien invalide.' });
  }
}

export async function optionalTechnicien(req, res, next) {
  try {
    req.technicien = await resolveActiveTechnicienFromReq(req);
    if (req.technicien) {
      res.setHeader('Vary', 'Authorization');
    }
  } catch {
    req.technicien = null;
  }
  next();
}
