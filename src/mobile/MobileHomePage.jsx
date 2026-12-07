import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Truck, Banknote, ShieldCheck, Headphones } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getBlogPostData, getCatLabel } from '../i18n/darija';
import MobileProductCard from './MobileProductCard';

const MOBILE_SLIDES = [
  {
    kickerFr: 'CHARGE RAPIDE GaN 67W',
    kickerAry: 'شحن سريع 67W GaN',
    titleFr: 'Chargeurs & Accessoires Certifiés',
    titleAry: 'شارجورات وأكسسوارات أصلية',
    subFr: 'Livraison 24h–72h • Garantie incluse',
    subAry: 'توصيل فـ 24–72 ساعة • الخلاص عند الاستلام',
    ctaFr: 'Voir les chargeurs',
    ctaAry: 'شوف الشارجورات',
    to: '/boutique?univers=chargeurs-energie',
    image: '/images-articles/adaptateur_chargeur_rapide_67w.png',
  },
  {
    kickerFr: 'AUTONOMIE 30 000 mAh',
    kickerAry: 'باور بانك 30000mAh',
    titleFr: 'Batteries Externes 22.5W–65W',
    titleAry: 'باور بانك قوي بشاشة LED',
    subFr: 'Ne tombez jamais en panne de batterie',
    subAry: 'شحن سريع فالسفر وفالخدمة',
    ctaFr: 'Voir les Power Banks',
    ctaAry: 'شوف الباور بانك',
    to: '/categorie/power-banks-batteries-externes-69',
    image: '/images-articles/batterie_externe_30000mah.png',
  },
  {
    kickerFr: 'AUDIO & CONNECTÉS',
    kickerAry: 'صوتيات ومكانات ذكية',
    titleFr: 'Smartwatches AMOLED & Casques',
    titleAry: 'مكانات ذكية وكاسكات بلوتوث',
    subFr: 'Les meilleurs prix au Maroc',
    subAry: 'بأحسن تمن فالمغرب مع الضمان',
    ctaFr: 'Découvrir l’audio',
    ctaAry: 'كتاشف الصوتيات',
    to: '/boutique?univers=audio-kits-son',
    image: '/images-articles/montre_connectee_amoled.png',
  },
];

const CURATED_CAT_IDS = [65, 69, 58, 98, 62, 81, 91, 75, 82, 83, 87, 89, 102];

