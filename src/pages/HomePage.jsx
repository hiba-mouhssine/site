import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Truck,
  Banknote,
  ShieldCheck,
  Headphones,
  Flame,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getCatLabel } from '../i18n/darija';
import ProductCard from '../components/ProductCard';
import BrandMark, { sortBrandsForShowcase } from '../components/BrandMark';
import { getFlareTheme } from '../utils/flareThemes';

const HERO_SLIDES = [
  {
    tagFr: 'NOUVELLE COLLECTION',
    tagAry: 'تشكيلة جديدة',
    titleFr: 'Téléphones & Chargeurs Rapides',
    titleAry: 'تيليفونات وشارجورات سريعين',
    subtitleFr: 'Des accessoires certifiés Samsung, Apple iOS, Ugreen, Konfulon et Jawda livrés chez vous en 24h–72h.',
    subtitleAry: 'أكسسوارات أصلية من سامسونج، آيفون، Ugreen، Konfulon و Jawda كتوصل تال لباب الدار فـ 24 تا 72 ساعة.',
    ctaFr: 'Découvrir la boutique',
    ctaAry: 'كتاشف المتجر',
    ctaLink: '/boutique',
    image: '/images-articles/adaptateur_chargeur_rapide_67w.webp',
    bg: 'from-[#EFF6FF] to-[#E0F2FE]',
  },
  {
    tagFr: 'AUTONOMIE & ÉNERGIE',
    titleFr: 'Batteries Externes 30 000 mAh',
    titleAry: 'باور بانك 30000mAh قوي',
    subtitleFr: 'Charge rapide 22.5W à 65W avec affichage LED pour ne jamais tomber en panne de batterie.',
    subtitleAry: 'شارج سريع من 22.5W حتى لـ 65W بشاشة LED باش ما عمرك تبقى بلا شارج فالسفر أو الخدمة.',
    ctaFr: 'Voir les Power Banks',
    ctaAry: 'شوف الباور بانك',
    ctaLink: '/boutique?univers=chargeurs-energie',
    image: '/images-articles/batterie_externe_30000mah.webp',
    bg: 'from-[#ECFEFF] to-[#DBEAFE]',
  },
  {
    tagFr: 'OBJETS CONNECTÉS & AUDIO',
    titleFr: 'Smartwatches AMOLED & Casques',
    titleAry: 'مكانات ذكية وكاسكات بلوتوث',
    subtitleFr: 'Montres connectées, écouteurs sans fil et enceintes Bluetooth au meilleur prix au Maroc.',
    subtitleAry: 'سمارت واتش AMOLED، إيكوتور بلا خيط وبافلات بلوتوث بأحسن تمن فالمغرب.',
    ctaFr: 'Explorer l’audio & montres',
    ctaAry: 'شوف الصوتيات والمكانات',
    ctaLink: '/boutique?univers=audio-kits-son',
    image: '/images-articles/montre_connectee_amoled.webp',
    bg: 'from-[#F0F9FF] to-[#E0E7FF]',
  },
];

const FEATURED_CAT_IDS = [65, 69, 58, 62, 76, 81, 91, 72];

