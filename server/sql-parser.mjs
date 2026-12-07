import fs from 'node:fs';
import path from 'node:path';
import { matchProductImage } from './image-matcher.mjs';

/**
 * Corrige les chaînes doublement encodées Latin-1 -> UTF-8 présentes dans backup.sql
 * (ex: "AÃ¯n Harrouda" -> "Aïn Harrouda", "l''Oriental" -> "L'Oriental").
 */
export function fixMojibake(str) {
  if (!str || typeof str !== 'string') return str;
  let cleaned = str.replace(/''/g, "'").trim();
  if (/[\u00C2\u00C3]/.test(cleaned)) {
    try {
      const decoded = Buffer.from(cleaned, 'latin1').toString('utf8');
      if (!decoded.includes('\uFFFD')) {
        cleaned = decoded;
      }
    } catch {
      // Conserver l'original si la conversion échoue
    }
  }
  return cleaned;
}

export function slugify(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}

/**
 * Extrait les tuples d'un INSERT INTO `table` VALUES (...), (...);
 */
export function parseInsertTuples(sql, tableName) {
  const re = new RegExp('INSERT INTO `' + tableName + '`[^V]+VALUES\\s*([\\s\\S]*?);\\r?\\n', 'g');
  const rows = [];
  let m;
  while ((m = re.exec(sql)) !== null) {
    const body = m[1];
    let inStr = false;
    let esc = false;
    let depth = 0;
    let cur = '';
    let tuple = [];
    for (let i = 0; i < body.length; i++) {
      const c = body[i];
      if (esc) {
        if (c === 'n') cur += '\n';
        else if (c === 'r') cur += '\r';
        else if (c === 't') cur += '\t';
        else cur += c;
        esc = false;
        continue;
      }
      if (c === '\\') {
        esc = true;
        continue;
      }
      if (c === "'") {
        inStr = !inStr;
        continue;
      }
      if (!inStr) {
        if (c === '(') {
          if (depth === 0) {
            cur = '';
            tuple = [];
          } else {
            cur += c;
          }
          depth++;
          continue;
        }
        if (c === ')') {
          depth--;
          if (depth === 0) {
            tuple.push(parseToken(cur));
            rows.push(tuple);
            cur = '';
          } else {
            cur += c;
          }
          continue;
        }
        if (c === ',' && depth === 1) {
          tuple.push(parseToken(cur));
          cur = '';
          continue;
        }
      }
      if (depth >= 1) cur += c;
    }
  }
  return rows;
}

function parseToken(raw) {
  const t = raw.trim();
  if (t === 'NULL') return null;
  if (t === "b'1'") return 1;
  if (t === "b'0'") return 0;
  return t;
}

// 8 univers regroupant fidèlement les 48 familles actives de backup.sql
export const UNIVERS_CONFIG = {
  'telephones-batteries': {
    titre: 'Téléphones & Batteries',
    description: 'Mobiles neufs, téléphones classiques et batteries de remplacement',
    ordre: 1,
  },
  'chargeurs-energie': {
    titre: 'Chargeurs & Power Banks',
    description: 'Chargeurs rapides, têtes de charge, chargeurs auto et batteries externes',
    ordre: 2,
  },
  'cables-adaptateurs-stockage': {
    titre: 'Câbles, Adaptateurs & Stockage',
    description: 'Câbles USB-C, Lightning, HDMI, convertisseurs et cartes mémoire',
    ordre: 3,
  },
  'audio-kits-son': {
    titre: 'Audio, Kits & Baffles',
    description: 'Écouteurs Bluetooth, kits iOS/Type-C/Jack, casques et enceintes',
    ordre: 4,
  },
  'smartwatch-connectes': {
    titre: 'Smartwatches & Connectés',
    description: 'Montres connectées AMOLED, réveils intelligents et caméras Wi-Fi',
    ordre: 5,
  },
  'gaming-informatique': {
    titre: 'Gaming & Informatique',
    description: 'Packs gamer, claviers, souris, casques gamer et manettes',
    ordre: 6,
  },
  'supports-createurs-auto': {
    titre: 'Supports, Auto & Créateurs',
    description: 'Supports auto/moto, ring lights, trépieds et microphones',
    ordre: 7,
  },
  'tv-reseau-equipement': {
    titre: 'TV, Réseau & Services',
    description: 'TV Box, routeurs Wi-Fi, télécommandes, équipements et atelier réparation',
    ordre: 8,
  },
};