export default function MobileHomePage() {
  const { familles, marques, lang, t } = useStore();
  const [homeData, setHomeData] = useState(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [activeFilter, setActiveFilter] = useState('nouveautes');
  const [visibleCount, setVisibleCount] = useState(6);

  useEffect(() => {
    fetch('/api/home')
      .then((r) => r.json())
      .then((d) => setHomeData(d))
      .catch(console.error);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setSlideIdx((s) => (s + 1) % MOBILE_SLIDES.length), 5500);
    return () => clearInterval(id);
  }, []);

  const topCategories = useMemo(() => {
    const byId = new Map(familles.map((f) => [f.id, f]));
    const picked = [];
    for (const id of CURATED_CAT_IDS) {
      const cat = byId.get(id);
      if (cat) picked.push(cat);
    }
    for (const c of familles) {
      if (picked.length >= 12) break;
      if (!picked.some((p) => p.id === c.id)) picked.push(c);
    }
    return picked.slice(0, 12);
  }, [familles]);

  const currentList = useMemo(() => {
    if (!homeData) return [];
    if (activeFilter === 'nouveautes') return homeData.nouveautes || [];
    if (activeFilter === 'bestsellers') return homeData.bestsellers || [];
    if (activeFilter === 'chargeurs') return homeData.chargeurs || [];
    if (activeFilter === 'cables') return homeData.cables || [];
    return homeData.audioSmartwatch || [];
  }, [homeData, activeFilter]);

  const slide = MOBILE_SLIDES[slideIdx];

  return (
    <div className="w-full max-w-full min-w-0 overflow-x-hidden space-y-5 pb-4">
      {/* 1. Carrousel Campagne Mobile */}
      <section className="w-full min-w-0 px-3 pt-3">
        <div className="rounded-2xl overflow-hidden border border-[#DBEAFE] bg-white shadow-xs relative">
          <div className="w-full aspect-[16/9] bg-[#ECEFF3] overflow-hidden relative">
            <img
              src={slide.image}
              alt={t(slide.titleFr, slide.titleAry)}
              className="w-full h-full object-cover object-center block"
            />
            <button
              type="button"
              onClick={() => setSlideIdx((s) => (s - 1 + MOBILE_SLIDES.length) % MOBILE_SLIDES.length)}
              aria-label={t('Précédent', 'السابق')}
              className="absolute start-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 shadow flex items-center justify-center text-[#0F172A] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 rtl-flip" />
            </button>
            <button
              type="button"
              onClick={() => setSlideIdx((s) => (s + 1) % MOBILE_SLIDES.length)}
              aria-label={t('Suivant', 'التالي')}
              className="absolute end-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 shadow flex items-center justify-center text-[#0F172A] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 rtl-flip" />
            </button>
          </div>

          <div className="p-4 bg-gradient-to-r from-[#0B132B] to-[#1D4ED8] text-white">
            <span className="inline-block px-2 py-0.5 rounded bg-white/15 text-[#38BDF8] text-[9.5px] font-extrabold uppercase tracking-wider">
              {t(slide.kickerFr, slide.kickerAry)}
            </span>
            <h1 className="font-display font-extrabold text-base leading-snug mt-1">
              {t(slide.titleFr, slide.titleAry)}
            </h1>
            <p className="text-[11px] text-slate-200 mt-0.5">{t(slide.subFr, slide.subAry)}</p>

            <div className="mt-3 flex items-center justify-between gap-2">
              <Link
                to={slide.to}
                className="px-3.5 py-2 rounded-lg bg-white text-[#0B132B] text-xs font-extrabold inline-flex items-center gap-1"
              >
                {t(slide.ctaFr, slide.ctaAry)} <ArrowRight className="w-3.5 h-3.5 rtl-flip" />
              </Link>
              <div className="flex gap-1.5">
                {MOBILE_SLIDES.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSlideIdx(i)}
                    aria-label={`Slide ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      i === slideIdx ? 'w-5 bg-[#38BDF8]' : 'w-1.5 bg-white/40'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Rail horizontal des 12 catégories phares */}
      <section className="w-full min-w-0">
        <div className="px-3 flex items-center justify-between mb-2.5">
          <h2 className="font-display font-extrabold text-sm text-[#0F172A]">
            {t('Parcourir par catégorie', 'تصفح حسب الصنف')}
          </h2>
          <Link to="/categories" className="text-xs font-extrabold text-[#1D4ED8]">
            {t('Tout voir →', 'شوف الكل ←')}
          </Link>
        </div>

        <div className="flex gap-2.5 overflow-x-auto no-scrollbar px-3 pb-1">
          {topCategories.map((cat) => {
            const imgSrc = cat.image_url || '/images-articles/adaptateur_chargeur_rapide_67w.png';
            const isWhiteV2 = imgSrc.includes('images-articles-v2');
            return (
              <Link
                key={cat.id}
                to={`/categorie/${cat.slug}`}
                className="w-[74px] shrink-0 flex flex-col items-center gap-1.5"
              >
                <div className={`w-[68px] h-[68px] rounded-2xl border border-[#EAECEF] shadow-2xs overflow-hidden ${isWhiteV2 ? 'bg-white' : 'bg-[#ECEFF3]'}`}>
                  <img
                    src={imgSrc}
                    alt={getCatLabel(cat, cat.libelle, lang)}
                    className={`w-full h-full object-center block ${isWhiteV2 ? 'object-contain p-1' : 'object-cover'}`}
                    loading="lazy"
                  />
                </div>
                <span className="text-[10.5px] font-bold text-[#0F172A] text-center leading-tight line-clamp-2">
                  {getCatLabel(cat, cat.libelle, lang)}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Section WoodMart "Les Meilleures Offres" */}
      {homeData?.packs?.length > 0 && (
        <section className="w-full min-w-0 px-3">
          <div className="flex items-end justify-between border-b border-[#EAECEF] pb-2 mb-3">
            <h2 className="font-display font-extrabold text-base text-[#0F172A] border-b-2 border-[#1D4ED8] pb-2 -mb-[9px]">
              {t('Les Meilleures Offres', 'أفضل العروض')}
            </h2>
            <Link to="/packs-offres" className="text-xs font-extrabold text-[#1D4ED8]">
              {t('Voir tout →', 'شوف الكل ←')}
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {homeData.packs.slice(0, 6).map((p) => (
              <MobileProductCard key={p.id} article={p} />
            ))}
          </div>
        </section>
      )}

      {/* 4. Bannière Promo + Grille 2x2 Engagements */}
      <section className="w-full min-w-0 px-3 space-y-2.5">
        <Link
          to="/categorie/cables-usb-c-ios-v8-fast-58"
          className="rounded-2xl bp-gradient-tech p-4 text-white flex items-center justify-between gap-3 shadow-xs"
        >
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#22D3EE]">
              {t('Qualité Certifiée', 'جودة مضمونة')}
            </div>
            <div className="font-display font-extrabold text-sm leading-snug mt-0.5">
              {t('Charge Rapide GaN & Câbles 240W', 'شارج سريع GaN وكابليات 240W')}
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-lg bg-white text-[#0B132B] text-xs font-extrabold shrink-0">
            {t('Découvrir', 'شوف')}
          </span>
        </Link>

        <div className="grid grid-cols-2 gap-2">
          {[
            [Truck, t('Livraison 24h–72h', 'التوصيل فـ 24–72 ساعة'), t('Partout au Maroc', 'لجميع المدن')],
            [Banknote, t('Paiement livraison', 'الخلاص عند الاستلام'), t('Cash à réception', 'حتى يوصلك الكولي')],
            [ShieldCheck, t('Retours 7 jours', 'الاسترجاع فـ 7 أيام'), t('Produits garantis', 'سلعة مضمونة')],
            [Headphones, t('Support WhatsApp', 'دعم واتساب 7/7'), t('Assistance 7j/7', 'تجاوب سريع')],
          ].map(([Icon, title, sub], idx) => (
            <div key={idx} className="bg-white rounded-xl border border-[#EAECEF] p-2.5 flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-extrabold text-[#0F172A] truncate">{title}</div>
                <div className="text-[9.5px] text-[#64748B] truncate">{sub}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Section "Les Derniers Produits" avec puces filtres */}
      <section className="w-full min-w-0 px-3">
        <div className="flex items-end justify-between border-b border-[#EAECEF] pb-2 mb-3">
          <h2 className="font-display font-extrabold text-base text-[#0F172A] border-b-2 border-[#1D4ED8] pb-2 -mb-[9px]">
            {t('Les Derniers Produits', 'أحدث المنتجات')}
          </h2>
          <Link to="/boutique" className="text-xs font-extrabold text-[#1D4ED8]">
            {t('Boutique →', 'المتجر ←')}
          </Link>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2.5">
          {[
            ['nouveautes', t('Nouveautés', 'الجديد')],
            ['bestsellers', t('Meilleures ventes', 'الأكثر مبيعا')],
            ['chargeurs', t('Chargeurs', 'الشارجورات')],
            ['cables', t('Câbles', 'الكابليات')],
            ['audioSmartwatch', t('Audio & Montres', 'الصوتيات')],
          ].map(([key, lbl]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setActiveFilter(key);
                setVisibleCount(6);
              }}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                activeFilter === key
                  ? 'bg-[#1D4ED8] text-white'
                  : 'bg-white border border-[#E2E8F0] text-[#334155]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {currentList.slice(0, visibleCount).map((p) => (
            <MobileProductCard key={p.id} article={p} />
          ))}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          {visibleCount < currentList.length && (
            <button
              type="button"
              onClick={() => setVisibleCount(10)}
              className="py-2.5 rounded-xl bg-white border border-[#CBD5E1] text-xs font-extrabold text-[#0F172A] cursor-pointer"
            >
              {t('Afficher plus', 'زيد شوف')}
            </button>
          )}
          <Link
            to="/boutique"
            className={`py-2.5 rounded-xl bg-[#0B132B] text-white text-xs font-extrabold text-center ${
              visibleCount >= currentList.length ? 'col-span-2' : ''
            }`}
          >
            {t('Voir toute la boutique →', 'شوف المتجر كامل ←')}
          </Link>
        </div>
      </section>

      {/* 6. Marques & Guides du Blog */}
      {marques.length > 0 && (
        <section className="w-full min-w-0">
          <div className="px-3 flex items-center justify-between mb-2">
            <h2 className="font-display font-extrabold text-sm text-[#0F172A]">
              {t('Nos Marques', 'الماركات ديالنا')}
            </h2>
            <Link to="/nos-marques" className="text-xs font-bold text-[#1D4ED8]">
              {t('Tout voir →', 'شوف الكل ←')}
            </Link>
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar px-3">
            {marques.slice(0, 12).map((m) => (
              <Link
                key={m.id}
                to={`/boutique?marque=${encodeURIComponent(m.slug)}`}
                className="px-3.5 py-2 rounded-xl bg-white border border-[#EAECEF] shrink-0 text-center"
              >
                <div className="text-xs font-extrabold text-[#0F172A] whitespace-nowrap">{m.nom}</div>
                <div className="text-[10px] text-[#64748B]">{m.nb_articles} {t('produits', 'منتوج')}</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {homeData?.blogs?.length > 0 && (
        <section className="w-full min-w-0 px-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display font-extrabold text-sm text-[#0F172A]">
              {t('Guides & Conseils', 'نصائح الشراء')}
            </h2>
            <Link to="/blog" className="text-xs font-bold text-[#1D4ED8]">
              {t('Blog →', 'المدونة ←')}
            </Link>
          </div>
          <div className="space-y-2">
            {homeData.blogs.slice(0, 2).map((raw) => {
              const post = getBlogPostData(raw, lang);
              return (
                <Link
                  key={post.id}
                  to={`/blog/${post.slug}`}
                  className="block bg-white rounded-xl border border-[#EAECEF] p-3.5"
                >
                  <span className="text-[10px] font-extrabold uppercase text-[#1D4ED8]">{post.categorie}</span>
                  <h3 className="font-display font-bold text-xs text-[#0F172A] mt-0.5 line-clamp-2">{post.titre}</h3>
                  <p className="text-[11px] text-[#64748B] mt-1 line-clamp-2">{post.resume}</p>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
