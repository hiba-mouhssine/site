import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Truck,
  Banknote,
  ShieldCheck,
  Headphones,
  Zap,
  Smartphone,
  Sparkles,
  Award,
  BookOpen,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

const HERO_SLIDES = [
  {
    badge: 'NOUVELLE COLLECTION HIGH-TECH',
    title: 'Téléphones, Chargeurs GaN & Accessoires Pro',
    subtitle: 'Plus de 770 références en stock : Samsung, Apple iOS, Ugreen, Konfulon, Jawda & Iboga livrés en 24h–72h au Maroc.',
    ctaText: 'Explorer la Boutique',
    ctaLink: '/boutique',
    accent: 'from-[#0B132B] via-[#1E3A8A] to-[#0891B2]',
  },
  {
    badge: 'ÉNERGIE & CHARGE ULTRA-RAPIDE',
    title: 'Power Banks 30 000 mAh & Câbles 240W',
    subtitle: 'Restez connecté toute la semaine avec nos batteries externes haute capacité et têtes de charge certifiées.',
    ctaText: 'Voir Charge & Énergie',
    ctaLink: '/boutique?univers=chargeurs-energie',
    accent: 'from-[#0F172A] via-[#1D4ED8] to-[#06B6D4]',
  },
  {
    badge: 'PACKS & OFFRES SPÉCIALES',
    title: 'Kits Gaming, Audio TWS & Smartwatches AMOLED',
    subtitle: 'Profitez de nos packs exclusifs avec paiement à la livraison et retour garanti sous 7 jours.',
    ctaText: 'Découvrir les Packs',
    ctaLink: '/packs-offres',
    accent: 'from-[#0B132B] via-[#312E81] to-[#0284C7]',
  },
];