const FAMILLE_METADATA = {
  94: { label: 'Téléphones & Mobiles', univers: 'telephones-batteries', icon: 'smartphone', ordre: 1 },
  104: { label: 'Batteries Téléphone', univers: 'telephones-batteries', icon: 'battery-charging', ordre: 2 },
  105: { label: 'Atelier Réparation & Services', univers: 'tv-reseau-equipement', icon: 'wrench', ordre: 48 },

  63: { label: 'Chargeurs Complets Mixtes', univers: 'chargeurs-energie', icon: 'plug-zap', ordre: 3 },
  64: { label: 'Chargeurs iOS Complets', univers: 'chargeurs-energie', icon: 'zap', ordre: 4 },
  66: { label: 'Chargeurs Samsung Complets', univers: 'chargeurs-energie', icon: 'zap', ordre: 5 },
  65: { label: 'Têtes de Charge Rapide', univers: 'chargeurs-energie', icon: 'plug', ordre: 6 },
  67: { label: 'Accessoires Originaux Samsung', univers: 'chargeurs-energie', icon: 'shield-check', ordre: 7 },
  68: { label: 'Accessoires Originaux iOS', univers: 'chargeurs-energie', icon: 'shield-check', ordre: 8 },
  69: { label: 'Power Banks & Batteries Externes', univers: 'chargeurs-energie', icon: 'battery-full', ordre: 9 },
  70: { label: 'Chargeurs Voiture (Auto)', univers: 'chargeurs-energie', icon: 'car', ordre: 10 },
  96: { label: 'Transformateurs & Alimentations', univers: 'chargeurs-energie', icon: 'cpu', ordre: 11 },

  58: { label: 'Câbles USB-C, iOS, V8 & Fast', univers: 'cables-adaptateurs-stockage', icon: 'cable', ordre: 12 },
  95: { label: 'Câbles HDMI, VGA, RCA & Secteur', univers: 'cables-adaptateurs-stockage', icon: 'cable', ordre: 13 },
  92: { label: 'Adaptateurs & Hubs Mixtes', univers: 'cables-adaptateurs-stockage', icon: 'usb', ordre: 14 },
  99: { label: 'Convertisseurs Vidéo & Audio', univers: 'cables-adaptateurs-stockage', icon: 'arrow-left-right', ordre: 15 },
  98: { label: 'Clés USB & Cartes Mémoire', univers: 'cables-adaptateurs-stockage', icon: 'hard-drive', ordre: 16 },

  62: { label: 'Kits & Écouteurs Bluetooth', univers: 'audio-kits-son', icon: 'headphones', ordre: 17 },
  61: { label: 'Kits Audio iOS / Lightning', univers: 'audio-kits-son', icon: 'headphones', ordre: 18 },
  60: { label: 'Kits Audio Type-C', univers: 'audio-kits-son', icon: 'headphones', ordre: 19 },
  59: { label: 'Kits Audio Jack 3.5mm', univers: 'audio-kits-son', icon: 'headphones', ordre: 20 },
  76: { label: 'Casques Audio & Sans Fil', univers: 'audio-kits-son', icon: 'headphones', ordre: 21 },
  81: { label: 'Baffles & Enceintes Bluetooth', univers: 'audio-kits-son', icon: 'speaker', ordre: 22 },
  86: { label: 'Radios & Lecteurs Portable', univers: 'audio-kits-son', icon: 'radio', ordre: 23 },

  91: { label: 'Smartwatches & Montres Connectées', univers: 'smartwatch-connectes', icon: 'watch', ordre: 24 },
  101: { label: 'Alarmes, Réveils & Horloges LED', univers: 'smartwatch-connectes', icon: 'clock', ordre: 25 },
  102: { label: 'Caméras de Surveillance Wi-Fi', univers: 'smartwatch-connectes', icon: 'video', ordre: 26 },
  103: { label: 'Sélection Gadgets E-Commerce', univers: 'smartwatch-connectes', icon: 'sparkles', ordre: 27 },

  75: { label: 'Packs Gamer Complets', univers: 'gaming-informatique', icon: 'gamepad-2', ordre: 28 },
  77: { label: 'Casques Gamer RGB', univers: 'gaming-informatique', icon: 'headset', ordre: 29 },
  72: { label: 'Souris Gamer', univers: 'gaming-informatique', icon: 'mouse', ordre: 30 },
  74: { label: 'Claviers Gamer', univers: 'gaming-informatique', icon: 'keyboard', ordre: 31 },
  78: { label: 'Manettes & Accessoires Jeu', univers: 'gaming-informatique', icon: 'gamepad-2', ordre: 32 },
  71: { label: 'Souris Bureau & Sans Fil', univers: 'gaming-informatique', icon: 'mouse', ordre: 33 },
  73: { label: 'Claviers Bureau & Packs PC', univers: 'gaming-informatique', icon: 'keyboard', ordre: 34 },

  80: { label: 'Supports Téléphone Voiture', univers: 'supports-createurs-auto', icon: 'car', ordre: 35 },
  79: { label: 'Supports Moto & Vélo', univers: 'supports-createurs-auto', icon: 'bike', ordre: 36 },
  82: { label: 'Supports Bureau & Tablette', univers: 'supports-createurs-auto', icon: 'smartphone', ordre: 37 },
  83: { label: 'Ring Lights & Éclairage Studio', univers: 'supports-createurs-auto', icon: 'sun', ordre: 38 },
  84: { label: 'Trépieds & Perches Selfie', univers: 'supports-createurs-auto', icon: 'camera', ordre: 39 },
  100: { label: 'Microphones Cravate & Studio', univers: 'supports-createurs-auto', icon: 'mic', ordre: 40 },

  87: { label: 'TV Box Android & Récepteurs', univers: 'tv-reseau-equipement', icon: 'tv', ordre: 41 },
  89: { label: "Routeurs & Points d'Accès Wi-Fi", univers: 'tv-reseau-equipement', icon: 'wifi', ordre: 42 },
  97: { label: 'Télécommandes TV & Récepteurs', univers: 'tv-reseau-equipement', icon: 'tv', ordre: 43 },
  85: { label: 'Supports Muraux TV', univers: 'tv-reseau-equipement', icon: 'monitor', ordre: 44 },
  88: { label: 'Tondeuses & Soin Personnel', univers: 'tv-reseau-equipement', icon: 'scissors', ordre: 45 },
  90: { label: 'Piles & Lampes LED', univers: 'tv-reseau-equipement', icon: 'flashlight', ordre: 46 },
  93: { label: 'Ventilateurs & Refroidisseurs', univers: 'tv-reseau-equipement', icon: 'fan', ordre: 47 },
};

