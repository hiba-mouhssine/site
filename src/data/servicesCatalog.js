export const WORKSHOP_SERVICES = [
  {
    id: 'afficheur',
    image: '/images-services/service_badr_phone_1.webp',
    badgeFr: 'Diagnostic gratuit',
    badgeAr: 'تشخيص فابور',
    titleFr: 'Réparation & Changement Afficheur (Écran)',
    titleAr: 'تبديل وإصلاح الأفيشور (الشاشة)',
    descFr:
      'Remplacement écran cassé, tactile défaillant, vitre, OLED/LCD et démontage complet en atelier.',
    descAr:
      'تبديل الشاشة المهرسة، التاكتيل اللي ما كيخدمش، OLED/LCD وفحص كامل للتيليفون فالورشة.',
  },
  {
    id: 'connecteur',
    image: '/images-services/service_badr_phone_10.webp',
    badgeFr: 'Intervention rapide',
    badgeAr: 'إصلاح سريع',
    titleFr: 'Connecteur de Charge & Micro-soudure',
    titleAr: 'إصلاح كونيكتور الشارج والسودور',
    descFr:
      'Réparation port de charge Type-C, V8 / Micro-USB, Lightning et micro-soudure carte mère.',
    descAr:
      'إصلاح وتبديل مدخل الشارج Type-C، V8 و Lightning مع السودور الاحترافي للكارط مير.',
  },
  {
    id: 'logiciel',
    image: '/images-services/service_badr_phone_3.webp',
    badgeFr: 'Android & iOS',
    badgeAr: 'Android و iOS',
    titleFr: 'Diagnostic, Flashage & Déblocage',
    titleAr: 'فلاش، ديبوكاج وتشخيص السوفتوير',
    descFr:
      'Mise à jour système, réinitialisation, déblocage, sauvegarde des données et diagnostic complet.',
    descAr:
      'تحديث السيستيم، إصلاح البلوكاج، الفلاش، ديبوكاج وحفظ المعطيات ديالك.',
  },
  {
    id: 'nettoyage',
    image: '/images-services/pouchette.webp',
    badgeFr: 'Soin complet',
    badgeAr: 'تنظيف احترافي',
    titleFr: 'Nettoyage Complet Smartphone',
    titleAr: 'تنظيف شامل للتيليفون',
    descFr:
      'Nettoyage professionnel du haut-parleur, micro, port de charge, écran et dépoussiérage interne.',
    descAr:
      'تنقية احترافية ديال الباف، الميكرو، مدخل الشارجور، الشاشة وتنظيف الغبرة من الداخل.',
  },
  {
    id: 'incassable',
    image: '/images-services/incassable_transparent.webp',
    badgeFr: 'Pose sans bulles',
    badgeAr: 'تركيب بلا فقاعات',
    titleFr: 'Pose Incassable (Verre Trempé)',
    titleAr: 'تركيب زجاجة واقية (Incassable)',
    descFr:
      'Application propre et alignée de verre trempé transparent, anti-espion ou céramique.',
    descAr:
      'تركيب نقي ومضبوط للزجاجة الواقية الشفافة، Anti-espion أو السيراميك بلا فقاعات.',
  },
  {
    id: 'protection',
    image: '/images-services/netoyage.webp',
    badgeFr: 'Tous modèles',
    badgeAr: 'جميع الموديلات',
    titleFr: 'Coque, Pouchette & Préparation',
    titleAr: 'بوشيط وحماية كاملة للتيليفون',
    descFr:
      'Protection antichoc sur mesure, lentille caméra et préparation complète de votre téléphone.',
    descAr:
      'تجهيز التيليفون ببوشيط صحيحة، حماية الكاميرا وإعداد الهاتف ديالك بأحسن شكل.',
  },
];

export const SERVICE_FORM_OPTIONS = [
  ...WORKSHOP_SERVICES.map((s) => ({
    id: s.id,
    labelFr: s.titleFr,
    labelAr: s.titleAr,
  })),
  {
    id: 'batterie',
    labelFr: 'Changement de Batterie',
    labelAr: 'تبديل الباتري ديال التيليفون',
  },
  {
    id: 'camera_carte',
    labelFr: 'Caméra, Haut-parleur ou Carte Mère',
    labelAr: 'إصلاح الكاميرا، الباف أو الكارط مير',
  },
  {
    id: 'autre',
    labelFr: 'Autre service de réparation / préparation',
    labelAr: 'خدمة أخرى ديال الإصلاح أو التحضير',
  },
];

export function buildServiceWhatsAppUrl(
  waNum,
  { serviceLabel, appareil, details, nom, telephone, urgence, isDarija = false }
) {
  const cleanNum = String(waNum || '212702911187').replace(/\D/g, '') || '212702911187';
  const lines = isDarija
    ? [
        'السلام عليكم ورشة BADRPHONE،',
        `الخدمة المطلوبة : ${serviceLabel || 'إصلاح أو تحضير الهاتف'}`,
        appareil ? `نوع وموديل التيليفون : ${appareil}` : null,
        urgence ? `الوقت المناسب : ${urgence}` : null,
        nom ? `السمية : ${nom}` : null,
        telephone ? `الهاتف : ${telephone}` : null,
        details ? `تفاصيل المشكل : ${details}` : null,
      ]
    : [
        'Bonjour BADRPHONE Atelier,',
        `Service souhaité : ${serviceLabel || 'Réparation / Préparation téléphone'}`,
        appareil ? `Téléphone / Modèle : ${appareil}` : null,
        urgence ? `Délai souhaité : ${urgence}` : null,
        nom ? `Nom : ${nom}` : null,
        telephone ? `Téléphone : ${telephone}` : null,
        details ? `Besoin / Détails : ${details}` : null,
      ];
  return `https://wa.me/${cleanNum}?text=${encodeURIComponent(lines.filter(Boolean).join('\n'))}`;
}
