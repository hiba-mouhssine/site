import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import pg from 'pg';
import { parseBackupSql } from './sql-parser.mjs';

const { Pool } = pg;

export const DB_MODE = process.env.DATABASE_URL ? 'postgres' : 'sqlite';
const SQLITE_PATH = path.resolve(process.cwd(), 'data', 'badrphone.sqlite');

let sqliteDb = null;
let pgPool = null;

function convertPlaceholders(sql) {
  let idx = 0;
  let inSingle = false;
  let out = '';
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    if (ch === "'") {
      inSingle = !inSingle;
      out += ch;
    } else if (ch === '?' && !inSingle) {
      idx++;
      out += `$${idx}`;
    } else {
      out += ch;
    }
  }
  return out;
}

export async function getDbClient() {
  if (DB_MODE === 'postgres') {
    if (!pgPool) {
      const conn = process.env.DATABASE_URL;
      const needsSsl = !/localhost|127\.0\.0\.1/i.test(conn);
      pgPool = new Pool({
        connectionString: conn,
        ssl: needsSsl ? { rejectUnauthorized: false } : false,
      });
    }
    return pgPool;
  }
  if (!sqliteDb) {
    fs.mkdirSync(path.dirname(SQLITE_PATH), { recursive: true });
    sqliteDb = new DatabaseSync(SQLITE_PATH);
    sqliteDb.exec('PRAGMA busy_timeout = 5000;');
    try {
      sqliteDb.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    } catch {
      sqliteDb.exec('PRAGMA foreign_keys = ON;');
    }
  }
  return sqliteDb;
}

export async function queryAll(sql, params = []) {
  const client = await getDbClient();
  if (DB_MODE === 'postgres') {
    const res = await client.query(convertPlaceholders(sql), params);
    return res.rows;
  }
  return client.prepare(sql).all(...params);
}

export async function queryOne(sql, params = []) {
  const rows = await queryAll(sql, params);
  return rows[0] || null;
}

export async function executeSql(sql, params = []) {
  const client = await getDbClient();
  if (DB_MODE === 'postgres') {
    const res = await client.query(convertPlaceholders(sql), params);
    return { rowCount: res.rowCount, rows: res.rows };
  }
  const info = client.prepare(sql).run(...params);
  return { rowCount: info.changes, lastInsertRowid: Number(info.lastInsertRowid || 0) };
}

export async function execScript(sql) {
  const client = await getDbClient();
  if (DB_MODE === 'postgres') {
    await client.query(sql);
  } else {
    client.exec(sql);
  }
}