const BRAND_RULES = [
  { name: 'Samsung', patterns: [/\bSAMSUNG\b/i, /\bSAM\b/i] },
  { name: 'Apple / iOS', patterns: [/\bAPPLE\b/i, /\bIPHONE\b/i, /\bIPH\b/i, /\bIOS\b/i] },
  { name: 'Xiaomi', patterns: [/\bXIAOMI\b/i, /\bXIAMI\b/i, /\bMI\s*4[AC]\b/i, /\bREDMI\b/i] },
  { name: 'Huawei', patterns: [/\bHUAWEI\b/i, /\bHUWAI\b/i] },
  { name: 'Nokia', patterns: [/\bNOKIA\b/i, /\bN\s*(105|210|3310|106|110)\b/i] },
  { name: 'Ugreen', patterns: [/\bUGREEN\b/i] },
  { name: 'JBL', patterns: [/\bJBL\b/i] },
  { name: 'Sony', patterns: [/\bSONY\b/i] },
  { name: 'Iboga', patterns: [/\bIBOGA\b/i] },
  { name: 'Jawda', patterns: [/\bJAWDA\b/i] },
  { name: 'Konfulon', patterns: [/\bKONFULON\b/i, /\bCONFULON\b/i] },
  { name: 'Dinex', patterns: [/\bDINEX\b/i] },
  { name: 'Wiqmar', patterns: [/\bWIQMAR\b/i] },
  { name: 'Plustar', patterns: [/\bPLUSTAR\b/i] },
  { name: 'FJStar', patterns: [/\bFJSTAR\b/i] },
  { name: 'Cellxio', patterns: [/\bCELLXIO\b/i] },
  { name: 'DeepBass', patterns: [/\bDEEPBASS\b/i] },
  { name: 'Royal', patterns: [/\bROYAL\b/i] },
  { name: 'Azami', patterns: [/\bAZAMI\b/i] },
  { name: 'Okapi', patterns: [/\bOKAPI\b/i, /\bOKA\b/i] },
  { name: 'Borofone', patterns: [/\bBOROFONE\b/i] },
  { name: 'Foneng', patterns: [/\bFONENG\b/i] },
  { name: 'Verbatim', patterns: [/\bVERBATIM\b/i, /\bVIRBATIM\b/i] },
  { name: 'Tenda', patterns: [/\bTENDA\b/i] },
  { name: 'Scorpion', patterns: [/\bSCORPION\b/i] },
  { name: 'Gamenote', patterns: [/\bGAMENOTE\b/i] },
  { name: 'Ziyoulang', patterns: [/\bZIYOULANG\b/i] },
  { name: 'Golden Trust', patterns: [/\bGOLDEN\s*TRUST\b/i] },
  { name: 'Ovvo', patterns: [/\bOVVO\b/i] },
  { name: 'Kemei', patterns: [/\bKEMEI\b/i] },
];

