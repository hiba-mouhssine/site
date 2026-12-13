export const CATEGORY_LABELS_ARY = {
  94: 'تيليفونات وهواتف محمولة',
  104: 'باتريات التيليفون',
  105: 'إصلاح التيليفونات والخدمات',
  63: 'شارجورات كاملين مخلطين',
  64: 'شارجورات آيفون كاملين',
  66: 'شارجورات سامسونج كاملين',
  65: 'ريوس الشارج السريع',
  67: 'أكسسوارات سامسونج الأصلية',
  68: 'أكسسوارات آيفون الأصلية',
  69: 'باور بانك وباتريات خارجية',
  70: 'شارجورات الطوموبيل',
  96: 'ترانسفو وشاحن كهربائي',
  58: 'كابليات USB-C وآيفون و V8',
  95: 'كابليات HDMI و VGA والضو',
  92: 'أدابتور وموزعات USB',
  99: 'محولات الصوت والصورة',
  98: 'كلي USB وكارط ميموار',
  62: 'ليزيكوتور بلوتوث بلا خيط',
  61: 'ليزيكوتور آيفون',
  60: 'ليزيكوتور Type-C',
  59: 'ليزيكوتور جاك 3.5mm',
  76: 'كاسكات الصوت والبلوتوث',
  81: 'بافلات ومكبرات الصوت بلوتوث',
  86: 'راديوات محمولة',
  91: 'مكانات ذكية (سمارت واتش)',
  101: 'مكانات ومنبهات LED',
  102: 'كاميرات المراقبة بالويفي',
  103: 'منتوجات ذكية متنوعة',
  75: 'باكات گيمينغ كاملين',
  77: 'كاسكات گيمينغ RGB',
  72: 'سوري گيمينغ RGB',
  74: 'كلافيي گيمينغ RGB',
  78: 'مانيطات الألعاب',
  71: 'سوري للبيسي والبيرو',
  73: 'كلافيي للبيسي والبيرو',
  80: 'سيبورة التيليفون للطوموبيل',
  79: 'سيبورة التيليفون للموطور',
  82: 'سيبورة التيليفون للبيرو',
  83: 'رينغ لايت وإضاءة التصوير',
  84: 'تريبيي وعصا السيلفي',
  100: 'ميكروفونات التصوير',
  87: 'تيفي بوكس أندرويد وريسيبتور',
  89: 'روتور ونقطة ويفي',
  97: 'تيليكوموند التلفزة والريسيبتور',
  85: 'سيبورة التلفزة للحيط',
  88: 'طوندوز وماكينات الحلاقة',
  90: 'حجرات وبيل LED',
  93: 'فرفارات ومبردات',
};

export const UNIVERS_ARY = {
  'telephones-batteries': {
    titre: 'التيليفونات والباتريات',
    description: 'هواتف جديدة وكلاسيكية وباتريات التبديل الأصلية',
  },
  'chargeurs-energie': {
    titre: 'الشارجورات والباور بانك',
    description: 'شارجورات سريعين، ريوس الشارج وباور بانك',
  },
  'cables-adaptateurs-stockage': {
    titre: 'الكابليات والأدابتور والتخزين',
    description: 'كابليات USB-C وآيفون و HDMI وكلي USB وكارط ميموار',
  },
  'audio-kits-son': {
    titre: 'الصوتيات وليزيكوتور والبافلات',
    description: 'إيكوتور بلوتوث، كاسكات الصوت ومكبرات الصوت',
  },
  'smartwatch-connectes': {
    titre: 'المكانات الذكية والكونيكتي',
    description: 'سمارت واتش AMOLED ومنبهات وكاميرات الويفي',
  },
  'gaming-informatique': {
    titre: 'الگيمينغ والبيسي',
    description: 'باكات گيمينغ، كلافيي، سوري، كاسكات ومانيطات',
  },
  'supports-createurs-auto': {
    titre: 'السيبورات والتصوير والطوموبيل',
    description: 'سيبورات الطوموبيل والموطور، رينغ لايت وميكروفونات',
  },
  'tv-reseau-equipement': {
    titre: 'التلفزة والويفي والإصلاح',
    description: 'تيفي بوكس، روتور ويفي، تيليكوموند وورشة الإصلاح',
  },
};

export function getCatLabel(catOrId, fallback, lang) {
  if (lang !== 'ary') return fallback || (typeof catOrId === 'object' ? catOrId?.libelle : '') || '';
  const id = typeof catOrId === 'object' ? Number(catOrId?.id) : Number(catOrId);
  return CATEGORY_LABELS_ARY[id] || fallback || (typeof catOrId === 'object' ? catOrId?.libelle : '') || '';
}

export function getUnivTitle(uKey, universObj, lang) {
  if (lang === 'ary' && UNIVERS_ARY[uKey]) return UNIVERS_ARY[uKey].titre;
  return universObj?.[uKey]?.titre || '';
}

export function getUnivDesc(uKey, universObj, lang) {
  if (lang === 'ary' && UNIVERS_ARY[uKey]) return UNIVERS_ARY[uKey].description;
  return universObj?.[uKey]?.description || '';
}

export function getProductDesc(produit, lang) {
  if (!produit) return '';
  if (lang !== 'ary') return produit.description || '';
  const catName = getCatLabel(produit.famille_id, produit.famille_libelle, 'ary');
  const specs = produit.specs || {};
  const details = [];
  if (specs.puissance) details.push(`القوة: ${specs.puissance}`);
  if (specs.capacite) details.push(`السعة: ${specs.capacite}`);
  if (specs.stockage) details.push(`المساحة: ${specs.stockage}`);
  if (specs.connectique) details.push(`المدخل: ${specs.connectique}`);
  if (specs.sans_fil) details.push(`تقنية: بلوتوث بلا خيط`);
  if (specs.longueur) details.push(`الطول: ${specs.longueur}`);
  const specText = details.length ? `المميزات الأساسية: ${details.join(' • ')}. ` : '';
  return `${produit.libelle} (${produit.marque_nom}) — صنف ${catName}. ${specText}منتوج مجرب ومضمون من عند BADRPHONE مع الخلاص عند الاستلام فجميع مدن المغرب.`;
}

export function getSpecKeyLabel(key, lang) {
  if (lang !== 'ary') return key === 'famille' ? 'Catégorie' : key.replace(/_/g, ' ');
  const map = {
    famille: 'الصنف',
    puissance: 'القوة',
    capacite: 'السعة',
    stockage: 'المساحة',
    longueur: 'الطول',
    connectique: 'المدخل',
    sans_fil: 'الاتصال',
    eclairage: 'الإضاءة',
    ecran: 'الشاشة',
    reseau: 'الشبكة',
  };
  return map[key] || key;
}