export default function HomePage() {
  const { familles, marques, lang, t, techToken, techAuthHeaders } = useStore();
  const [homeData, setHomeData] = useState(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [activeTab, setActiveTab] = useState('nouveautes');

  useEffect(() => {
    fetch('/api/home', { headers: techAuthHeaders() })
      .then((r) => r.json())
      .then((data) => setHomeData(data))
      .catch(console.error);
  }, [techToken]);

  const { slides, hasFlareSlides } = useMemo(() => {
    const promos = homeData?.promos || [];
    const flares = homeData?.promoFlares || [];
    if (promos.length > 0 && flares.length > 0) {
      const maxDiscount = promos.reduce((m, p) => Math.max(m, Number(p.discount_percent || 0)), 0);
      const promoCount = promos.length;
      const fallbackImg = promos[0]?.image_url || '/images-articles/adaptateur_chargeur_rapide_67w.webp';
      const flareSlides = flares.map((f) => ({
        isFlare: true,
        id: f.id,
        theme: f.theme || 'crimson',
        tagFr: f.badge_fr || 'PROMO FLASH',
        tagAry: f.badge_ary || 'برومو فلاش',
        titleFr: f.titre_fr,
        titleAry: f.titre_ary || f.titre_fr,
        subtitleFr: f.sous_titre_fr || '',
        subtitleAry: f.sous_titre_ary || f.sous_titre_fr || '',
        ctaFr: f.cta_fr || 'Profiter des promos',
        ctaAry: f.cta_ary || 'استافد من التخفيضات',
        ctaLink: f.cta_link || '/boutique?promo=1',
        image: f.image_url || fallbackImg,
        maxDiscount,
        promoCount,
      }));
      return { slides: [...flareSlides, ...HERO_SLIDES], hasFlareSlides: true };
    }
    return { slides: HERO_SLIDES, hasFlareSlides: false };
  }, [homeData]);

  useEffect(() => {
    setSlideIdx(0);
  }, [hasFlareSlides]);

  useEffect(() => {
    const id = setInterval(() => {
      setSlideIdx((s) => (s + 1) % slides.length);
    }, 6000);
    return () => clearInterval(id);
  }, [slides.length]);

  const topCategories = useMemo(() => {
    const byId = new Map(familles.map((f) => [f.id, f]));
    const chosen = [];
    const usedImgs = new Set();
    for (const id of FEATURED_CAT_IDS) {
      const cat = byId.get(id);
      if (cat && !usedImgs.has(cat.image_url)) {
        chosen.push(cat);
        usedImgs.add(cat.image_url);
      }
    }
    for (const cat of familles) {
      if (chosen.length >= 8) break;
      if (!chosen.some((c) => c.id === cat.id)) {
        if (!usedImgs.has(cat.image_url) || chosen.length < 8) {
          chosen.push(cat);
          usedImgs.add(cat.image_url);
        }
      }
    }
    return chosen.slice(0, 8);
  }, [familles]);

  const currentSlide = slides[slideIdx % slides.length] || slides[0];
  const activeFlareTheme = currentSlide?.isFlare ? getFlareTheme(currentSlide.theme) : null;
  const tabProducts =
    activeTab === 'nouveautes'
      ? homeData?.nouveautes || []
      : activeTab === 'bestsellers'
      ? homeData?.bestsellers || []
      : homeData?.promos?.length
      ? homeData.promos
      : homeData?.packs || [];

  return (
    <div className="space-y-8 pb-8">
      {/* 1. HERO PLEINE LARGEUR + 2 CARTES LATÉRALES */}
      <section className="bp-container pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 relative rounded-2xl overflow-hidden border border-[#EAECEF] bg-white min-h-[340px] sm:min-h-[380px] grid grid-cols-1 md:grid-cols-12">
            {currentSlide.isFlare && activeFlareTheme ? (
              <div className={`md:col-span-6 p-7 sm:p-10 flex flex-col justify-center bg-gradient-to-br ${activeFlareTheme.heroBg} text-white relative overflow-hidden`}>
                <div className="pointer-events-none absolute -top-16 -end-16 w-48 h-48 rounded-full bg-white/15 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-16 -start-12 w-40 h-40 rounded-full bg-white/10 blur-2xl" />

                <div className="relative z-10 flex flex-wrap items-center gap-2 mb-3">
                  <span className={`inline-flex items-center gap-1.5 w-fit px-3 py-1 rounded-full text-[11px] font-extrabold tracking-wider uppercase ${activeFlareTheme.badgeBg}`}>
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    <Flame className="w-3.5 h-3.5" />
                    <span>{t(currentSlide.tagFr, currentSlide.tagAry)}</span>
                  </span>
                  {currentSlide.maxDiscount > 0 && (
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black tracking-wide uppercase shadow-sm ${activeFlareTheme.accentPill}`} dir="ltr">
                      <Sparkles className="w-3 h-3" />
                      <span>{t(`JUSQU'À -${currentSlide.maxDiscount}%`, `حتى لـ -${currentSlide.maxDiscount}%`)}</span>
                    </span>
                  )}
                </div>

                <h1 className="relative z-10 font-display font-extrabold text-2xl sm:text-4xl text-white leading-tight">
                  {t(currentSlide.titleFr, currentSlide.titleAry)}
                </h1>
                <p className="relative z-10 text-sm text-white/90 mt-3 leading-relaxed">
                  {t(currentSlide.subtitleFr, currentSlide.subtitleAry)}
                </p>
                <div className="relative z-10 mt-6 flex flex-wrap gap-3">
                  <Link
                    to={currentSlide.ctaLink}
                    className={`px-6 py-3 rounded-lg font-extrabold text-sm inline-flex items-center gap-2 shadow-sm transition-colors ${activeFlareTheme.ctaClass}`}
                  >
                    {t(currentSlide.ctaFr, currentSlide.ctaAry)}
                    <ArrowRight className="w-4 h-4 rtl-flip" />
                  </Link>
                  <Link
                    to="/boutique?promo=1"
                    className="px-4 py-3 rounded-lg bg-white/10 hover:bg-white/20 border border-white/30 text-white font-semibold text-sm transition-colors inline-flex items-center gap-1.5"
                  >
                    <Flame className="w-4 h-4" />
                    <span>{t(`${currentSlide.promoCount} offres`, `${currentSlide.promoCount} عرض`)}</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className={`md:col-span-6 p-7 sm:p-10 flex flex-col justify-center bg-gradient-to-br ${currentSlide.bg}`}>
                <span className="inline-block w-fit px-3 py-1 rounded-full bg-[#1D4ED8]/10 text-[#1D4ED8] text-[11px] font-bold tracking-wider uppercase mb-3">
                  {t(currentSlide.tagFr, currentSlide.tagAry)}
                </span>
                <h1 className="font-display font-extrabold text-2xl sm:text-4xl text-[#0F172A] leading-tight">
                  {t(currentSlide.titleFr, currentSlide.titleAry)}
                </h1>
                <p className="text-sm text-[#475569] mt-3 leading-relaxed">
                  {t(currentSlide.subtitleFr, currentSlide.subtitleAry)}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to={currentSlide.ctaLink}
                    className="px-6 py-3 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-sm inline-flex items-center gap-2 transition-colors"
                  >
                    {t(currentSlide.ctaFr, currentSlide.ctaAry)}
                    <ArrowRight className="w-4 h-4 rtl-flip" />
                  </Link>
                  <Link
                    to="/categories"
                    className="px-5 py-3 rounded-lg bg-white hover:bg-slate-50 border border-[#E2E8F0] text-[#0F172A] font-semibold text-sm transition-colors"
                  >
                    {t('Catégories', 'الأصناف')}
                  </Link>
                </div>
              </div>
            )}

            <div className="hidden md:block md:col-span-6 relative h-full min-h-[340px] bg-[#ECEFF3] overflow-hidden">
              <img
                src={currentSlide.image}
                alt={t(currentSlide.titleFr, currentSlide.titleAry)}
                width={640}
                height={480}
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover object-center transition-all duration-500 block"
              />
              {currentSlide.isFlare && activeFlareTheme && currentSlide.maxDiscount > 0 && (
                <div
                  className={`absolute top-4 end-4 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black shadow-lg ${activeFlareTheme.accentPill}`}
                  dir="ltr"
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>-{currentSlide.maxDiscount}%</span>
                </div>
              )}
            </div>

            <button
              onClick={() => setSlideIdx((s) => (s - 1 + slides.length) % slides.length)}
              className="absolute start-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow text-[#0F172A] flex items-center justify-center cursor-pointer z-20"
              aria-label="Précédent"
            >
              <ChevronLeft className="w-4 h-4 rtl-flip" />
            </button>
            <button
              onClick={() => setSlideIdx((s) => (s + 1) % slides.length)}
              className="absolute end-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow text-[#0F172A] flex items-center justify-center cursor-pointer z-20"
              aria-label="Suivant"
            >
              <ChevronRight className="w-4 h-4 rtl-flip" />
            </button>

            <div className="absolute bottom-3 start-8 flex gap-2 z-20">
              {slides.map((s, i) => (
                <button
                  key={s.id || i}
                  onClick={() => setSlideIdx(i)}
                  aria-label={`Slide ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === slideIdx % slides.length
                      ? `w-7 ${currentSlide.isFlare && activeFlareTheme ? activeFlareTheme.dotActive : 'bg-[#1D4ED8]'}`
                      : currentSlide.isFlare
                      ? 'w-2 bg-white/40'
                      : 'w-2 bg-[#94A3B8]/50'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <Link
              to="/boutique?univers=audio-kits-son"
              className="rounded-2xl bg-white border border-[#EAECEF] hover:border-[#1D4ED8]/40 overflow-hidden grid grid-cols-12 items-stretch transition-all group"
            >
              <div className="col-span-6 p-5 flex flex-col justify-center">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                  {t('Audio Sans Fil', 'صوتيات بلا خيط')}
                </span>
                <h3 className="font-display font-bold text-lg text-[#0F172A] mt-0.5">
                  {t('Casques & Écouteurs', 'كاسكات وإيكوتور')}
                </h3>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] group-hover:underline mt-2">
                  {t('Acheter', 'شري دابا')} <ArrowRight className="w-3.5 h-3.5 rtl-flip" />
                </span>
              </div>
              <div className="col-span-6 bg-[#ECEFF3] overflow-hidden min-h-[150px]">
                <img
                  src="/images-articles/casque_audio_bluetooth.webp"
                  alt="Casque audio Bluetooth BADRPHONE"
                  width={360}
                  height={270}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 block"
                />
              </div>
            </Link>

            <Link
              to="/boutique?univers=gaming-informatique"
              className="rounded-2xl bg-white border border-[#EAECEF] hover:border-[#0284C7]/40 overflow-hidden grid grid-cols-12 items-stretch transition-all group"
            >
              <div className="col-span-6 p-5 flex flex-col justify-center">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
                  {t('Gaming & PC', 'گيمينغ وبيسي')}
                </span>
                <h3 className="font-display font-bold text-lg text-[#0F172A] mt-0.5">
                  {t('Souris, Claviers & Packs', 'سوري وكلافيي وباكات')}
                </h3>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] group-hover:underline mt-2">
                  {t('Découvrir', 'شوف العروض')} <ArrowRight className="w-3.5 h-3.5 rtl-flip" />
                </span>
              </div>
              <div className="col-span-6 bg-[#ECEFF3] overflow-hidden min-h-[150px]">
                <img
                  src="/images-articles/souris_gamer_rgb.webp"
                  alt="Souris gamer RGB BADRPHONE"
                  width={360}
                  height={270}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 block"
                />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. BANDEAU DES 4 ENGAGEMENTS */}
      <section className="bp-container">
        <div className="bg-white rounded-2xl border border-[#EAECEF] p-4 sm:p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Truck, title: t('Livraison 24h–72h', 'التوصيل فـ 24–72 ساعة'), desc: t('Expédition partout au Maroc', 'لجميع مدن المغرب') },
            { icon: Banknote, title: t('Paiement à la livraison', 'الخلاص عند الاستلام'), desc: t('En espèces à la réception', 'حتى يوصلك الكولي عاد تخلص') },
            { icon: ShieldCheck, title: t('Retours sous 7 jours', 'الاسترجاع فـ 7 أيام'), desc: t('Produits testés et garantis', 'سلعة مجربة ومضمونة') },
            { icon: Headphones, title: t('Assistance 7j/7', 'خدمة الكليان 7/7'), desc: t('Support rapide via WhatsApp', 'تواصل سريع فالواتساب') },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
                <item.icon className="w-5 h-5" />
              </div>
              <div>
                <div className="font-display font-bold text-sm text-[#0F172A]">{item.title}</div>
                <div className="text-xs text-[#64748B]">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. NOS CATÉGORIES */}
      <section className="bp-container">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#0F172A]">
              {t('Nos Catégories', 'الأصناف ديالنا')}
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B]">
              {t(`Parcourez nos ${familles.length} catégories de téléphonie et accessoires`, `تصفح ${familles.length} صنف ديال التيليفونات والأكسسوارات`)}
            </p>
          </div>
          <Link to="/categories" className="text-sm font-bold text-[#1D4ED8] hover:underline inline-flex items-center gap-1">
            {t('Toutes les catégories', 'جميع الأصناف')} <ArrowRight className="w-4 h-4 rtl-flip" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3.5">
          {topCategories.map((cat) => {
            const imgSrc = cat.image_url || '/images-articles/adaptateur_chargeur_rapide_67w.webp';
            const isWhiteV2 = imgSrc.includes('images-articles-v2') || imgSrc.includes('images-services');
            return (
              <Link
                key={cat.id}
                to={`/categorie/${cat.slug}`}
                className="bg-white rounded-xl border border-[#EAECEF] hover:border-[#1D4ED8]/40 hover:shadow-md overflow-hidden transition-all group flex flex-col"
              >
                <div className={`w-full aspect-[4/3] overflow-hidden ${isWhiteV2 ? 'bg-white' : 'bg-[#ECEFF3]'}`}>
                  <img
                    src={imgSrc}
                    alt={getCatLabel(cat, cat.libelle, lang)}
                    width={240}
                    height={180}
                    className={`w-full h-full object-center group-hover:scale-110 transition-transform duration-500 block ${
                      isWhiteV2 ? 'object-contain p-1' : 'object-cover scale-[1.04]'
                    }`}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="p-3 text-center flex-1 flex flex-col justify-center">
                  <div className="font-display font-bold text-xs text-[#0F172A] group-hover:text-[#1D4ED8] line-clamp-2">
                    {getCatLabel(cat, cat.libelle, lang)}
                  </div>
                  <div className="text-[11px] text-[#64748B] mt-1">
                    {cat.nb_articles} {t('produits', 'منتوج')}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. NOTRE SÉLECTION DE PRODUITS */}
      <section className="bp-container">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-6 border-b border-[#EAECEF] pb-2">
            {[
              ['nouveautes', t('Nouveautés', 'الجديد')],
              ['bestsellers', t('Meilleures ventes', 'الأكثر مبيعا')],
              ['packs', t('Promotions', 'التخفيضات')],
            ].map(([key, label]) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`font-display font-bold text-sm sm:text-base pb-2 -mb-[9px] border-b-2 transition-colors cursor-pointer ${
                  activeTab === key
                    ? 'border-[#1D4ED8] text-[#1D4ED8]'
                    : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <Link to="/boutique" className="text-sm font-bold text-[#1D4ED8] hover:underline">
            {t('Voir toute la boutique →', 'شوف المتجر كامل ←')}
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {tabProducts.slice(0, 10).map((prod) => (
            <ProductCard key={prod.id} article={prod} />
          ))}
        </div>
      </section>

      {/* 5. DOUBLE BANNIÈRE VISUELLE + PACKS & OFFRES */}
      <section className="bp-container space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            to="/categorie/cables-usb-c-ios-v8-fast-58"
            className="rounded-2xl bg-white border border-[#EAECEF] hover:border-[#1D4ED8]/40 overflow-hidden grid grid-cols-12 items-stretch transition-all group"
          >
            <div className="col-span-7 p-6 flex flex-col justify-center">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                {t('Câbles Haute Résistance', 'كابليات صحاح وعمر طويل')}
              </span>
              <h3 className="font-display font-extrabold text-xl text-[#0F172A] mt-1">
                {t('Câbles Tressés USB-C & iOS', 'كابليات USB-C وآيفون مضفورين')}
              </h3>
              <p className="text-xs text-[#64748B] mt-1">
                {t('Charge rapide jusqu’à 240W & transfert haute vitesse.', 'شارج سريع حتى لـ 240W ونقل سريع للداتا.')}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8] mt-3 group-hover:underline">
                {t('Voir les câbles', 'شوف الكابليات')} <ArrowRight className="w-3.5 h-3.5 rtl-flip" />
              </span>
            </div>
            <div className="col-span-5 bg-[#ECEFF3] overflow-hidden min-h-[160px]">
              <img
                src="/images-articles/cable_usb_c_tresse.webp"
                alt="Câble USB-C tressé haute résistance"
                width={400}
                height={280}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 block"
              />
            </div>
          </Link>

          <Link
            to="/categorie/kits-ecouteurs-bluetooth-62"
            className="rounded-2xl bg-white border border-[#EAECEF] hover:border-[#1D4ED8]/40 overflow-hidden grid grid-cols-12 items-stretch transition-all group"
          >
            <div className="col-span-7 p-6 flex flex-col justify-center">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
                {t('Son Haute Définition', 'صوت نقي وعالي الجودة')}
              </span>
              <h3 className="font-display font-extrabold text-xl text-[#0F172A] mt-1">
                {t('Écouteurs Bluetooth & Enceintes', 'ليزيكوتور بلوتوث والبافلات')}
              </h3>
              <p className="text-xs text-[#64748B] mt-1">
                {t('Basses profondes, autonomie longue durée et micro clair.', 'باس مجهد، باتري كيشد مزيان وميكرو واضح.')}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0284C7] mt-3 group-hover:underline">
                {t('Découvrir l’audio', 'كتاشف الصوتيات')} <ArrowRight className="w-3.5 h-3.5 rtl-flip" />
              </span>
            </div>
            <div className="col-span-5 bg-[#ECEFF3] overflow-hidden min-h-[160px]">
              <img
                src="/images-articles/ecouteurs_sans_fil_bluetooth.webp"
                alt="Écouteurs sans fil Bluetooth"
                width={400}
                height={280}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 block"
              />
            </div>
          </Link>
        </div>

        {homeData?.promos?.length > 0 && (() => {
          const maxDiscount = Math.max(...homeData.promos.map((p) => Number(p.discount_percent || 0)));
          return (
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B132B] via-[#4C0519] to-[#9F1239] p-5 sm:p-7 border border-rose-500/30 shadow-xl space-y-5">
              <div className="absolute -top-16 -end-16 w-56 h-56 rounded-full bg-rose-500/20 blur-3xl pointer-events-none" />
              <div className="absolute -bottom-16 -start-16 w-56 h-56 rounded-full bg-amber-400/15 blur-3xl pointer-events-none" />

              <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E11D48] text-white text-[11px] font-extrabold uppercase tracking-wider shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-amber-300 animate-ping" />
                      <Flame className="w-3.5 h-3.5 text-amber-200" />
                      <span>{t('PROMO FLASH', 'عروض حصرية وتخفيضات')}</span>
                    </span>
                    {maxDiscount > 0 && (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-400 text-[#0B132B] text-[11px] font-extrabold shadow-sm" dir="ltr">
                        <Sparkles className="w-3.5 h-3.5" />
                        {t(`JUSQU'À -${maxDiscount}%`, `تخفيض حتى لـ -${maxDiscount}%`)}
                      </span>
                    )}
                  </div>
                  <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white">
                    {t('Promotions & Offres Spéciales du Moment', 'همزات وتخفيضات BADRPHONE الحالية')}
                  </h2>
                  <p className="text-xs sm:text-sm text-rose-100/90">
                    {t(
                      'Profitez de nos prix réduits en stock limité directement depuis la boutique.',
                      'استافد من هاد الأتمنة المخفضة دابا قبل ما تسالي الكمية.'
                    )}
                  </p>
                </div>

                <Link
                  to="/packs-offres"
                  className="px-5 py-3 rounded-xl bg-white hover:bg-rose-50 text-[#9F1239] text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shrink-0 shadow-md transition-colors"
                >
                  <span>{t('Voir toutes les promos', 'شوف جميع التخفيضات')}</span>
                  <ArrowRight className="w-4 h-4 rtl-flip" />
                </Link>
              </div>

              <div className="relative grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {homeData.promos.slice(0, 10).map((prod) => (
                  <ProductCard key={prod.id} article={prod} />
                ))}
              </div>
            </div>
          );
        })()}
      </section>

      {/* 6. NOS MARQUES */}
      <section className="bp-container space-y-8">
        <div className="bg-white rounded-2xl border border-[#EAECEF] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#0F172A]">
              {t('Nos marques', 'الماركات ديالنا')}
            </h2>
            <Link to="/nos-marques" className="text-xs sm:text-sm font-bold text-[#1D4ED8] hover:underline">
              {t('Toutes les marques →', 'جميع الماركات ←')}
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {sortBrandsForShowcase(marques).slice(0, 10).map((m) => (
              <Link
                key={m.id}
                to={`/boutique?marque=${encodeURIComponent(m.slug)}`}
                className="p-3 rounded-xl bg-[#F7F8FA] hover:bg-[#EFF6FF] border border-[#EAECEF] hover:border-[#1D4ED8]/40 text-center transition-all flex flex-col items-center gap-1.5 group"
              >
                <BrandMark slug={m.slug} name={m.nom} size="md" />
                <div className="font-display font-bold text-xs text-[#0F172A] group-hover:text-[#1D4ED8] truncate w-full">{m.nom}</div>
                <div className="text-[11px] text-[#64748B]">
                  {m.nb_articles} {t('produits', 'منتوج')}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