export function detectBrand(libelle) {
  for (const rule of BRAND_RULES) {
    if (rule.patterns.some((p) => p.test(libelle))) {
      return rule.name;
    }
  }
  return 'Multi-Marques';
}

export function extractSpecs(libelle, familleLabel) {
  const specs = {};
  const upper = libelle.toUpperCase();

  const wattMatch = upper.match(/(\d+(?:[.,]\d+)?)\s*W\b/);
  if (wattMatch) specs.puissance = `${wattMatch[1].replace(',', '.')}W`;

  const mahMatch = upper.match(/(\d{4,5})\s*MAH\b/);
  if (mahMatch) specs.capacite = `${mahMatch[1]} mAh`;

  const storageMatch = upper.match(/\b(8|16|32|64|128|256)\s*(G|GO|GB)\b/);
  if (storageMatch) specs.stockage = `${storageMatch[1]} Go`;

  const meterMatch = upper.match(/(\d+(?:[.,]\d+)?)\s*(M|METRE)\b/);
  if (meterMatch) specs.longueur = `${meterMatch[1].replace(',', '.')} m`;

  if (/\b(USB\s*C|TYPE\s*C|TYPC|C\s*C|C\s*IPH)\b/.test(upper)) specs.connectique = 'USB Type-C';
  else if (/\b(IPH|IOS|LIGHTNING)\b/.test(upper)) specs.connectique = 'Lightning (iPhone)';
  else if (/\bV8\b/.test(upper)) specs.connectique = 'Micro-USB (V8)';
  else if (/\bHDMI\b/.test(upper)) specs.connectique = 'HDMI HD';
  else if (/\bJACK\b/.test(upper)) specs.connectique = 'Jack 3.5 mm';

  if (/\b(BLTH|BLUETOOTH|WIRLESS|WIRELESS|TWS)\b/.test(upper)) specs.sans_fil = 'Bluetooth / Sans fil';
  if (/\bRGB\b/.test(upper)) specs.eclairage = 'LED RGB';
  if (/\bAMOLED\b/.test(upper)) specs.ecran = 'Super AMOLED';
  if (/\b4G\b/.test(upper)) specs.reseau = '4G LTE';

  specs.famille = familleLabel;
  return specs;
}