export const POSTGRES_SCHEMA = `
CREATE TABLE IF NOT EXISTS parametres_site (
  cle VARCHAR(80) PRIMARY KEY,
  valeur TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS regions (
  id INTEGER PRIMARY KEY,
  libelle VARCHAR(120) NOT NULL,
  tarif_livraison NUMERIC(10,2) NOT NULL DEFAULT 35
);

CREATE TABLE IF NOT EXISTS villes (
  id INTEGER PRIMARY KEY,
  libelle VARCHAR(120) NOT NULL,
  region_id INTEGER NOT NULL REFERENCES regions(id),
  tarif_livraison NUMERIC(10,2) NOT NULL DEFAULT 35,
  delai_livraison VARCHAR(60) NOT NULL DEFAULT '24h à 72h ouvrables'
);

CREATE TABLE IF NOT EXISTS familles (
  id INTEGER PRIMARY KEY,
  code VARCHAR(80) NOT NULL,
  libelle VARCHAR(200) NOT NULL,
  libelle_ori VARCHAR(200),
  slug VARCHAR(120) NOT NULL UNIQUE,
  groupe_univers VARCHAR(80) NOT NULL,
  icone VARCHAR(60) DEFAULT 'package',
  ordre INTEGER DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS marques (
  id INTEGER PRIMARY KEY,
  nom VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  is_featured INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS articles (
  id INTEGER PRIMARY KEY,
  code VARCHAR(80) NOT NULL,
  code_barre VARCHAR(60),
  libelle VARCHAR(200) NOT NULL,
  slug VARCHAR(160) NOT NULL UNIQUE,
  description TEXT,
  specs_json TEXT,
  prix_vente NUMERIC(12,2) NOT NULL,
  prix_ancien NUMERIC(12,2),
  prix_technicien NUMERIC(12,2),
  prix_achat_ht NUMERIC(12,2),
  stock_reel INTEGER NOT NULL DEFAULT 0,
  famille_id INTEGER NOT NULL REFERENCES familles(id),
  marque_id INTEGER REFERENCES marques(id),
  marque_nom VARCHAR(100),
  image_url TEXT,
  is_featured INTEGER NOT NULL DEFAULT 0,
  is_new INTEGER NOT NULL DEFAULT 0,
  is_bestseller INTEGER NOT NULL DEFAULT 0,
  is_pack INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  date_creation VARCHAR(40)
);

CREATE INDEX IF NOT EXISTS idx_articles_famille ON articles(famille_id);
CREATE INDEX IF NOT EXISTS idx_articles_marque ON articles(marque_id);
CREATE INDEX IF NOT EXISTS idx_articles_prix ON articles(prix_vente);
CREATE INDEX IF NOT EXISTS idx_articles_active ON articles(is_active);

CREATE TABLE IF NOT EXISTS techniciens (
  id SERIAL PRIMARY KEY,
  nom VARCHAR(120) NOT NULL,
  boutique_nom VARCHAR(150),
  telephone VARCHAR(40) NOT NULL UNIQUE,
  ville VARCHAR(100),
  adresse TEXT,
  password_hash TEXT NOT NULL,
  remise_defaut NUMERIC(5,2) NOT NULL DEFAULT 0,
  access_token VARCHAR(64) UNIQUE,
  is_active INTEGER NOT NULL DEFAULT 1,
  date_creation VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS commandes (
  id SERIAL PRIMARY KEY,
  numero_commande VARCHAR(40) NOT NULL UNIQUE,
  technicien_id INTEGER,
  type_client VARCHAR(30) NOT NULL DEFAULT 'normal',
  client_nom VARCHAR(120) NOT NULL,
  client_telephone VARCHAR(40) NOT NULL,
  client_email VARCHAR(120),
  region_id INTEGER,
  ville_id INTEGER,
  ville_nom VARCHAR(120) NOT NULL,
  adresse TEXT NOT NULL,
  notes TEXT,
  mode_paiement VARCHAR(60) NOT NULL DEFAULT 'Paiement à la livraison',
  sous_total NUMERIC(12,2) NOT NULL,
  frais_livraison NUMERIC(12,2) NOT NULL DEFAULT 0,
  total NUMERIC(12,2) NOT NULL,
  acompte_requis INTEGER NOT NULL DEFAULT 0,
  statut VARCHAR(40) NOT NULL DEFAULT 'En attente',
  statut_paiement VARCHAR(40) NOT NULL DEFAULT 'Non payée',
  montant_paye NUMERIC(12,2) NOT NULL DEFAULT 0,
  date_paiement VARCHAR(40),
  numero_facture VARCHAR(40),
  is_archived INTEGER NOT NULL DEFAULT 0,
  archived_at VARCHAR(40),
  date_creation VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS commande_lignes (
  id SERIAL PRIMARY KEY,
  commande_id INTEGER NOT NULL REFERENCES commandes(id) ON DELETE CASCADE,
  article_id INTEGER NOT NULL,
  code VARCHAR(80),
  libelle VARCHAR(200) NOT NULL,
  prix_unitaire NUMERIC(12,2) NOT NULL,
  quantite INTEGER NOT NULL,
  sous_total NUMERIC(12,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS avis_articles (
  id SERIAL PRIMARY KEY,
  article_id INTEGER NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  auteur_nom VARCHAR(100) NOT NULL,
  note INTEGER NOT NULL,
  commentaire TEXT NOT NULL,
  date_creation VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS demandes_b2b (
  id SERIAL PRIMARY KEY,
  entreprise VARCHAR(150) NOT NULL,
  contact_nom VARCHAR(120) NOT NULL,
  telephone VARCHAR(40) NOT NULL,
  email VARCHAR(120) NOT NULL,
  ville VARCHAR(100),
  famille_interet VARCHAR(150),
  quantite_estimee VARCHAR(80),
  message TEXT NOT NULL,
  statut VARCHAR(40) NOT NULL DEFAULT 'Nouvelle',
  date_creation VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS messages_contact (
  id SERIAL PRIMARY KEY,
  nom VARCHAR(120) NOT NULL,
  telephone VARCHAR(40) NOT NULL,
  email VARCHAR(120),
  sujet VARCHAR(160) NOT NULL,
  numero_commande VARCHAR(40),
  message TEXT NOT NULL,
  statut VARCHAR(40) NOT NULL DEFAULT 'Non lu',
  date_creation VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS blog_articles (
  id INTEGER PRIMARY KEY,
  titre VARCHAR(200) NOT NULL,
  slug VARCHAR(160) NOT NULL UNIQUE,
  categorie VARCHAR(80) NOT NULL,
  resume TEXT NOT NULL,
  contenu TEXT NOT NULL,
  famille_liee_id INTEGER,
  temps_lecture VARCHAR(30) DEFAULT '4 min',
  date_publication VARCHAR(30) NOT NULL
);

CREATE TABLE IF NOT EXISTS promo_flares (
  id SERIAL PRIMARY KEY,
  badge_fr VARCHAR(100) NOT NULL DEFAULT 'PROMO FLASH',
  badge_ary VARCHAR(100),
  titre_fr VARCHAR(200) NOT NULL,
  titre_ary VARCHAR(200),
  sous_titre_fr TEXT,
  sous_titre_ary TEXT,
  cta_fr VARCHAR(100) NOT NULL DEFAULT 'Profiter des promos',
  cta_ary VARCHAR(100),
  cta_link VARCHAR(255) NOT NULL DEFAULT '/boutique?promo=1',
  image_url TEXT,
  theme VARCHAR(40) NOT NULL DEFAULT 'crimson',
  is_active INTEGER NOT NULL DEFAULT 1,
  is_default INTEGER NOT NULL DEFAULT 0,
  ordre INTEGER NOT NULL DEFAULT 1,
  date_creation VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS technicien_reclamations (
  id SERIAL PRIMARY KEY,
  technicien_id INTEGER NOT NULL,
  commande_id INTEGER,
  numero_commande VARCHAR(40),
  type VARCHAR(40) NOT NULL DEFAULT 'retour',
  sujet VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  statut VARCHAR(40) NOT NULL DEFAULT 'En attente',
  reponse_admin TEXT,
  date_creation VARCHAR(40) NOT NULL
);
`;

