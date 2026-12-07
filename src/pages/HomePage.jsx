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
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getCatLabel, getBlogPostData } from '../i18n/darija';
import ProductCard from '../components/ProductCard';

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
    image: '/images-articles/adaptateur_chargeur_rapide_67w.png',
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
    image: '/images-articles/batterie_externe_30000mah.png',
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
    image: '/images-articles/montre_connectee_amoled.png',
    bg: 'from-[#F0F9FF] to-[#E0E7FF]',
  },
];

const FEATURED_CAT_IDS = [65, 69, 58, 62, 76, 81, 91, 72];

export default function HomePage() {
  const { familles, marques, lang, t } = useStore();
  const [homeData, setHomeData] = useState(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [activeTab, setActiveTab] = useState('nouveautes');

  useEffect(() => {
    fetch('/api/home')
      .then((r) => r.json())
      .then((data) => setHomeData(data))
      .catch(console.error);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setSlideIdx((s) => (s + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(id);
  }, []);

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

  const currentSlide = HERO_SLIDES[slideIdx];
  const tabProducts =
    activeTab === 'nouveautes'
      ? homeData?.nouveautes || []
      : activeTab === 'bestsellers'
      ? homeData?.bestsellers || []
      : homeData?.packs || [];

  return (
    <div className="space-y-8 pb-8">
      {/* 1. HERO PLEINE LARGEUR + 2 CARTES LATÉRALES */}
      <section className="bp-container pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 relative rounded-2xl overflow-hidden border border-[#EAECEF] bg-white min-h-[340px] sm:min-h-[380px] grid grid-cols-1 md:grid-cols-12">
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

            <div className="hidden md:block md:col-span-6 relative h-full min-h-[340px] bg-[#ECEFF3] overflow-hidden">
              <img
                src={currentSlide.image}
                alt={t(currentSlide.titleFr, currentSlide.titleAry)}
                className="w-full h-full object-cover object-center transition-all duration-500 block"
              />
            </div>

            <button
              onClick={() => setSlideIdx((s) => (s - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              className="absolute start-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow text-[#0F172A] flex items-center justify-center cursor-pointer z-20"
              aria-label="Précédent"
            >
              <ChevronLeft className="w-4 h-4 rtl-flip" />
            </button>
            <button
              onClick={() => setSlideIdx((s) => (s + 1) % HERO_SLIDES.length)}
              className="absolute end-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow text-[#0F172A] flex items-center justify-center cursor-pointer z-20"
              aria-label="Suivant"
            >
              <ChevronRight className="w-4 h-4 rtl-flip" />
            </button>

            <div className="absolute bottom-3 start-8 flex gap-2 z-20">
              {HERO_SLIDES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setSlideIdx(i)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === slideIdx ? 'w-7 bg-[#1D4ED8]' : 'w-2 bg-[#94A3B8]/50'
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
                  src="/images-articles/casque_audio_bluetooth.png"
                  alt="Casque audio Bluetooth"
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
                  src="/images-articles/souris_gamer_rgb.png"
                  alt="Souris gamer RGB"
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
            const imgSrc = cat.image_url || '/images-articles/adaptateur_chargeur_rapide_67w.png';
            const isWhiteV2 = imgSrc.includes('images-articles-v2');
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
                    className={`w-full h-full object-center group-hover:scale-110 transition-transform duration-500 block ${
                      isWhiteV2 ? 'object-contain p-1' : 'object-cover scale-[1.04]'
                    }`}
                    loading="lazy"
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
                src="/images-articles/cable_usb_c_tresse.png"
                alt="Câble USB-C tressé"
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
                src="/images-articles/ecouteurs_sans_fil_bluetooth.png"
                alt="Écouteurs sans fil"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 block"
              />
            </div>
          </Link>
        </div>

        {homeData?.packs?.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#0F172A]">
                  {t('Packs & Offres', 'الباقات والعروض')}
                </h2>
                <p className="text-xs sm:text-sm text-[#64748B]">
                  {t('Nos offres groupées à prix avantageux', 'عروض مجمعة بأتمنة همزة')}
                </p>
              </div>
              <Link to="/packs-offres" className="text-sm font-bold text-[#1D4ED8] hover:underline">
                {t('Tout voir →', 'شوف الكل ←')}
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {homeData.packs.slice(0, 5).map((prod) => (
                <ProductCard key={prod.id} article={prod} />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 6. NOS MARQUES & BLOG */}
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
          <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-3">
            {marques.slice(0, 10).map((m) => (
              <Link
                key={m.id}
                to={`/boutique?marque=${encodeURIComponent(m.slug)}`}
                className="py-3 px-3 rounded-xl bg-[#F7F8FA] hover:bg-[#EFF6FF] border border-[#EAECEF] hover:border-[#1D4ED8]/40 text-center transition-colors"
              >
                <div className="font-display font-bold text-xs text-[#0F172A] truncate">{m.nom}</div>
                <div className="text-[11px] text-[#64748B] mt-0.5">
                  {m.nb_articles} {t('produits', 'منتوج')}
                </div>
              </Link>
            ))}
          </div>
        </div>

        {homeData?.blogs?.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-extrabold text-xl text-[#0F172A]">
                {t('Actualités & Guides du Blog', 'نصائح ومقالات المدونة')}
              </h2>
              <Link to="/blog" className="text-sm font-bold text-[#1D4ED8] hover:underline">
                {t('Voir le blog →', 'شوف المدونة ←')}
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {homeData.blogs.slice(0, 4).map((rawPost) => {
                const post = getBlogPostData(rawPost, lang);
                return (
                  <Link
                    key={post.id}
                    to={`/blog/${post.slug}`}
                    className="bg-white rounded-xl border border-[#EAECEF] hover:border-[#1D4ED8]/40 hover:shadow-md p-5 flex flex-col justify-between transition-all"
                  >
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                        {post.categorie}
                      </span>
                      <h3 className="font-display font-bold text-base text-[#0F172A] mt-2 line-clamp-2">{post.titre}</h3>
                      <p className="text-xs text-[#64748B] mt-2 line-clamp-3 leading-relaxed">{post.resume}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs text-[#64748B]">
                      <span>{post.temps_lecture}</span>
                      <span className="font-bold text-[#1D4ED8]">{t('Lire la suite →', 'قرا المزيد ←')}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
