import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Heart,
  GitCompareArrows,
  User,
  PhoneCall,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Truck,
  ShieldCheck,
  LayoutGrid,
  Globe,
  Instagram,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getCatLabel, getUnivTitle } from '../i18n/darija';
import ProductVisual from './ProductVisual';
import BrandLogo from './BrandLogo';

export default function Header() {
  const {
    parametres,
    familles,
    univers,
    cartSummary,
    wishlist,
    compareList,
    setIsCartOpen,
    lang,
    setLang,
    t,
    formatPrice,
    technicien,
    techToken,
    techAuthHeaders,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategorie, setSelectedCategorie] = useState('all');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [activeUnivers, setActiveUnivers] = useState('telephones-batteries');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMegaOpen(false);
    setMobileMenuOpen(false);
    setShowSuggestions(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/articles/autocomplete?q=${encodeURIComponent(q)}&famille=${encodeURIComponent(selectedCategorie)}`,
          { headers: techAuthHeaders() }
        );
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.items || []);
        }
      } catch {}
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategorie, techToken]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (selectedCategorie !== 'all') params.set('categorie', selectedCategorie);
    setShowSuggestions(false);
    navigate(`/boutique?${params.toString()}`);
  };

  const universKeys = Object.keys(univers || {});
  const categoriesByUnivers = (uKey) => familles.filter((f) => f.groupe_univers === uKey);

  const LangSwitcher = ({ compact = false }) => (
    <div className="inline-flex items-center rounded-full border border-[#E2E8F0] bg-[#F7F8FA] p-0.5 text-[11px] font-bold">
      <button
        type="button"
        onClick={() => setLang('fr')}
        className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
          lang === 'fr' ? 'bg-[#1D4ED8] text-white' : 'text-[#475569] hover:text-[#0F172A]'
        }`}
      >
        FR
      </button>
      <button
        type="button"
        onClick={() => setLang('ary')}
        className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
          lang === 'ary' ? 'bg-[#1D4ED8] text-white' : 'text-[#475569] hover:text-[#0F172A]'
        }`}
      >
        {compact ? 'الدارجة' : '🇲🇦 الدارجة'}
      </button>
    </div>
  );

  return (
    <header className="sticky top-0 z-50 bg-white shadow-xs">
      {/* 1. Topbar fine */}
      <div className="bg-[#0F172A] text-slate-300 text-xs">
        <div className="bp-container h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 truncate">
            <span className="inline-flex items-center gap-1.5 text-[#38BDF8] font-medium">
              <Truck className="w-3.5 h-3.5 shrink-0" />
              {t('Livraison rapide 24h–72h partout au Maroc', 'توصيل سريع فـ 24 تا 72 ساعة لجميع مدن المغرب')}
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
              {t('Paiement à la livraison', 'الخلاص عند الاستلام')}
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-4 shrink-0">
            <a
              href={parametres.instagram || 'https://www.instagram.com/badrphonne'}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[#F472B6] hover:text-white font-semibold transition-colors"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span dir="ltr">{parametres.instagram_handle || '@badrphonne'}</span>
            </a>
            <Link to="/suivi-commande" className="hover:text-white transition-colors">
              {t('Suivi de commande', 'تبع الطلبية')}
            </Link>
            <Link to="/livraison-retours" className="hover:text-white transition-colors">
              {t('Livraison & Retours', 'التوصيل والاسترجاع')}
            </Link>
            <Link to="/notre-location" className="hover:text-white transition-colors">
              {t('Notre Location', 'الموقع ديالنا')}
            </Link>
            <Link to="/contact" className="hover:text-white transition-colors">
              {t('Nous contacter', 'تواصل معانا')}
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Header principal blanc épuré */}
      <div className="bg-white border-b border-[#EAECEF]">
        <div className="bp-container py-3.5 flex items-center justify-between gap-4 lg:gap-6">
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#EAECEF] text-[#0F172A] hover:bg-slate-50 cursor-pointer"
              aria-label="Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/">
              <BrandLogo />
            </Link>
          </div>

          {/* Barre de recherche */}
          <div className="hidden md:block flex-1 relative">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center bg-[#F7F8FA] border border-[#E2E8F0] focus-within:border-[#1D4ED8] focus-within:bg-white rounded-full overflow-hidden transition-all"
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                placeholder={t(
                  'Rechercher des produits (téléphone, chargeur, câble, montre...)',
                  'قلب على شي منتوج (تيليفون، شارجور، كابلي، مكانة...)'
                )}
                className="flex-1 bg-transparent ps-5 pe-3 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
              />
              <select
                value={selectedCategorie}
                onChange={(e) => setSelectedCategorie(e.target.value)}
                className="bg-transparent text-xs font-medium text-[#475569] px-3 py-2.5 border-s border-[#E2E8F0] max-w-[190px] focus:outline-none cursor-pointer"
              >
                <option value="all">{t('Choisir une catégorie', 'ختار الصنف')}</option>
                {familles.map((f) => (
                  <option key={f.id} value={f.id}>
                    {getCatLabel(f, f.libelle, lang)}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                aria-label={t('Rechercher', 'بحث')}
                className="px-5 py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute start-0 end-0 top-full mt-1.5 bg-white rounded-2xl border border-[#EAECEF] shadow-xl z-50 overflow-hidden">
                <div className="px-4 py-2 bg-[#F7F8FA] border-b border-[#EAECEF] text-xs font-medium text-[#64748B] flex justify-between">
                  <span>{t('Produits correspondants', 'منتوجات لقيناهم')}</span>
                  <button type="button" onClick={() => setShowSuggestions(false)} className="text-[#1D4ED8] cursor-pointer">
                    {t('Fermer', 'سد')}
                  </button>
                </div>
                <div className="divide-y divide-[#F1F5F9] max-h-80 overflow-y-auto custom-scroll">
                  {suggestions.map((item) => (
                    <Link
                      key={item.id}
                      to={`/produit/${item.slug}`}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#F7F8FA] transition-colors"
                    >
                      <ProductVisual article={item} className="w-11 h-11 rounded-lg shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-[#0F172A] truncate">{item.libelle}</div>
                        <div className="text-xs text-[#64748B]">{getCatLabel(item.famille_id, item.famille_libelle, lang)}</div>
                      </div>
                      <div className="text-sm font-bold text-[#1D4ED8] shrink-0">{formatPrice(item.prix_vente)}</div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Langue + Support + Icônes + Panier */}
          <div className="flex items-center gap-2.5 shrink-0">
            <LangSwitcher />

            <a
              href={`tel:${(parametres.telephone || '+212663277887').replace(/\s+/g, '')}`}
              className="hidden xl:flex items-center gap-2.5 pe-3 border-e border-[#EAECEF]"
            >
              <PhoneCall className="w-5 h-5 text-[#1D4ED8]" />
              <div className="leading-tight">
                <div className="text-[11px] text-[#64748B]">{t('Lun – Dim : 10h00 – 23h00', 'الإثنين – الأحد : 10:00 – 23:00')}</div>
                <div className="text-xs font-bold text-[#0F172A]" dir="ltr">{parametres.telephone || '+212 6 63 27 78 87'}</div>
              </div>
            </a>

            <Link
              to="/mon-compte"
              title={t('Mon compte', 'حسابي')}
              className="hidden sm:flex w-9 h-9 rounded-full hover:bg-[#F7F8FA] items-center justify-center text-[#334155] hover:text-[#1D4ED8] transition-colors"
            >
              <User className="w-5 h-5" />
            </Link>

            <Link
              to="/comparer"
              title={t('Comparer', 'قارن')}
              className="hidden sm:flex relative w-9 h-9 rounded-full hover:bg-[#F7F8FA] items-center justify-center text-[#334155] hover:text-[#1D4ED8] transition-colors"
            >
              <GitCompareArrows className="w-5 h-5" />
              {compareList.length > 0 && (
                <span className="absolute -top-0.5 -end-0.5 w-4 h-4 rounded-full bg-[#06B6D4] text-white text-[10px] font-bold flex items-center justify-center">
                  {compareList.length}
                </span>
              )}
            </Link>

            <Link
              to="/favoris"
              title={t("Liste d'envies", 'المفضلة')}
              className="hidden sm:flex relative w-9 h-9 rounded-full hover:bg-[#F7F8FA] items-center justify-center text-[#334155] hover:text-[#E11D48] transition-colors"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -end-0.5 w-4 h-4 rounded-full bg-[#E11D48] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-2.5 ps-2 pe-3 py-1.5 rounded-full hover:bg-[#F7F8FA] transition-colors cursor-pointer"
            >
              <div className="relative w-9 h-9 rounded-full bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
                <span className="absolute -top-1 -end-1 w-4 h-4 rounded-full bg-[#1D4ED8] text-white text-[10px] font-bold flex items-center justify-center">
                  {cartSummary.count}
                </span>
              </div>
              <div className="hidden sm:block text-start leading-tight">
                <div className="text-[11px] text-[#64748B]">{t('Mon panier', 'السلة ديالي')}</div>
                <div className="text-xs font-extrabold text-[#0F172A]">{formatPrice(cartSummary.subtotal)}</div>
              </div>
            </button>
          </div>
        </div>

        {/* Recherche mobile */}
        <div className="md:hidden px-4 pb-3">
          <form onSubmit={handleSearchSubmit} className="flex bg-[#F7F8FA] border border-[#E2E8F0] rounded-full overflow-hidden">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('Rechercher un produit...', 'قلب على شي منتوج...')}
              className="flex-1 bg-transparent px-4 py-2 text-sm focus:outline-none"
            />
            <button type="submit" className="px-4 bg-[#1D4ED8] text-white">
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* 3. Barre de navigation blanche épurée */}
      <div className="hidden lg:block bg-white border-b border-[#EAECEF] relative">
        <div className="bp-container flex items-center justify-between gap-4">
          <div className="flex items-center gap-7">
            <div className="relative" onMouseLeave={() => setMegaOpen(false)}>
              <button
                type="button"
                onClick={() => setMegaOpen((o) => !o)}
                onMouseEnter={() => setMegaOpen(true)}
                className="h-12 px-5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-display font-bold text-xs uppercase tracking-wider flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <LayoutGrid className="w-4 h-4" />
                <span>{t('Parcourir les catégories', 'تصفح الأصناف')}</span>
                <ChevronDown className="w-4 h-4" />
              </button>

              {megaOpen && (
                <div className="absolute start-0 top-full w-[900px] bg-white text-[#0F172A] rounded-b-2xl shadow-xl border border-[#EAECEF] grid grid-cols-12 z-50 overflow-hidden">
                  <div className="col-span-4 bg-[#F7F8FA] border-e border-[#EAECEF] py-2">
                    {universKeys.map((uKey) => (
                      <button
                        key={uKey}
                        type="button"
                        onMouseEnter={() => setActiveUnivers(uKey)}
                        onClick={() => navigate(`/boutique?univers=${uKey}`)}
                        className={`w-full px-4 py-2.5 text-start text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                          activeUnivers === uKey
                            ? 'bg-white text-[#1D4ED8] border-e-2 border-[#1D4ED8]'
                            : 'text-[#334155] hover:bg-white/60'
                        }`}
                      >
                        <span>{getUnivTitle(uKey, univers, lang)}</span>
                        <ChevronRight className="w-3.5 h-3.5 opacity-50 rtl-flip" />
                      </button>
                    ))}
                    <div className="px-4 pt-3 pb-2 border-t border-[#EAECEF] mt-2">
                      <Link to="/categories" className="text-xs font-bold text-[#1D4ED8] hover:underline">
                        {t(`Toutes les catégories (${familles.length}) →`, `جميع الأصناف (${familles.length}) ←`)}
                      </Link>
                    </div>
                  </div>

                  <div className="col-span-8 p-5">
                    <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#EAECEF]">
                      <h4 className="font-display font-bold text-sm text-[#0F172A]">{getUnivTitle(activeUnivers, univers, lang)}</h4>
                      <Link to={`/boutique?univers=${activeUnivers}`} className="text-xs font-semibold text-[#1D4ED8] hover:underline">
                        {t('Tout voir', 'شوف الكل')}
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 max-h-72 overflow-y-auto custom-scroll pe-1">
                      {categoriesByUnivers(activeUnivers).map((cat) => (
                        <Link
                          key={cat.id}
                          to={`/categorie/${cat.slug}`}
                          className="flex items-center justify-between p-2 rounded-lg hover:bg-[#F7F8FA] transition-colors"
                        >
                          <span className="text-xs font-medium text-[#1E293B] truncate pe-2">{getCatLabel(cat, cat.libelle, lang)}</span>
                          <span className="text-[11px] text-[#64748B] shrink-0">{cat.nb_articles}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <nav className="flex items-center gap-6 text-sm font-semibold text-[#1E293B]">
              <Link to="/" className="py-3 hover:text-[#1D4ED8] transition-colors">
                {t('Accueil', 'الرئيسية')}
              </Link>
              <Link to="/boutique" className="py-3 hover:text-[#1D4ED8] transition-colors">
                {t('Boutique', 'المتجر')}
              </Link>
              <Link to="/services" className="py-3 hover:text-[#1D4ED8] transition-colors">
                {t('Services BADRPHONE', 'خدمات BADRPHONE')}
              </Link>
              <Link to="/nos-marques" className="py-3 hover:text-[#1D4ED8] transition-colors">
                {t('Nos marques', 'الماركات ديالنا')}
              </Link>
              {parametres.activer_b2b === '1' && (
                <Link to="/b2b" className="py-3 hover:text-[#1D4ED8] transition-colors">
                  {t('B2B & Coopération', 'البيع بالجملة B2B')}
                </Link>
              )}
              <Link to="/notre-location" className="py-3 hover:text-[#1D4ED8] transition-colors">
                {t('Notre Location', 'الموقع ديالنا')}
              </Link>
              {technicien && (
                <Link to="/espace-technicien" className="py-3 text-[#059669] font-extrabold transition-colors">
                  {t('Espace Pro ✓', 'حساب التقني ✓')}
                </Link>
              )}
            </nav>
          </div>

          <Link to="/packs-offres" className="text-xs font-bold text-[#1D4ED8] hover:underline shrink-0">
            {t('Packs & Offres →', 'الباقات والعروض ←')}
          </Link>
        </div>
      </div>

      {/* Menu Mobile */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[70] flex lg:hidden">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-5 flex flex-col gap-4 z-10">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAECEF]">
              <BrandLogo />
              <button type="button" aria-label={t('Fermer le menu', 'إغلاق القائمة')} onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center justify-between bg-[#F7F8FA] p-2.5 rounded-xl">
              <span className="text-xs font-bold inline-flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-[#1D4ED8]" /> {t('Langue', 'اللغة')}
              </span>
              <LangSwitcher />
            </div>
            <nav className="flex flex-col gap-1 text-sm font-semibold text-[#0F172A]">
              {[
                ['/', t('Accueil', 'الرئيسية')],
                ['/boutique', t('Boutique', 'المتجر')],
                ['/categories', t(`Toutes les catégories (${familles.length})`, `جميع الأصناف (${familles.length})`)],
                ['/packs-offres', t('Packs & Offres', 'الباقات والعروض')],
                ['/nos-marques', t('Nos marques', 'الماركات ديالنا')],
                ['/services', t('Services BADRPHONE', 'خدمات BADRPHONE')],
                ...(parametres.activer_b2b === '1' ? [['/b2b', t('B2B & Coopération', 'البيع بالجملة B2B')]] : []),
                ['/notre-location', t('Notre Location', 'الموقع ديالنا')],
                ['/suivi-commande', t('Suivi de commande', 'تبع الطلبية')],
                ['/livraison-retours', t('Livraison & Retours', 'التوصيل والاسترجاع')],
                ['/contact', t('Contact', 'تواصل معانا')],
                ['/mon-compte', t('Mon compte', 'حسابي')],
                ...(technicien ? [['/espace-technicien', t('Espace Pro ✓', 'حساب التقني ✓')]] : []),
              ].map(([to, label]) => (
                <Link key={to} to={to} className="px-3 py-2.5 rounded-lg hover:bg-[#F7F8FA] hover:text-[#1D4ED8]">
                  {label}
                </Link>
              ))}
            </nav>
            <a
              href={parametres.instagram || 'https://www.instagram.com/badrphonne'}
              target="_blank"
              rel="noreferrer"
              className="mt-auto flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#833AB4] via-[#E1306C] to-[#F77737] text-white text-xs font-bold shadow-xs"
            >
              <Instagram className="w-4 h-4" />
              <span dir="ltr">Instagram {parametres.instagram_handle || '@badrphonne'}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