export const SQLITE_SCHEMA = POSTGRES_SCHEMA
  .replace(/SERIAL PRIMARY KEY/g, 'INTEGER PRIMARY KEY AUTOINCREMENT')
  .replace(/NUMERIC\(\d+,\d+\)/g, 'REAL')
  .replace(/VARCHAR\(\d+\)/g, 'TEXT');

export function getDefaultParams(storeName = 'BADRPHONE') {
  return [
    ['boutique_nom', storeName || 'BADRPHONE'],
    ['slogan', 'Téléphones, Accessoires & Réparation Mobile 24/7 — Hay El Mohamadi, Agadir'],
    ['telephone', '+212 6 63 27 78 87'],
    ['whatsapp', '212663277887'],
    ['instagram', 'https://www.instagram.com/badrphonne'],
    ['instagram_handle', '@badrphonne'],
    ['email_support', 'support@badrphone.ma'],
    ['email_b2b', 'b2b@badrphone.ma'],
    ['seuil_livraison_gratuite', '350'],
    ['seuil_acompte', '1000'],
    ['montant_acompte', '100'],
    ['horaires', 'Ouvert 7j/7 • Service & Réparation Mobile 24/7'],
    ['adresse_agadir', 'Hay El Mohamadi, Agadir, Maroc'],
  ];
}

