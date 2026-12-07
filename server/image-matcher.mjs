import fs from 'node:fs';
import path from 'node:path';

const IMAGE_SOURCES = [
  { dir: path.resolve(process.cwd(), 'images_articles'), prefix: '/images-articles' },
  { dir: path.resolve(process.cwd(), 'images_articles_v2'), prefix: '/images-articles-v2' },
];

let cachedMap = null;
let cachedAt = 0;

function getAvailableImagesMap() {
  if (cachedMap && Date.now() - cachedAt < 2000) return cachedMap;
  const map = new Map();
  for (const src of IMAGE_SOURCES) {
    try {
      const files = fs.readdirSync(src.dir).filter((f) => /\.(png|jpe?g|webp|svg)$/i.test(f));
      for (const f of files) {
        map.set(f.toLowerCase(), `${src.prefix}/${f}`);
      }
    } catch {
      // Dossier absent
    }
  }
  cachedMap = map;
  cachedAt = Date.now();
  return cachedMap;
}

function img(name) {
  return getAvailableImagesMap().get(String(name || '').toLowerCase()) || null;
}

// Photos v1 (images_articles)
const CHARGER = 'adaptateur_chargeur_rapide_67w.png';
const POWERBANK = 'batterie_externe_30000mah.png';
const CABLE = 'cable_usb_c_tresse.png';
const HEADSET = 'casque_audio_bluetooth.png';
const EARBUDS = 'ecouteurs_sans_fil_bluetooth.png';
const SPEAKER = 'enceinte_bluetooth_rgb.png';
const WATCH = 'montre_connectee_amoled.png';
const MOUSE = 'souris_gamer_rgb.png';

// Photos v2 (images_articles_v2)
const CAMERA = 'camera_surveillance.png';
const USB_SD = 'cle_usb_et_carte_memoire.png';
const PACK_GAMER = 'kb501cm_gamenote_pack_clavier_casque_souris.png';
const STARRY_SKY = 'kl_12_starry_sky.png';
const PHONE_STAND = 'rh_1_royal_support_telephone.png';
const RING_LIGHT = 'ringlight.png';
const ROUTER_WIFI = 'routeur_wifi_huawei_original.png';
const TV_BOX = 'tv_box.png';

const CATEGORY_PHOTO = {
  63: CHARGER, 64: CHARGER, 65: CHARGER, 66: CHARGER, 67: CHARGER, 68: CHARGER, 70: CHARGER, 96: CHARGER,
  69: POWERBANK,
  58: CABLE, 95: CABLE, 92: CABLE,
  59: EARBUDS, 60: EARBUDS, 61: EARBUDS, 62: EARBUDS,
  76: HEADSET, 77: HEADSET,
  81: SPEAKER,
  91: WATCH,
  71: MOUSE, 72: MOUSE,
  // v2 mappings
  73: PACK_GAMER, 74: PACK_GAMER, 75: PACK_GAMER,
  79: PHONE_STAND, 80: PHONE_STAND, 82: PHONE_STAND,
  83: RING_LIGHT, 84: RING_LIGHT,
  87: TV_BOX, 97: TV_BOX,
  89: ROUTER_WIFI,
  98: USB_SD,
  102: CAMERA,
  103: STARRY_SKY,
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

  // 1. Photo dédiée au SKU / ID si elle existe dans l'un des dossiers
  for (const key of [code, String(id)]) {
    if (!key) continue;
    for (const ext of ['png', 'jpg', 'jpeg', 'webp']) {
      const hit = img(`${key}.${ext}`);
      if (hit) return hit;
    }
  }

  // 2. Correspondances exactes produits phares v2
  if (Number(id) === 984 || /\bKB\s*501\s*CM\b/i.test(up)) return img(PACK_GAMER) || categoryPlaceholder(fid);
  if (Number(id) === 1442 || /\b(KL\s*12|STARRY\s*SKY)\b/i.test(up)) return img(STARRY_SKY) || categoryPlaceholder(fid);
  if (Number(id) === 1112 || /\bRH\s*1\b/i.test(up)) return img(PHONE_STAND) || categoryPlaceholder(fid);

  // 3. Correspondances précises par mots-clés
  if (/\b(CAMERA|EZVIZ|IMOU|TAPO|DOOM)\b/i.test(up)) return img(CAMERA) || categoryPlaceholder(fid);
  if (/\b(CLE\s*USB|SANDISK|SANDIK|KING\s*STON|MICRO\s*SD|SDHC|MEMOIR)\b/i.test(up)) return img(USB_SD) || categoryPlaceholder(fid);
  if (/\b(ROUTEUR|ROUTETR|ROUETR|POINT\s*ACCES|POUINT\s*ACCE|TENDA|MERCUSYS)\b/i.test(up)) return img(ROUTER_WIFI) || categoryPlaceholder(fid);
  if (/\b(RING\s*LIGHT|TRIPOD|TREPIED|SELFIE)\b/i.test(up)) return img(RING_LIGHT) || categoryPlaceholder(fid);
  if (/\b(TV\s*BOX|TVBOX|RECEPTEUR|TELECOMMANDE|REMOTE)\b/i.test(up)) return img(TV_BOX) || categoryPlaceholder(fid);
  if (/\b(SUPPORT)\b/i.test(up) && fid !== 85) return img(PHONE_STAND) || categoryPlaceholder(fid);

  if (fid === 99 && /\b(HDMI|CABLE|VGA|DISPLAY\s*PORT)\b/i.test(up)) return img(CABLE) || categoryPlaceholder(fid);

  // 4. Affinage à l'intérieur des familles audio
  if ([76, 77, 62].includes(fid)) {
    if (/\b(BAFFLE|ENCEINTE|SPEAKER|JBL)\b/.test(up)) return img(SPEAKER) || categoryPlaceholder(fid);
    if (fid === 62 && /\b(CASQUE|HEADSET|AIR\s*MAX)\b/.test(up)) return img(HEADSET) || categoryPlaceholder(fid);
  }
  if (fid === 81 && /\b(KIT|TWS|ECOUTEUR|AIRPODS)\b/.test(up)) return img(EARBUDS) || categoryPlaceholder(fid);

  // 5. Fallback catégorie
  return getCategoryImage(fid);
}