function buildDescription(libelle, catLabel, brand, specs) {
  const parts = [`${libelle.trim()} (${brand}) — catégorie ${catLabel}.`];
  const details = [];
  if (specs.puissance) details.push(`puissance ${specs.puissance}`);
  if (specs.capacite) details.push(`capacité ${specs.capacite}`);
  if (specs.stockage) details.push(`mémoire ${specs.stockage}`);
  if (specs.connectique) details.push(`interface ${specs.connectique}`);
  if (specs.sans_fil) details.push(`technologie ${specs.sans_fil}`);
  if (specs.longueur) details.push(`longueur ${specs.longueur}`);
  if (details.length > 0) {
    parts.push(`Caractéristiques clés : ${details.join(', ')}.`);
  }
  parts.push('Produit testé et garanti par BADRPHONE avec paiement à la livraison partout au Maroc.');
  return parts.join(' ');
}

const UPPER_TOKENS = new Set([
  'USB', 'IOS', 'IPH', 'HDMI', 'VGA', 'RCA', 'RGB', 'TWS', 'AMOLED', 'LED', 'TV', 'HD', '4K', '4G',
  'JBL', 'MI', 'PRO', 'MAX', 'MINI', 'ULTRA', 'PLUS', 'AUX', 'SD', 'PD', 'GAN', 'DX', 'DI', 'DC', 'JB',
  'WM', 'GD', 'PB', 'FD', 'OKA', 'SAM', 'V8', 'CC', 'ORI',
]);