export function getDefaultBlogPosts() {
  return [
    {
      id: 1,
      titre: 'Comment choisir un chargeur rapide USB-C adapté à votre smartphone (20W, 45W, 100W) ?',
      slug: 'choisir-chargeur-rapide-usb-c-20w-45w-100w',
      categorie: 'Guides Charge & Énergie',
      resume: 'Power Delivery (PD), PPS Samsung, GaN : tout comprendre pour charger votre téléphone sans abîmer la batterie.',
      contenu:
        'Un bon chargeur rapide prolonge la durée de vie de votre batterie. Pour iPhone (série 12 à 16), un bloc USB-C Power Delivery 20W à 30W offre 50% de charge en 28 minutes. Pour Samsung Galaxy (A35, A55, S24), privilégiez la compatibilité Super Fast Charging 25W ou 45W (norme PPS). Enfin, les câbles 60W à 240W comme la gamme Ugreen ou Jawda garantissent une intensité stable sans surchauffe.',
      famille_liee_id: 63,
      temps_lecture: '4 min',
      date_publication: '2026-11-28',
    },
    {
      id: 2,
      titre: 'Power Bank 20 000 mAh vs 50 000 mAh : quelle capacité choisir pour voyager au Maroc ?',
      slug: 'power-bank-20000-mah-vs-50000-mah',
      categorie: 'Mobilité & Autonomie',
      resume: 'Comparatif complet entre batteries externes compactes 22,5W et stations haute capacité 65W.',
      contenu:
        'Une batterie externe 10 000 mAh assure environ 2 recharges complètes tout en restant dans la poche. Les modèles 20 000 mAh et 30 000 mAh avec charge rapide 22,5W (Konfulon, Jawda) sont parfaits pour les déplacements professionnels de 3 à 5 jours. Pour alimenter plusieurs téléphones et tablettes en voyage, les modèles 50 000 mAh offrent jusqu’à 10 cycles complets.',
      famille_liee_id: 69,
      temps_lecture: '3 min',
      date_publication: '2026-11-25',
    },
    {
      id: 3,
      titre: 'Écouteurs Bluetooth TWS vs Casque sans fil : lequel choisir pour les appels et la musique ?',
      slug: 'ecouteurs-bluetooth-tws-vs-casque-sans-fil',
      categorie: 'Audio & Son',
      resume: 'Isolation sonore, autonomie, basses profondes et micro clair : le guide BADRPHONE.',
      contenu:
        'Les écouteurs True Wireless (TWS) brillent par leur compacité dans les transports et au sport. Les casques circum-auraux sans fil (Air Max, Borofone, Sony) apportent quant à eux une meilleure scène sonore, jusqu’à 30h d’écoute continue et un grand confort au bureau.',
      famille_liee_id: 62,
      temps_lecture: '4 min',
      date_publication: '2026-11-22',
    },
    {
      id: 4,
      titre: 'Setup Gaming Mobile & PC pas cher : les 4 accessoires indispensables sous 400 DH',
      slug: 'setup-gaming-mobile-pc-pas-cher-maroc',
      categorie: 'Gaming',
      resume: 'Packs clavier-souris RGB, casques gaming et manettes pour optimiser vos sessions de jeu.',
      contenu:
        'Inutile de dépenser une fortune pour améliorer votre précision. Un pack gamer clavier + souris rétroéclairé (Ziyoulang, Gamenote) combiné à un casque gamer à micro antibruit transforme instantanément votre confort de jeu à prix très accessible.',
      famille_liee_id: 75,
      temps_lecture: '5 min',
      date_publication: '2026-11-20',
    },
    {
      id: 5,
      titre: 'Quand remplacer la batterie de votre smartphone ? Les 5 signes qui ne trompent pas',
      slug: 'quand-remplacer-batterie-smartphone',
      categorie: 'Atelier & Entretien',
      resume: 'Autonomie en chute libre, téléphone qui s’éteint à 20% ou chauffe : passez à une batterie neuve.',
      contenu:
        'Après 500 à 800 cycles de charge, la capacité chimique d’une batterie lithium-ion baisse naturellement. Remplacer votre batterie interne (Samsung série A, iPhone, Xiaomi, Nokia) permet de retrouver l’autonomie d’origine pour une fraction du prix d’un téléphone neuf.',
      famille_liee_id: 104,
      temps_lecture: '3 min',
      date_publication: '2026-11-18',
    },
    {
      id: 6,
      titre: 'Créateurs TikTok & Reels : comment réussir son éclairage avec un Ring Light et un micro sans fil',
      slug: 'createurs-tiktok-reels-ring-light-microphone',
      categorie: 'Création de contenu',
      resume: 'Trépieds stables, anneaux LED RGB et micros cravate pour une image et une voix professionnelles.',
      contenu:
        'La qualité audio compte autant que la vidéo. Associez un trépied stable, un Ring Light RGB réglable en température de couleur et un micro sans fil plug-and-play (Type-C ou Lightning) pour filmer en intérieur comme en extérieur.',
      famille_liee_id: 83,
      temps_lecture: '4 min',
      date_publication: '2026-11-15',
    },
  ];
}

