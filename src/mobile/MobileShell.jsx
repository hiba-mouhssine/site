import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Heart,
  Menu,
  X,
  Home,
  LayoutGrid,
  Store,
  User,
  ChevronRight,
  ChevronDown,
  Headphones,
  MessageCircle,
  MapPin,
  PhoneCall,
  Instagram,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getCatLabel, getUnivTitle } from '../i18n/darija';
import BrandLogo from '../components/BrandLogo';
import { FloatingWhatsApp } from '../components/FloatingWhatsApp';

export default function MobileShell({ children }) {
  const {
    familles,
    univers,
    cartSummary,
    wishlist,
    setIsCartOpen,
    parametres,
    lang,
    setLang,
    t,
    formatPrice,
    technicien,
    techToken,
    techAuthHeaders,
  } = useStore();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState('categories');
  const [expandedUniv, setExpandedUniv] = useState('telephones-batteries');
  const [openFooterSec, setOpenFooterSec] = useState('aide');

  const [q, setQ] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggest, setShowSuggest] = useState(false);

  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
    setShowSuggest(false);
  }, [pathname]);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      fetch(`/api/articles/autocomplete?q=${encodeURIComponent(term)}`, { headers: techAuthHeaders() })
        .then((r) => (r.ok ? r.json() : { items: [] }))
        .then((d) => {
          setSuggestions((d.items || []).slice(0, 6));
          setShowSuggest(true);
        })
        .catch(() => {});
    }, 220);
    return () => clearTimeout(timer);
  }, [q, techToken]);

  const handleSearch = (e) => {
    e.preventDefault();
    setShowSuggest(false);
    navigate(q.trim() ? `/boutique?q=${encodeURIComponent(q.trim())}` : '/boutique');
  };

  const isProductRoute = pathname.startsWith('/produit') || pathname.startsWith('/article');
  const phoneClean = (parametres.telephone || '+212663277887').replace(/\s+/g, '');
  const waNum = (parametres.whatsapp || '212702911187').replace(/\D/g, '');
  const igUrl = parametres.instagram || 'https://www.instagram.com/badrphonne';
  const igHandle = parametres.instagram_handle || '@badrphonne';

  const dockCls = (active) =>
    `flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold rounded-full transition-colors ${
      active ? 'bg-white text-[#0B132B]' : 'text-white/85 hover:text-white'
    }`;

  return (
    <div className="w-full max-w-full min-h-screen bg-[#F7F8FA] sm:bg-[#E2E8F0] block sm:flex sm:justify-center overflow-x-hidden">
      <div className="w-full max-w-full sm:max-w-[430px] min-w-0 min-h-screen bg-[#F7F8FA] sm:shadow-2xl flex flex-col relative pb-24 overflow-x-hidden">
        {/* 1. Bannière Top SAV (façon iboga .ib-service) */}
        <div className="bg-[#0B132B] text-white px-3 py-2 border-b-2 border-[#06B6D4] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-7 h-7 rounded-full bg-[#1D4ED8] text-[#38BDF8] flex items-center justify-center shrink-0">
              <Headphones className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0">
              <div className="text-[9.5px] font-bold text-slate-300 leading-snug truncate">
                {t('MEILLEUR SAV AU MAROC', 'أفضل خدمة ما بعد البيع بالمغرب')}
              </div>
              <div className="text-[11.5px] font-extrabold text-white leading-tight mt-0.5 truncate">
                {t('Achetez serein. ', 'شري مرتاح. ')}
                <span className="text-[#38BDF8]">{t('Cash à la livraison.', 'حنا معاك حتى من بعد.')}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLang(lang === 'fr' ? 'ary' : 'fr')}
            className="px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white font-extrabold text-[10.5px] shrink-0 cursor-pointer"
          >
            {lang === 'fr' ? '🇲🇦 الدارجة' : 'FR'}
          </button>
        </div>

        {/* 2. En-tête WoodMart Mobile Sticky 2 rangées */}
        <header className="sticky top-0 z-40 shadow-xs">
          {/* Rangée A: Menu / Logo centré / Favoris + Panier */}
          <div className="bg-white border-b border-[#EAECEF] h-13 px-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
            <div className="justify-self-start">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[#0F172A] hover:bg-[#F7F8FA] cursor-pointer"
                aria-label={t('Ouvrir le menu', 'حل القائمة')}
              >
                <Menu className="w-5 h-5" />
                <span className="text-[11px] font-bold">{t('Menu', 'القائمة')}</span>
              </button>
            </div>

            <Link to="/" className="justify-self-center">
              <BrandLogo compact />
            </Link>

            <div className="justify-self-end flex items-center gap-1.5">
              <Link
                to="/favoris"
                className="relative p-1.5 rounded-full text-[#334155] hover:bg-[#F7F8FA]"
                aria-label={t('Favoris', 'المفضلة')}
              >
                <Heart className="w-4.5 h-4.5" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-0.5 -end-0.5 w-4 h-4 rounded-full bg-[#E11D48] text-white text-[9px] font-bold flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] text-[#1D4ED8] text-[11px] font-extrabold cursor-pointer"
                aria-label={t('Panier', 'السلة')}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{cartSummary.count}</span>
              </button>
            </div>
          </div>

          {/* Rangée B: Barre de recherche colorée avec autocomplétion AJAX */}
          <div className="bg-[#1D4ED8] px-3 py-2 relative">
            <form
              onSubmit={handleSearch}
              className="bg-white rounded-full h-10 flex items-center ps-3.5 pe-1 shadow-xs"
            >
              <input
                type="text"
                value={q}
                onFocus={() => {
                  if (suggestions.length > 0) setShowSuggest(true);
                }}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t('Rechercher un produit, chargeur, câble...', 'قلب على منتوج، شارجور، كابلي...')}
                className="flex-1 bg-transparent text-xs text-[#0F172A] focus:outline-none min-w-0"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => {
                    setQ('');
                    setSuggestions([]);
                    setShowSuggest(false);
                  }}
                  className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label="Effacer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="w-7.5 h-7.5 rounded-full bg-[#0B132B] text-white flex items-center justify-center shrink-0 cursor-pointer"
                aria-label={t('Rechercher', 'قلب')}
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </form>

            {showSuggest && suggestions.length > 0 && (
              <div className="absolute inset-x-3 top-full mt-1 bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] z-50 overflow-hidden max-h-80 overflow-y-auto">
                {suggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setShowSuggest(false);
                      navigate(`/produit/${item.slug}`);
                    }}
                    className="w-full px-3 py-2.5 flex items-center gap-2.5 border-b border-[#F1F5F9] hover:bg-[#F8FAFC] text-start cursor-pointer"
                  >
                    <img
                      src={item.image_url || '/images-articles/adaptateur_chargeur_rapide_67w.webp'}
                      alt={item.libelle}
                      width={40}
                      height={40}
                      loading="lazy"
                      decoding="async"
                      className="w-10 h-10 rounded-lg object-cover bg-[#ECEFF3] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-[#0F172A] truncate">{item.libelle}</div>
                      <div className="text-[10px] text-[#64748B] truncate">
                        {getCatLabel(item.famille_id, item.famille_libelle, lang)}
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-[#1D4ED8] shrink-0">
                      {formatPrice(item.prix_vente)}
                    </span>
                  </button>
                ))}
                <Link
                  to={`/boutique?q=${encodeURIComponent(q.trim())}`}
                  onClick={() => setShowSuggest(false)}
                  className="block py-2.5 px-3 text-center text-xs font-extrabold text-[#1D4ED8] bg-[#EFF6FF]"
                >
                  {t('Voir tous les résultats →', 'شوف جميع النتائج ←')}
                </Link>
              </div>
            )}
          </div>
        </header>

        {/* Contenu Principal */}
        <main className="flex-1 w-full max-w-full min-w-0 overflow-x-hidden">{children}</main>

        {/* 4. Pied de page mobile structuré (façon iboga.ma) */}
        <footer className="bg-[#0B132B] text-slate-300 mt-6 pt-6 pb-8 px-4 space-y-5">
          <div className="space-y-2">
            <BrandLogo dark />
            <p className="text-xs text-slate-400 leading-relaxed">
              {t(
                "BADRPHONE (L'm3aLm) — Hay El Mohamadi, Agadir. Smartphones, accessoires & atelier de réparation (Lun – Dim : 10h00 – 23h00).",
                'متجر BADRPHONE (المعلم) — الحي المحمدي، أكادير. هواتف، أكسسوارات وإصلاح الهواتف (الإثنين – الأحد : 10:00 – 23:00).'
              )}
            </p>
          </div>

          {/* Boutique officielle & Réseaux sociaux */}
          <div className="space-y-2.5">
            <Link to="/notre-location" className="block rounded-xl bg-white/5 border border-white/10 hover:border-[#22D3EE]/50 p-3 transition-colors">
              <div className="text-xs font-extrabold text-white flex items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#22D3EE] shrink-0" />
                  <span>{t('Boutique BADRPHONE Agadir', 'متجر BADRPHONE أكادير')}</span>
                </span>
                <span className="text-[10px] font-bold text-[#22D3EE]">
                  {t('Carte & Vidéo →', 'الخريطة والفيديو ←')}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mt-1">
                {parametres.adresse_agadir || 'Hay El Mohamadi, Agadir, Maroc'}
              </p>
              <p className="text-[10px] text-[#38BDF8] font-semibold mt-0.5">
                {t('Du lundi au dimanche : 10h00 – 23h00', 'من الإثنين للأحد : من 10:00 صباحاً حتى 23:00 ليلاً')}
              </p>
            </Link>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={`https://wa.me/${waNum}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl bg-[#25D366]/15 border border-[#25D366]/40 p-2.5 flex items-center gap-2 text-white"
              >
                <MessageCircle className="w-4 h-4 text-[#4ADE80] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-[#4ADE80]">WhatsApp</div>
                  <div className="text-[11px] font-extrabold truncate" dir="ltr">06 63 27 78 87</div>
                </div>
              </a>
              <a
                href={igUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl bg-gradient-to-r from-[#833AB4]/40 via-[#E1306C]/40 to-[#F77737]/40 border border-[#F472B6]/40 p-2.5 flex items-center gap-2 text-white"
              >
                <Instagram className="w-4 h-4 text-[#F9A8D4] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-[#F9A8D4]">Instagram</div>
                  <div className="text-[11px] font-extrabold truncate" dir="ltr">{igHandle}</div>
                </div>
              </a>
            </div>
          </div>

          {/* 3 Accordéons Footer */}
          <div className="divide-y divide-white/10 border-y border-white/10">
            {[
              {
                key: 'cats',
                title: t('Catégories', 'الأصناف'),
                links: [
                  ...familles.slice(0, 6).map((c) => [`/categorie/${c.slug}`, getCatLabel(c, c.libelle, lang)]),
                  ['/categories', t(`Toutes les catégories (${familles.length})`, `جميع الأصناف (${familles.length})`)],
                ],
              },
              {
                key: 'aide',
                title: t('Aide & Informations', 'مساعدة ومعلومات'),
                links: [
                  ['/suivi-commande', t('Suivi de commande', 'تبع الطلبية')],
                  ['/livraison-retours', t('Livraison & Retours', 'التوصيل والاسترجاع')],
                  ['/services', t('Services & Atelier SAV', 'الخدمات والإصلاح')],
                  ['/conditions-generales', t('Conditions Générales', 'الشروط العامة')],
                ],
              },
              {
                key: 'shop',
                title: t('La Boutique & Contact', 'المتجر والتواصل'),
                links: [
                  ['/boutique', t('Boutique', 'المتجر')],
                  ['/packs-offres', t('Packs & Offres', 'الباقات والعروض')],
                  ['/nos-marques', t('Nos marques', 'الماركات ديالنا')],
                  ...(parametres.activer_b2b === '1' ? [['/b2b', t('B2B & Coopération', 'البيع بالجملة B2B')]] : []),
                  ['/notre-location', t('Notre Location', 'الموقع ديالنا')],
                  ['/contact', t('Contact & SAV', 'تواصل معانا')],
                ],
              },
            ].map((sec) => {
              const isOpen = openFooterSec === sec.key;
              return (
                <div key={sec.key}>
                  <button
                    type="button"
                    onClick={() => setOpenFooterSec(isOpen ? '' : sec.key)}
                    className="w-full py-3 flex items-center justify-between text-xs font-extrabold text-white cursor-pointer"
                  >
                    <span>{sec.title}</span>
                    <ChevronDown className={`w-4 h-4 text-[#22D3EE] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="pb-3 grid grid-cols-2 gap-x-3 gap-y-2 text-[11px] text-slate-300">
                      {sec.links.map(([to, lbl]) => (
                        <Link key={to} to={to} className="hover:text-white truncate">
                          {lbl}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <a href={`tel:${phoneClean}`} className="inline-flex items-center gap-1.5 font-bold text-white" dir="ltr">
              <PhoneCall className="w-3.5 h-3.5 text-[#10B981]" />
              {parametres.telephone || '+212 6 63 27 78 87'}
            </a>
            <span>© {new Date().getFullYear()} BADRPHONE</span>
          </div>
        </footer>

        {/* WhatsApp flottant masqué sur la fiche produit (déjà intégré dans le formulaire) */}
        {!isProductRoute && <FloatingWhatsApp mobileMode />}

        {/* 5. Dock flottant en verre sombre façon iboga.ma */}
        <nav
          aria-label={t('Navigation mobile', 'شريط التنقل')}
          className="fixed bottom-2.5 inset-x-2.5 mx-auto max-w-[396px] z-40 h-[54px] rounded-full bg-[#0B132B]/92 backdrop-blur-md border border-white/15 shadow-[0_8px_24px_rgba(11,19,43,0.35)] grid grid-cols-5 gap-0.5 p-1"
        >
          <Link to="/" className={dockCls(pathname === '/')}>
            <Home className="w-4.5 h-4.5" />
            <span>{t('Accueil', 'الرئيسية')}</span>
          </Link>
          <Link to="/categories" className={dockCls(pathname.startsWith('/categor') || pathname.startsWith('/famille'))}>
            <LayoutGrid className="w-4.5 h-4.5" />
            <span>{t('Catégories', 'الأصناف')}</span>
          </Link>
          <Link to="/boutique" className={dockCls(pathname.startsWith('/boutique') || pathname.startsWith('/packs'))}>
            <Store className="w-4.5 h-4.5" />
            <span>{t('Boutique', 'المتجر')}</span>
          </Link>
          <button type="button" onClick={() => setIsCartOpen(true)} className={`${dockCls(false)} relative cursor-pointer`}>
            <div className="relative">
              <ShoppingBag className="w-4.5 h-4.5" />
              {cartSummary.count > 0 && (
                <span className="absolute -top-1.5 -end-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#06B6D4] text-[#0B132B] text-[9px] font-extrabold flex items-center justify-center">
                  {cartSummary.count}
                </span>
              )}
            </div>
            <span>{t('Panier', 'السلة')}</span>
          </button>
          <Link to="/mon-compte" className={dockCls(pathname === '/mon-compte')}>
            <User className="w-4.5 h-4.5" />
            <span>{t('Compte', 'حسابي')}</span>
          </Link>
        </nav>

        {/* 3. Tiroir latéral WoodMart Dual-Tab (Catégories par univers / Menu) */}
        {drawerOpen && (
          <div className="fixed inset-0 z-[80] flex justify-center overflow-hidden">
            <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={() => setDrawerOpen(false)} />
            <div className="relative w-full sm:max-w-[430px] flex justify-start z-10 pointer-events-none">
              <div className="w-[84%] max-w-[320px] bg-white h-full flex flex-col pointer-events-auto shadow-2xl">
                <div className="px-4 py-3 border-b border-[#EAECEF] flex items-center justify-between">
                  <BrandLogo compact />
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="p-1.5 rounded-lg text-[#475569] hover:bg-[#F7F8FA] cursor-pointer"
                    aria-label={t('Fermer', 'سد')}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Onglets CATÉGORIES / MENU */}
                <div className="grid grid-cols-2 border-b border-[#EAECEF] bg-[#F8FAFC]">
                  <button
                    type="button"
                    onClick={() => setDrawerTab('categories')}
                    className={`py-3 text-xs font-extrabold tracking-wide border-b-2 transition-colors cursor-pointer ${
                      drawerTab === 'categories'
                        ? 'border-[#1D4ED8] text-[#1D4ED8] bg-white'
                        : 'border-transparent text-[#64748B]'
                    }`}
                  >
                    {t('CATÉGORIES', 'الأصناف')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerTab('menu')}
                    className={`py-3 text-xs font-extrabold tracking-wide border-b-2 transition-colors cursor-pointer ${
                      drawerTab === 'menu'
                        ? 'border-[#1D4ED8] text-[#1D4ED8] bg-white'
                        : 'border-transparent text-[#64748B]'
                    }`}
                  >
                    {t('MENU', 'القائمة')}
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto custom-scroll p-3 space-y-2">
                  {drawerTab === 'categories' ? (
                    <>
                      <Link
                        to="/categories"
                        onClick={() => setDrawerOpen(false)}
                        className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] text-xs font-extrabold"
                      >
                        <span>{t(`Toutes les catégories (${familles.length})`, `جميع الأصناف (${familles.length})`)}</span>
                        <ChevronRight className="w-4 h-4 rtl-flip" />
                      </Link>

                      <div className="divide-y divide-[#F1F5F9]">
                        {Object.entries(univers).map(([uKey]) => {
                          const cats = familles.filter((f) => f.groupe_univers === uKey);
                          const isExpanded = expandedUniv === uKey;
                          return (
                            <div key={uKey} className="py-1">
                              <button
                                type="button"
                                onClick={() => setExpandedUniv(isExpanded ? '' : uKey)}
                                className="w-full px-2 py-2.5 flex items-center justify-between text-start cursor-pointer"
                              >
                                <span className="text-xs font-extrabold text-[#0F172A]">
                                  {getUnivTitle(uKey, univers, lang)}
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#64748B]">
                                  <span>{cats.length}</span>
                                  <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180 text-[#1D4ED8]' : ''}`} />
                                </span>
                              </button>
                              {isExpanded && (
                                <div className="pb-2 ps-2 space-y-1">
                                  {cats.map((c) => (
                                    <Link
                                      key={c.id}
                                      to={`/categorie/${c.slug}`}
                                      onClick={() => setDrawerOpen(false)}
                                      className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-[#F7F8FA]"
                                    >
                                      <img
                                        src={c.image_url || '/images-articles/adaptateur_chargeur_rapide_67w.webp'}
                                        alt={getCatLabel(c, c.libelle, lang)}
                                        width={28}
                                        height={28}
                                        loading="lazy"
                                        decoding="async"
                                        className="w-7 h-7 rounded-md object-cover bg-[#ECEFF3] shrink-0"
                                      />
                                      <span className="flex-1 text-xs font-semibold text-[#334155] truncate">
                                        {getCatLabel(c, c.libelle, lang)}
                                      </span>
                                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#F1F5F9] text-[#64748B] font-bold">
                                        {c.nb_articles}
                                      </span>
                                    </Link>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex flex-col gap-0.5 text-xs font-bold text-[#0F172A]">
                        {[
                          ['/', t('Accueil', 'الرئيسية')],
                          ['/boutique', t('Boutique', 'المتجر')],
                          ['/packs-offres', t('Packs & Offres', 'الباقات والعروض')],
                          ['/categories', t(`Catégories (${familles.length})`, `الأصناف (${familles.length})`)],
                          ['/nos-marques', t('Nos marques', 'الماركات ديالنا')],
                          ['/services', t('Services BADRPHONE', 'خدمات BADRPHONE')],
                          ...(parametres.activer_b2b === '1' ? [['/b2b', t('B2B & Coopération', 'البيع بالجملة B2B')]] : []),
                          ['/notre-location', t('Notre Location', 'الموقع ديالنا')],
                          ['/suivi-commande', t('Suivi de commande', 'تبع الطلبية')],
                          ['/favoris', t('Mes favoris', 'المفضلة ديالي')],
                          ['/mon-compte', t('Mon compte', 'حسابي')],
                          ...(technicien ? [['/espace-technicien', t('Espace Pro ✓', 'حساب التقني ✓')]] : []),
                          ['/contact', t('Contact & Magasins', 'تواصل معانا')],
                        ].map(([to, lbl]) => (
                          <Link
                            key={to}
                            to={to}
                            onClick={() => setDrawerOpen(false)}
                            className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-[#F7F8FA]"
                          >
                            <span>{lbl}</span>
                            <ChevronRight className="w-4 h-4 text-slate-400 rtl-flip" />
                          </Link>
                        ))}
                      </div>

                      <div className="pt-3 border-t border-[#EAECEF] space-y-2.5">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setLang('fr')}
                            className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                              lang === 'fr' ? 'bg-[#1D4ED8] text-white' : 'bg-[#F7F8FA] text-[#334155]'
                            }`}
                          >
                            Français
                          </button>
                          <button
                            type="button"
                            onClick={() => setLang('ary')}
                            className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                              lang === 'ary' ? 'bg-[#1D4ED8] text-white' : 'bg-[#F7F8FA] text-[#334155]'
                            }`}
                          >
                            🇲🇦 الدارجة المغربية
                          </button>
                        </div>

                        <a
                          href={`https://wa.me/${waNum}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2.5 p-3 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46]"
                        >
                          <MessageCircle className="w-5 h-5 text-[#10B981] shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold">{t('Support WhatsApp • 10h00–23h00', 'دعم واتساب • 10:00–23:00')}</div>
                            <div className="text-[11px] font-mono" dir="ltr">{parametres.telephone || '+212 6 63 27 78 87'}</div>
                          </div>
                        </a>

                        <a
                          href={igUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2.5 p-3 rounded-xl bg-gradient-to-r from-[#833AB4] via-[#E1306C] to-[#F77737] text-white"
                        >
                          <Instagram className="w-5 h-5 shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold">{t('Suivez-nous sur Instagram', 'تابعونا على إنستغرام')}</div>
                            <div className="text-[11px] font-bold" dir="ltr">{igHandle}</div>
                          </div>
                        </a>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
