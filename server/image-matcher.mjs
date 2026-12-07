import fs from 'node:fs';
import path from 'node:path';

const IMAGES_DIR = path.resolve(process.cwd(), 'images_articles');

let cachedFiles = null;
let cachedAt = 0;

function getAvailableImages() {
  if (cachedFiles && Date.now() - cachedAt < 2000) return cachedFiles;
  try {
    cachedFiles = fs.readdirSync(IMAGES_DIR).filter((f) => /\.(png|jpe?g|webp|svg)$/i.test(f));
    cachedAt = Date.now();
  } catch {
    cachedFiles = [];
  }
  return cachedFiles;
}

function img(name) {
  const hit = getAvailableImages().find((f) => f.toLowerCase() === name.toLowerCase());
  return hit ? `/images-articles/${hit}` : null;
}

const CHARGER = 'adaptateur_chargeur_rapide_67w.png';
const POWERBANK = 'batterie_externe_30000mah.png';
const CABLE = 'cable_usb_c_tresse.png';
const HEADSET = 'casque_audio_bluetooth.png';
const EARBUDS = 'ecouteurs_sans_fil_bluetooth.png';
const SPEAKER = 'enceinte_bluetooth_rgb.png';
const WATCH = 'montre_connectee_amoled.png';
const MOUSE = 'souris_gamer_rgb.png';

// Uniquement les familles pour lesquelles une photo réelle correspond au produit.
// Toutes les autres reçoivent une illustration neutre de leur catégorie (/img/cat/:id.svg),
// afin de ne jamais afficher une photo qui ne correspond pas au produit.
const CATEGORY_PHOTO = {
  63: CHARGER, 64: CHARGER, 65: CHARGER, 66: CHARGER, 67: CHARGER, 68: CHARGER, 70: CHARGER, 96: CHARGER,
  69: POWERBANK,
  58: CABLE, 95: CABLE, 92: CABLE,
  59: EARBUDS, 60: EARBUDS, 61: EARBUDS, 62: EARBUDS,
  76: HEADSET, 77: HEADSET,
  81: SPEAKER,
  91: WATCH,
  71: MOUSE, 72: MOUSE,
};

export function categoryPlaceholder(familleId) {
  return `/img/cat/${Number(familleId)}.svg`;
}

export function getCategoryImage(familleId) {
  const file = CATEGORY_PHOTO[Number(familleId)];
  return (file && img(file)) || categoryPlaceholder(familleId);
}

export function matchProductImage(id, code, libelle = '', familleId = 0) {
  const fid = Number(familleId);
  const up = String(libelle).toUpperCase();

  // 1. Photo dédiée au SKU / ID si elle existe dans images_articles
  for (const key of [code, String(id)]) {
    if (!key) continue;
    for (const ext of ['png', 'jpg', 'jpeg', 'webp']) {
      const hit = img(`${key}.${ext}`);
      if (hit) return hit;
    }
  }

  // 2. Affinage à l'intérieur des familles audio
  if ([76, 77, 62].includes(fid)) {
    if (/\b(BAFFLE|ENCEINTE|SPEAKER|JBL)\b/.test(up)) return img(SPEAKER) || categoryPlaceholder(fid);
    if (fid === 62 && /\b(CASQUE|HEADSET|AIR\s*MAX)\b/.test(up)) return img(HEADSET) || categoryPlaceholder(fid);
  }
  if (fid === 81 && /\b(KIT|TWS|ECOUTEUR|AIRPODS)\b/.test(up)) return img(EARBUDS) || categoryPlaceholder(fid);

  // 3. Photo de la famille, sinon illustration neutre
  return getCategoryImage(fid);
}