function formatCleanTitle(libelle) {
  return libelle
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((word) => {
      const up = word.toUpperCase();
      if (UPPER_TOKENS.has(up) || /^\d+(W|MAH|G|GO|GB|M|V|A)$/i.test(word) || /^[A-Z]+\d+$/i.test(word)) {
        return up.replace('IPH', 'iPhone').replace('IOS', 'iOS');
      }
      if (word.length <= 2 && /^[A-Za-z]+$/.test(word)) return up;
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

export function parseBackupSql(backupPath = path.resolve(process.cwd(), 'backup.sql')) {
  const sql = fs.readFileSync(backupPath, 'utf8');

  // 1. Store info
  const restRows = parseInsertTuples(sql, 'restaurant');
  const storeName = restRows[0]?.[33] || 'BADRPHONE';

  // 2. Régions & Villes (avec correction encodage)
  const regionRows = parseInsertTuples(sql, 'region');
  const regions = regionRows.map((r) => ({
    id: Number(r[0]),
    libelle: fixMojibake(r[4]),
    tarif_livraison: Number(r[0]) === 1 ? 20 : 35,
  }));

  const villeRows = parseInsertTuples(sql, 'ville');
  const villes = villeRows.map((v) => {
    const regionId = Number(v[7]);
    const nom = fixMojibake(v[5]);
    const isCasa = regionId === 1 || /^casablanca$/i.test(nom);
    return {
      id: Number(v[0]),
      libelle: nom,
      region_id: regionId,
      tarif_livraison: isCasa ? 20 : 35,
      delai_livraison: isCasa ? '24h ouvrables' : '24h à 72h ouvrables',
    };
  });

  // 3. Familles actives (type = 'ST' et level = 1)
  const famRows = parseInsertTuples(sql, 'famille');
  const activeFamsRaw = famRows.filter((f) => f[0] === 'ST' && Number(f[18]) === 1);

  const familles = activeFamsRaw.map((f) => {
    const id = Number(f[1]);
    const rawLib = fixMojibake(f[19]);
    const meta = FAMILLE_METADATA[id] || {
      label: rawLib,
      univers: 'tv-reseau-equipement',
      icon: 'package',
      ordre: id,
    };
    const slug = `${slugify(meta.label)}-${id}`;
    return {
      id,
      code: f[13],
      libelle: meta.label,
      libelle_ori: rawLib,
      slug,
      groupe_univers: meta.univers,
      icone: meta.icon,
      ordre: meta.ordre,
      is_active: 1,
    };
  });

  const familleById = new Map(familles.map((f) => [f.id, f]));

  // 4. Stock réel par article
  const stockRows = parseInsertTuples(sql, 'article_stock_info');
  const stockMap = new Map();
  for (const s of stockRows) {
    const aid = Number(s[11]);
    const qte = Number(s[9] ?? 0);
    stockMap.set(aid, (stockMap.get(aid) || 0) + qte);
  }

  // 5. Articles & Marques
  const artRows = parseInsertTuples(sql, 'article');
  const brandsSet = new Set();
  const rawArticles = artRows.map((a) => {
    const id = Number(a[0]);
    const familleId = Number(a[64]);
    const libelle = formatCleanTitle(fixMojibake(a[34]));
    const brand = detectBrand(libelle);
    brandsSet.add(brand);
    return { row: a, id, familleId, libelle, brand };
  });

  const marquesList = Array.from(brandsSet)
    .sort((a, b) => a.localeCompare(b, 'fr'))
    .map((nom, idx) => ({
      id: idx + 1,
      nom,
      slug: slugify(nom),
      is_featured: ['Samsung', 'Apple / iOS', 'Xiaomi', 'Ugreen', 'JBL', 'Iboga', 'Jawda', 'Konfulon', 'Dinex', 'Nokia'].includes(nom) ? 1 : 0,
    }));
  const brandIdMap = new Map(marquesList.map((m) => [m.nom, m.id]));

  const usedSlugs = new Set();
  const articles = rawArticles.map(({ row: a, id, familleId, libelle, brand }, idx) => {
    const fam = familleById.get(familleId);
    const famLabel = fam ? fam.libelle : 'Accessoires';
    const prixVente = Math.max(1, Math.round(Number(a[48] || 0) * 100) / 100);
    const prixAchat = Math.round(Number(a[42] || 0) * 100) / 100;
    const rawStock = stockMap.has(id) ? Math.max(0, Math.round(stockMap.get(id))) : familleId === 105 ? 99 : 5;

    let baseSlug = slugify(`${libelle}-${id}`);
    if (!baseSlug) baseSlug = `article-${id}`;
    while (usedSlugs.has(baseSlug)) baseSlug = `${baseSlug}-${id}`;
    usedSlugs.add(baseSlug);

    const specs = extractSpecs(libelle, famLabel);
    const isPack = [75, 59, 60, 61, 63, 64, 66].includes(familleId) || /\bPACK\b/i.test(libelle) ? 1 : 0;

    // Sélection promo réaliste (prix_vente reste identique à backup.sql, prix_ancien barré affiché sur ~25% des articles)
    const hasPromo = prixVente >= 30 && (isPack === 1 || id % 4 === 0);
    const prixAncien = hasPromo ? Math.ceil((prixVente * 1.22) / 5) * 5 : null;

    const isFeatured =
      [94, 91, 69, 75, 67, 68].includes(familleId) ||
      ['Ugreen', 'Samsung', 'Apple / iOS', 'JBL', 'Iboga', 'Xiaomi'].includes(brand) ||
      id % 9 === 0
        ? 1
        : 0;
    const isNew = id >= 1200 || idx % 7 === 0 ? 1 : 0;
    const isBestseller = rawStock >= 3 && (familleId === 58 || familleId === 62 || familleId === 69 || familleId === 91 || id % 6 === 0) ? 1 : 0;

    return {
      id,
      code: a[8],
      code_barre: a[9] || null,
      libelle,
      slug: baseSlug,
      description: buildDescription(libelle, famLabel, brand, specs),
      specs_json: JSON.stringify(specs),
      prix_vente: prixVente,
      prix_ancien: prixAncien,
      prix_achat_ht: prixAchat,
      stock_reel: rawStock,
      famille_id: familleId,
      marque_id: brandIdMap.get(brand),
      marque_nom: brand,
      image_url: matchProductImage(id, a[8], libelle, familleId),
      is_featured: isFeatured,
      is_new: isNew,
      is_bestseller: isBestseller,
      is_pack: isPack,
      is_active: 1,
      date_creation: a[3] || new Date().toISOString().slice(0, 19).replace('T', ' '),
    };
  });

  return {
    storeName,
    regions,
    villes,
    familles,
    marques: marquesList,
    articles,
  };
}