export default function HomePage() {
  const { familles, marques, univers } = useStore();
  const [homeData, setHomeData] = useState(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [activeTab, setActiveTab] = useState('nouveautes');
  const [countdown, setCountdown] = useState({ h: 11, m: 42, s: 19 });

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

  useEffect(() => {
    const id = setInterval(() => {
      setCountdown((prev) => {
        if (prev.s > 0) return { ...prev, s: prev.s - 1 };
        if (prev.m > 0) return { ...prev, m: prev.m - 1, s: 59 };
        if (prev.h > 0) return { h: prev.h - 1, m: 59, s: 59 };
        return { h: 23, m: 59, s: 59 };
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const currentSlide = HERO_SLIDES[slideIdx];
  const topFamilles = familles.slice(0, 12);
  const tabProducts =
    activeTab === 'nouveautes'
      ? homeData?.nouveautes || []
      : activeTab === 'bestsellers'
      ? homeData?.bestsellers || []
      : homeData?.packs || [];

  return (
    <div className="space-y-12 pb-10">
      {/* 1. HERO GRID (Slider principal + 2 cartes latérales style iboga.ma) */}
      <section className="max-w-7xl mx-auto px-4 pt-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Slider Principal */}
          <div className="lg:col-span-8 relative rounded-3xl overflow-hidden shadow-lg min-h-[320px] sm:min-h-[380px] flex items-center">
            <div className={`absolute inset-0 bg-gradient-to-br ${currentSlide.accent} transition-all duration-700`} />
            <div className="absolute -right-24 -top-24 w-80 h-80 rounded-full bg-[#06B6D4]/20 blur-3xl pointer-events-none" />
            <div className="absolute -left-16 -bottom-24 w-72 h-72 rounded-full bg-[#3B82F6]/20 blur-3xl pointer-events-none" />

            <div className="relative z-10 p-7 sm:p-11 max-w-xl text-white">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#22D3EE] text-[11px] font-bold tracking-wider uppercase mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                {currentSlide.badge}
              </span>
              <h1 className="font-display font-extrabold text-2xl sm:text-4xl leading-tight">
                {currentSlide.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-200 mt-3 leading-relaxed">
                {currentSlide.subtitle}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to={currentSlide.ctaLink}
                  className="px-6 py-3 rounded-xl bg-[#06B6D4] hover:bg-[#0891B2] text-[#0B132B] font-extrabold text-sm inline-flex items-center gap-2 shadow-lg transition-colors"
                >
                  {currentSlide.ctaText}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/familles"
                  className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm transition-colors"
                >
                  Toutes les familles ({familles.length})
                </Link>
              </div>
            </div>

            {/* Contrôles Slider */}
            <button
              onClick={() => setSlideIdx((s) => (s - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center cursor-pointer"
              aria-label="Slide précédent"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setSlideIdx((s) => (s + 1) % HERO_SLIDES.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center cursor-pointer"
              aria-label="Slide suivant"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <div className="absolute bottom-4 left-7 flex gap-2">
              {HERO_SLIDES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setSlideIdx(i)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    i === slideIdx ? 'w-7 bg-[#22D3EE]' : 'w-2 bg-white/40'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* 2 Cartes Promo Latérales */}
          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <Link
              to="/boutique?univers=chargeurs-energie"
              className="relative rounded-3xl p-6 bg-white border border-[#E2E8F0] hover:border-[#1D4ED8] hover:shadow-lg transition-all flex flex-col justify-between overflow-hidden group"
            >
              <div className="relative z-10">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#ECFEFF] text-[#0284C7] text-[11px] font-bold mb-2">
                  CHARGE RAPIDE 20W - 240W
                </span>
                <h3 className="font-display font-extrabold text-lg text-[#0B132B] group-hover:text-[#1D4ED8] transition-colors">
                  Chargeurs &amp; Power Banks
                </h3>
                <p className="text-xs text-[#64748B] mt-1">Samsung, Apple, Ugreen, Konfulon</p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8]">
                Découvrir la gamme <ArrowRight className="w-3.5 h-3.5" />
              </div>
              <Zap className="w-20 h-20 text-[#1D4ED8]/10 absolute -right-2 -bottom-2 group-hover:scale-110 transition-transform" />
            </Link>

            <Link
              to="/services"
              className="relative rounded-3xl p-6 bg-[#0B132B] text-white hover:shadow-lg transition-all flex flex-col justify-between overflow-hidden group"
            >
              <div className="relative z-10">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#1D4ED8] text-[#22D3EE] text-[11px] font-bold mb-2">
                  ATELIER &amp; BATTERIES
                </span>
                <h3 className="font-display font-extrabold text-lg">
                  Réparation &amp; Batteries Neuves
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Plus de 60 références batteries Samsung, iPhone, Nokia &amp; service atelier
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#22D3EE]">
                Voir les services &amp; batteries <ArrowRight className="w-3.5 h-3.5" />
              </div>
              <Smartphone className="w-20 h-20 text-[#06B6D4]/15 absolute -right-2 -bottom-2 group-hover:scale-110 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. BANDEAU DE RÉASSURANCE (4 piliers e-commerce iboga.ma) */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { icon: Truck, title: 'Livraison 24h–72h', desc: 'Partout au Maroc (394 villes)' },
            { icon: Banknote, title: 'Paiement à la livraison', desc: 'Payez en espèces à réception' },
            { icon: ShieldCheck, title: 'Retours 7 jours & SAV', desc: 'Produits testés et garantis' },
            { icon: Headphones, title: 'Support WhatsApp 7j/7', desc: 'Conseillers réactifs à votre écoute' },
          ].map((item, i) => (
            <div key={i} className="bg-white rounded-2xl border border-[#E2E8F0] p-4 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
                <item.icon className="w-5 h-5" />
              </div>
              <div>
                <div className="font-display font-bold text-sm text-[#0B132B]">{item.title}</div>
                <div className="text-xs text-[#64748B]">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. NOS FAMILLES PHARES */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#0B132B]">
              Nos Familles de Produits
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B]">
              Parcourez nos {familles.length} familles spécialisées téléphonie, son et accessoires
            </p>
          </div>
          <Link to="/familles" className="text-sm font-bold text-[#1D4ED8] hover:underline inline-flex items-center gap-1">
            Toutes les familles <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {topFamilles.map((fam) => (
            <Link
              key={fam.id}
              to={`/famille/${fam.slug}`}
              className="bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#1D4ED8] hover:shadow-md p-4 flex flex-col justify-between transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#1D4ED8]">
                  {fam.nb_articles} articles
                </span>
              </div>
              <div className="font-display font-bold text-sm text-[#0F172A] group-hover:text-[#1D4ED8] line-clamp-2">
                {fam.libelle}
              </div>
              <div className="text-[11px] text-[#64748B] mt-2">
                Dès <strong className="text-[#0B132B]">{fam.prix_min} DH</strong>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. PACKS & OFFRES FLASH */}
      {homeData?.packs?.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-7">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FFF1F2] text-[#E11D48] flex items-center justify-center">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#0B132B]">
                    Packs &amp; Offres Promotionnelles
                  </h2>
                  <p className="text-xs text-[#64748B]">Remises immédiates sur nos kits complets et packs</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <span className="text-[#64748B] mr-1">Fin dans :</span>
                  {[countdown.h, countdown.m, countdown.s].map((val, i) => (
                    <span key={i} className="px-2.5 py-1.5 rounded-lg bg-[#0B132B] text-[#22D3EE] font-mono">
                      {String(val).padStart(2, '0')}
                    </span>
                  ))}
                </div>
                <Link to="/packs-offres" className="text-sm font-bold text-[#1D4ED8] hover:underline">
                  Tout voir →
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {homeData.packs.slice(0, 5).map((art) => (
                <ProductCard key={art.id} article={art} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. ONGLETS NOUVEAUTÉS / MEILLEURES VENTES / SÉLECTION */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-[#E2E8F0] w-fit">
            {[
              ['nouveautes', 'Nouveautés'],
              ['bestsellers', 'Meilleures Ventes'],
              ['packs', 'Promos & Packs'],
            ].map(([key, label]) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  activeTab === key
                    ? 'bg-[#1D4ED8] text-white shadow'
                    : 'text-[#475569] hover:text-[#0B132B]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <Link to="/boutique" className="text-sm font-bold text-[#1D4ED8] hover:underline">
            Voir tout le catalogue →
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {tabProducts.slice(0, 10).map((art) => (
            <ProductCard key={art.id} article={art} />
          ))}
        </div>
      </section>

      {/* 6. SECTIONS THÉMATIQUES PAR FAMILLES */}
      {homeData?.telephones?.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display font-extrabold text-xl text-[#0B132B]">Téléphones &amp; Batteries</h2>
              <p className="text-xs text-[#64748B]">Mobiles neufs et batteries de remplacement d’origine</p>
            </div>
            <Link to="/boutique?univers=telephones-batteries" className="text-sm font-bold text-[#1D4ED8] hover:underline">
              Voir la sélection →
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {homeData.telephones.slice(0, 4).map((art) => (
              <ProductCard key={art.id} article={art} />
            ))}
          </div>
        </section>
      )}

      {homeData?.chargeurs?.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display font-extrabold text-xl text-[#0B132B]">Chargeurs Rapides &amp; Power Banks</h2>
              <p className="text-xs text-[#64748B]">Adaptateurs secteur, chargeurs auto et batteries externes</p>
            </div>
            <Link to="/boutique?univers=chargeurs-energie" className="text-sm font-bold text-[#1D4ED8] hover:underline">
              Voir la sélection →
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {homeData.chargeurs.slice(0, 4).map((art) => (
              <ProductCard key={art.id} article={art} />
            ))}
          </div>
        </section>
      )}

      {homeData?.audioSmartwatch?.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display font-extrabold text-xl text-[#0B132B]">Audio Sans Fil &amp; Smartwatches</h2>
              <p className="text-xs text-[#64748B]">Écouteurs Bluetooth, casques, baffles et montres connectées</p>
            </div>
            <Link to="/boutique?univers=audio-kits-son" className="text-sm font-bold text-[#1D4ED8] hover:underline">
              Voir la sélection →
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {homeData.audioSmartwatch.slice(0, 4).map((art) => (
              <ProductCard key={art.id} article={art} />
            ))}
          </div>
        </section>
      )}

      {/* 7. NOS MARQUES PARTENAIRES */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <Award className="w-5 h-5 text-[#1D4ED8]" />
              <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#0B132B]">Nos Marques Distribuées</h2>
            </div>
            <Link to="/nos-marques" className="text-xs sm:text-sm font-bold text-[#1D4ED8] hover:underline">
              Toutes les marques ({marques.length}) →
            </Link>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-2.5">
            {marques.slice(0, 16).map((m) => (
              <Link
                key={m.id}
                to={`/boutique?marque=${encodeURIComponent(m.slug)}`}
                className="px-3 py-3 rounded-xl bg-[#F4F7FB] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#1D4ED8] text-center transition-colors"
              >
                <div className="font-display font-bold text-xs text-[#0B132B] truncate">{m.nom}</div>
                <div className="text-[10px] text-[#64748B] mt-0.5">{m.nb_articles} articles</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. DERNIERS GUIDES DU BLOG */}
      {homeData?.blogs?.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#1D4ED8]" />
              <h2 className="font-display font-extrabold text-xl text-[#0B132B]">Guides &amp; Conseils High-Tech</h2>
            </div>
            <Link to="/blog" className="text-sm font-bold text-[#1D4ED8] hover:underline">
              Tous les articles →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {homeData.blogs.map((post) => (
              <Link
                key={post.id}
                to={`/blog/${post.slug}`}
                className="bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#1D4ED8] hover:shadow-md p-5 flex flex-col justify-between transition-all"
              >
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-[11px] font-bold mb-3">
                    {post.categorie}
                  </span>
                  <h3 className="font-display font-bold text-base text-[#0B132B] line-clamp-2">{post.titre}</h3>
                  <p className="text-xs text-[#475569] mt-2 line-clamp-3 leading-relaxed">{post.resume}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs text-[#64748B]">
                  <span>{post.temps_lecture} de lecture</span>
                  <span className="font-bold text-[#1D4ED8]">Lire l’article →</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