export async function ensureTechnicienSchema() {
  const techTableSql =
    DB_MODE === 'postgres'
      ? `CREATE TABLE IF NOT EXISTS techniciens (
          id SERIAL PRIMARY KEY,
          nom VARCHAR(120) NOT NULL,
          boutique_nom VARCHAR(150),
          telephone VARCHAR(40) NOT NULL UNIQUE,
          ville VARCHAR(100),
          adresse TEXT,
          password_hash TEXT NOT NULL,
          remise_defaut NUMERIC(5,2) NOT NULL DEFAULT 0,
          access_token VARCHAR(64) UNIQUE,
          is_active INTEGER NOT NULL DEFAULT 1,
          date_creation VARCHAR(40) NOT NULL
        )`
      : `CREATE TABLE IF NOT EXISTS techniciens (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nom TEXT NOT NULL,
          boutique_nom TEXT,
          telephone TEXT NOT NULL UNIQUE,
          ville TEXT,
          adresse TEXT,
          password_hash TEXT NOT NULL,
          remise_defaut REAL NOT NULL DEFAULT 0,
          access_token TEXT UNIQUE,
          is_active INTEGER NOT NULL DEFAULT 1,
          date_creation TEXT NOT NULL
        )`;
  await executeSql(techTableSql);

  const alterStatements = [
    'ALTER TABLE articles ADD COLUMN prix_technicien REAL',
    'ALTER TABLE techniciens ADD COLUMN access_token TEXT',
    'ALTER TABLE commandes ADD COLUMN technicien_id INTEGER',
    "ALTER TABLE commandes ADD COLUMN type_client TEXT NOT NULL DEFAULT 'normal'",
    "ALTER TABLE commandes ADD COLUMN statut_paiement TEXT NOT NULL DEFAULT 'Non payée'",
    'ALTER TABLE commandes ADD COLUMN montant_paye REAL NOT NULL DEFAULT 0',
    'ALTER TABLE commandes ADD COLUMN date_paiement TEXT',
    'ALTER TABLE commandes ADD COLUMN numero_facture TEXT',
    'ALTER TABLE commandes ADD COLUMN is_archived INTEGER NOT NULL DEFAULT 0',
    'ALTER TABLE commandes ADD COLUMN archived_at TEXT',
  ];

  for (const stmt of alterStatements) {
    try {
      await executeSql(stmt);
    } catch {
      // Colonne déjà existante
    }
  }

  // Backfill private access_token for any existing technicians without one
  const missingTokens = await queryAll("SELECT id FROM techniciens WHERE access_token IS NULL OR access_token = ''");
  for (const t of missingTokens) {
    const tok = crypto.randomBytes(12).toString('hex');
    await executeSql('UPDATE techniciens SET access_token = ? WHERE id = ?', [tok, t.id]);
  }

  // Auto-archive any already delivered orders
  const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ');
  await executeSql(
    "UPDATE commandes SET is_archived = 1, archived_at = COALESCE(archived_at, ?) WHERE statut = 'Livrée' AND COALESCE(is_archived, 0) = 0",
    [nowStr]
  );

  // Table des bannières Promo Flares contrôlables par l'admin
  const flareTableSql =
    DB_MODE === 'postgres'
      ? `CREATE TABLE IF NOT EXISTS promo_flares (
          id SERIAL PRIMARY KEY,
          badge_fr VARCHAR(100) NOT NULL DEFAULT 'PROMO FLASH',
          badge_ary VARCHAR(100),
          titre_fr VARCHAR(200) NOT NULL,
          titre_ary VARCHAR(200),
          sous_titre_fr TEXT,
          sous_titre_ary TEXT,
          cta_fr VARCHAR(100) NOT NULL DEFAULT 'Profiter des promos',
          cta_ary VARCHAR(100),
          cta_link VARCHAR(255) NOT NULL DEFAULT '/boutique?promo=1',
          image_url TEXT,
          theme VARCHAR(40) NOT NULL DEFAULT 'crimson',
          is_active INTEGER NOT NULL DEFAULT 1,
          is_default INTEGER NOT NULL DEFAULT 0,
          ordre INTEGER NOT NULL DEFAULT 1,
          date_creation VARCHAR(40) NOT NULL
        )`
      : `CREATE TABLE IF NOT EXISTS promo_flares (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          badge_fr TEXT NOT NULL DEFAULT 'PROMO FLASH',
          badge_ary TEXT,
          titre_fr TEXT NOT NULL,
          titre_ary TEXT,
          sous_titre_fr TEXT,
          sous_titre_ary TEXT,
          cta_fr TEXT NOT NULL DEFAULT 'Profiter des promos',
          cta_ary TEXT,
          cta_link TEXT NOT NULL DEFAULT '/boutique?promo=1',
          image_url TEXT,
          theme TEXT NOT NULL DEFAULT 'crimson',
          is_active INTEGER NOT NULL DEFAULT 1,
          is_default INTEGER NOT NULL DEFAULT 0,
          ordre INTEGER NOT NULL DEFAULT 1,
          date_creation TEXT NOT NULL
        )`;
  await executeSql(flareTableSql);

  const flareCountRow = await queryOne('SELECT COUNT(*) AS cnt FROM promo_flares');
  if (Number(flareCountRow?.cnt || 0) === 0) {
    await executeSql(
      `INSERT INTO promo_flares (
        badge_fr, badge_ary, titre_fr, titre_ary, sous_titre_fr, sous_titre_ary,
        cta_fr, cta_ary, cta_link, image_url, theme, is_active, is_default, ordre, date_creation
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'PROMO FLASH',
        'برومو فلاش',
        'Promotions Flash sur vos Accessoires',
        'تخفيضات فلاش على الأكسسوارات والهواتف',
        'Profitez de nos prix réduits en stock limité — livraison rapide 24h–72h partout au Maroc.',
        'استافد من أثمنة هابطة فالمخزون المحدود — التوصيل السريع فـ 24 تا 72 ساعة لجميع مدن المغرب.',
        'Profiter des promos',
        'استافد من التخفيضات',
        '/boutique?promo=1',
        '',
        'crimson',
        1,
        1,
        1,
        nowStr,
      ]
    );
  }

  const reclTableSql =
    DB_MODE === 'postgres'
      ? `CREATE TABLE IF NOT EXISTS technicien_reclamations (
          id SERIAL PRIMARY KEY,
          technicien_id INTEGER NOT NULL,
          commande_id INTEGER,
          numero_commande VARCHAR(40),
          type VARCHAR(40) NOT NULL DEFAULT 'retour',
          sujet VARCHAR(200) NOT NULL,
          message TEXT NOT NULL,
          statut VARCHAR(40) NOT NULL DEFAULT 'En attente',
          reponse_admin TEXT,
          date_creation VARCHAR(40) NOT NULL
        )`
      : `CREATE TABLE IF NOT EXISTS technicien_reclamations (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          technicien_id INTEGER NOT NULL,
          commande_id INTEGER,
          numero_commande TEXT,
          type TEXT NOT NULL DEFAULT 'retour',
          sujet TEXT NOT NULL,
          message TEXT NOT NULL,
          statut TEXT NOT NULL DEFAULT 'En attente',
          reponse_admin TEXT,
          date_creation TEXT NOT NULL
        )`;
  await executeSql(reclTableSql);
}

export async function ensureDatabaseSeeded() {
  try {
    const fastRow = await queryOne('SELECT COUNT(*) AS cnt FROM articles');
    const fastCount = Number(fastRow?.cnt || 0);
    if (fastCount > 0) {
      await ensureTechnicienSchema();
      return { mode: DB_MODE, articles: fastCount, seededNow: false };
    }
  } catch {
    // Table pas encore créée : on exécute le schéma ci-dessous
  }
  const schema = DB_MODE === 'postgres' ? POSTGRES_SCHEMA : SQLITE_SCHEMA;
  await execScript(schema);
  await ensureTechnicienSchema();

  const countRow = await queryOne('SELECT COUNT(*) AS cnt FROM articles');
  const existingCount = Number(countRow?.cnt || 0);
  if (existingCount > 0) {
    return { mode: DB_MODE, articles: existingCount, seededNow: false };
  }

  const parsed = parseBackupSql();

  for (const [cle, valeur] of getDefaultParams(parsed.storeName)) {
    await executeSql(
      'INSERT INTO parametres_site (cle, valeur) VALUES (?, ?) ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur',
      [cle, valeur]
    );
  }

  for (const r of parsed.regions) {
    await executeSql(
      'INSERT INTO regions (id, libelle, tarif_livraison) VALUES (?, ?, ?) ON CONFLICT (id) DO UPDATE SET libelle = EXCLUDED.libelle',
      [r.id, r.libelle, r.tarif_livraison]
    );
  }

  for (const v of parsed.villes) {
    await executeSql(
      'INSERT INTO villes (id, libelle, region_id, tarif_livraison, delai_livraison) VALUES (?, ?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET libelle = EXCLUDED.libelle',
      [v.id, v.libelle, v.region_id, v.tarif_livraison, v.delai_livraison]
    );
  }

  for (const f of parsed.familles) {
    await executeSql(
      `INSERT INTO familles (id, code, libelle, libelle_ori, slug, groupe_univers, icone, ordre, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET libelle = EXCLUDED.libelle, slug = EXCLUDED.slug`,
      [f.id, f.code, f.libelle, f.libelle_ori, f.slug, f.groupe_univers, f.icone, f.ordre, f.is_active]
    );
  }

  for (const m of parsed.marques) {
    await executeSql(
      'INSERT INTO marques (id, nom, slug, is_featured) VALUES (?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET nom = EXCLUDED.nom',
      [m.id, m.nom, m.slug, m.is_featured]
    );
  }

  for (const a of parsed.articles) {
    await executeSql(
      `INSERT INTO articles (
        id, code, code_barre, libelle, slug, description, specs_json,
        prix_vente, prix_ancien, prix_achat_ht, stock_reel,
        famille_id, marque_id, marque_nom, image_url,
        is_featured, is_new, is_bestseller, is_pack, is_active, date_creation
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (id) DO UPDATE SET
        libelle = EXCLUDED.libelle,
        prix_vente = EXCLUDED.prix_vente,
        stock_reel = EXCLUDED.stock_reel`,
      [
        a.id,
        a.code,
        a.code_barre,
        a.libelle,
        a.slug,
        a.description,
        a.specs_json,
        a.prix_vente,
        a.prix_ancien,
        a.prix_achat_ht,
        a.stock_reel,
        a.famille_id,
        a.marque_id,
        a.marque_nom,
        a.image_url,
        a.is_featured,
        a.is_new,
        a.is_bestseller,
        a.is_pack,
        a.is_active,
        a.date_creation,
      ]
    );
  }

  for (const b of getDefaultBlogPosts()) {
    await executeSql(
      `INSERT INTO blog_articles (id, titre, slug, categorie, resume, contenu, famille_liee_id, temps_lecture, date_publication)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET titre = EXCLUDED.titre`,
      [b.id, b.titre, b.slug, b.categorie, b.resume, b.contenu, b.famille_liee_id, b.temps_lecture, b.date_publication]
    );
  }

  // Avis clients initiaux sur quelques produits phares
  const sampleReviews = [
    [parsed.articles[0]?.id || 676, 'Youssef El Amrani', 5, 'Très bonne qualité de charge, câble solide et livraison rapide à Casablanca.', '2026-11-29 14:20:00'],
    [1257, 'Salma Bennani', 5, 'Téléphone conforme, paiement à la livraison sans souci. Service client réactif sur WhatsApp.', '2026-11-30 11:10:00'],
    [909, 'Karim Tazi', 5, 'Power bank 30000 mAh très autonome, charge vraiment vite en 22.5W.', '2026-12-01 16:45:00'],
    [1205, 'Amina Chraibi', 4, 'Écran AMOLED magnifique sur la montre, bon rapport qualité/prix.', '2026-12-02 10:15:00'],
  ];
  for (const [aid, nom, note, comm, dt] of sampleReviews) {
    const exists = await queryOne('SELECT id FROM articles WHERE id = ?', [aid]);
    if (exists) {
      await executeSql(
        'INSERT INTO avis_articles (article_id, auteur_nom, note, commentaire, date_creation) VALUES (?, ?, ?, ?, ?)',
        [aid, nom, note, comm, dt]
      );
    }
  }

  return { mode: DB_MODE, articles: parsed.articles.length, familles: parsed.familles.length, seededNow: true };
}

