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
  Smartphone,
  LayoutGrid,
} from 'lucide-react';
import { formatDH, useStore } from '../context/StoreContext';
import ProductVisual from './ProductVisual';

export default function Header() {
  const { parametres, familles, univers, cartSummary, wishlist, compareList, setIsCartOpen } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFamille, setSelectedFamille] = useState('all');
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
          `/api/articles/autocomplete?q=${encodeURIComponent(q)}&famille=${encodeURIComponent(selectedFamille)}`
        );
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.items || []);
        }
      } catch {}
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedFamille]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (selectedFamille !== 'all') params.set('famille', selectedFamille);
    setShowSuggestions(false);
    navigate(`/boutique?${params.toString()}`);
  };

  const universKeys = Object.keys(univers || {});
  const famillesByUnivers = (uKey) => familles.filter((f) => f.groupe_univers === uKey);

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      {/* 1. Topbar sombre (identique à iboga.ma, palette Midnight Navy) */}
      <div className="bg-[#0B132B] text-slate-300 text-xs border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 truncate">
            <span className="inline-flex items-center gap-1.5 text-[#22D3EE] font-medium">
              <Truck className="w-3.5 h-3.5 shrink-0" />
              Livraison Rapide Partout au Maroc (24h–72h)
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
              Paiement à la livraison &amp; Garantie BADRPHONE
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-4 shrink-0">
            <Link to="/suivi-commande" className="hover:text-white transition-colors">
              Suivi de commande
            </Link>
            <Link to="/livraison-retours" className="hover:text-white transition-colors">
              Livraison &amp; Retours
            </Link>
            <Link to="/b2b" className="hover:text-white transition-colors">
              Espace B2B
            </Link>
            <Link to="/admin" className="text-[#22D3EE] hover:underline font-medium">
              Admin
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Barre principale : Logo + Recherche par Famille + Support + Panier */}
      <div className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3 lg:gap-6">
          {/* Bouton Menu Mobile + Logo */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#E2E8F0] text-[#0B132B] hover:bg-slate-50 cursor-pointer"
              aria-label="Ouvrir le menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bp-gradient-accent flex items-center justify-center text-white shadow-md shadow-blue-600/20">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <div className="font-display font-extrabold text-xl tracking-tight text-[#0B132B] leading-none">
                  {parametres.boutique_nom || 'BADRPHONE'}
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-widest text-[#0284C7] mt-0.5">
                  Téléphonie &amp; Accessoires
                </div>
              </div>
            </Link>
          </div>

          {/* Barre de recherche avec sélecteur de Famille + Autocomplete */}
          <div className="hidden md:block flex-1 max-w-2xl relative">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center bg-[#F4F7FB] border border-[#CBD5E1] focus-within:border-[#1D4ED8] focus-within:bg-white rounded-xl overflow-hidden transition-all"
            >
              <select
                value={selectedFamille}
                onChange={(e) => setSelectedFamille(e.target.value)}
                className="bg-transparent text-xs font-semibold text-[#334155] pl-3 pr-2 py-3 border-r border-[#CBD5E1] max-w-[175px] focus:outline-none cursor-pointer"
              >
                <option value="all">Toutes les familles ({familles.length})</option>
                {familles.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.libelle} ({f.nb_articles})
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                placeholder="Rechercher un téléphone, chargeur 45W, câble USB-C, référence..."
                className="flex-1 bg-transparent px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-3 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span className="hidden xl:inline">Rechercher</span>
              </button>
            </form>

            {/* Dropdown Autocomplete */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl z-50 overflow-hidden">
                <div className="px-4 py-2 bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B] flex justify-between">
                  <span>Suggestions instantanées</span>
                  <button
                    type="button"
                    onClick={() => setShowSuggestions(false)}
                    className="text-[#1D4ED8] hover:underline cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
                <div className="divide-y divide-[#F1F5F9] max-h-80 overflow-y-auto custom-scroll">
                  {suggestions.map((item) => (
                    <Link
                      key={item.id}
                      to={`/article/${item.slug}`}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#F4F7FB] transition-colors"
                    >
                      <ProductVisual article={item} showBadges={false} className="w-11 h-11 rounded-lg shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-[#0F172A] truncate">{item.libelle}</div>
                        <div className="text-xs text-[#64748B]">{item.famille_libelle} • Réf: {item.code}</div>
                      </div>
                      <div className="text-sm font-extrabold text-[#1D4ED8] shrink-0">{formatDH(item.prix_vente)}</div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bloc Support + Icônes + Panier */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <a
              href={`tel:${(parametres.telephone || '+212600112233').replace(/\s+/g, '')}`}
              className="hidden xl:flex items-center gap-2.5 pr-3 border-r border-[#E2E8F0]"
            >
              <div className="w-9 h-9 rounded-full bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center">
                <PhoneCall className="w-4 h-4" />
              </div>
              <div className="leading-tight">
                <div className="text-[11px] text-[#64748B]">Support 24/7</div>
                <div className="text-xs font-bold text-[#0F172A]">{parametres.telephone || '+212 6 00 11 22 33'}</div>
              </div>
            </a>

            <Link
              to="/mon-compte"
              title="Mon compte"
              className="hidden sm:flex w-10 h-10 rounded-xl border border-[#E2E8F0] hover:border-[#1D4ED8] items-center justify-center text-[#334155] hover:text-[#1D4ED8] transition-colors"
            >
              <User className="w-5 h-5" />
            </Link>

            <Link
              to="/comparer"
              title="Comparer"
              className="hidden sm:flex relative w-10 h-10 rounded-xl border border-[#E2E8F0] hover:border-[#1D4ED8] items-center justify-center text-[#334155] hover:text-[#1D4ED8] transition-colors"
            >
              <GitCompareArrows className="w-5 h-5" />
              {compareList.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#06B6D4] text-white text-[10px] font-bold flex items-center justify-center">
                  {compareList.length}
                </span>
              )}
            </Link>

            <Link
              to="/favoris"
              title="Liste d'envies"
              className="hidden sm:flex relative w-10 h-10 rounded-xl border border-[#E2E8F0] hover:border-[#1D4ED8] items-center justify-center text-[#334155] hover:text-[#E11D48] transition-colors"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#E11D48] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-2.5 px-3 sm:px-4 py-2 rounded-xl bg-[#0B132B] hover:bg-[#131F42] text-white transition-colors cursor-pointer"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5 text-[#22D3EE]" />
                <span className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-[#1D4ED8] text-white text-[10px] font-bold flex items-center justify-center">
                  {cartSummary.count}
                </span>
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <div className="text-[10px] text-slate-300">{cartSummary.count} article{cartSummary.count > 1 ? 's' : ''}</div>
                <div className="text-xs font-extrabold">{formatDH(cartSummary.subtotal)}</div>
              </div>
            </button>
          </div>
        </div>

        {/* Recherche mobile */}
        <div className="md:hidden px-4 pb-3">
          <form onSubmit={handleSearchSubmit} className="flex bg-[#F4F7FB] border border-[#CBD5E1] rounded-xl overflow-hidden">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un article, une famille..."
              className="flex-1 bg-transparent px-3.5 py-2 text-sm focus:outline-none"
            />
            <button type="submit" className="px-4 bg-[#1D4ED8] text-white">
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* 3. Barre de navigation horizontale + Bouton Méga-Menu "Parcourir les Familles" */}
      <div className="hidden lg:block bg-[#131F42] text-white relative">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-6">
          {/* Bouton Méga-menu */}
          <div className="relative" onMouseLeave={() => setMegaOpen(false)}>
            <button
              type="button"
              onClick={() => setMegaOpen((o) => !o)}
              onMouseEnter={() => setMegaOpen(true)}
              className="h-12 px-5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-display font-bold text-xs uppercase tracking-wider flex items-center gap-2.5 transition-colors cursor-pointer"
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Parcourir les Familles</span>
              <ChevronDown className="w-4 h-4" />
            </button>

            {megaOpen && (
              <div className="absolute left-0 top-full w-[860px] bg-white text-[#0F172A] rounded-b-2xl shadow-2xl border border-[#E2E8F0] grid grid-cols-12 z-50 overflow-hidden">
                {/* Colonne des 8 univers */}
                <div className="col-span-4 bg-[#F8FAFC] border-r border-[#E2E8F0] py-2">
                  {universKeys.map((uKey) => (
                    <button
                      key={uKey}
                      type="button"
                      onMouseEnter={() => setActiveUnivers(uKey)}
                      onClick={() => navigate(`/boutique?univers=${uKey}`)}
                      className={`w-full px-4 py-2.5 text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                        activeUnivers === uKey
                          ? 'bg-[#EFF6FF] text-[#1D4ED8] border-r-2 border-[#1D4ED8]'
                          : 'text-[#334155] hover:bg-slate-100'
                      }`}
                    >
                      <span>{univers[uKey]?.titre}</span>
                      <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                    </button>
                  ))}
                  <div className="px-4 pt-3 pb-2 border-t border-[#E2E8F0] mt-2">
                    <Link
                      to="/familles"
                      className="text-xs font-bold text-[#1D4ED8] hover:underline flex items-center gap-1"
                    >
                      Voir les {familles.length} familles →
                    </Link>
                  </div>
                </div>

                {/* Colonne des familles de l'univers survolé */}
                <div className="col-span-8 p-5">
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#E2E8F0]">
                    <div>
                      <h4 className="font-display font-bold text-sm text-[#0B132B]">{univers[activeUnivers]?.titre}</h4>
                      <p className="text-xs text-[#64748B]">{univers[activeUnivers]?.description}</p>
                    </div>
                    <Link
                      to={`/boutique?univers=${activeUnivers}`}
                      className="text-xs font-semibold text-[#1D4ED8] hover:underline"
                    >
                      Tout voir
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 max-h-72 overflow-y-auto custom-scroll pr-1">
                    {famillesByUnivers(activeUnivers).map((fam) => (
                      <Link
                        key={fam.id}
                        to={`/famille/${fam.slug}`}
                        className="flex items-center justify-between p-2.5 rounded-xl border border-[#E2E8F0] hover:border-[#1D4ED8] hover:bg-[#EFF6FF]/60 transition-colors"
                      >
                        <span className="text-xs font-semibold text-[#0F172A] truncate pr-2">{fam.libelle}</span>
                        <span className="text-[11px] font-bold text-[#0284C7] bg-[#ECFEFF] px-2 py-0.5 rounded-full shrink-0">
                          {fam.nb_articles}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Menu principal exact inspiré d'iboga.ma */}
          <nav className="flex items-center gap-5 text-sm font-medium">
            <Link to="/" className="py-3 hover:text-[#22D3EE] transition-colors">
              Accueil
            </Link>
            <Link to="/boutique" className="py-3 hover:text-[#22D3EE] transition-colors">
              Boutique
            </Link>
            <Link to="/familles" className="py-3 hover:text-[#22D3EE] transition-colors">
              Familles
            </Link>
            <Link to="/packs-offres" className="py-3 text-[#22D3EE] font-semibold hover:text-white transition-colors">
              Packs &amp; Offres
            </Link>
            <Link to="/nos-marques" className="py-3 hover:text-[#22D3EE] transition-colors">
              Nos Marques
            </Link>
            <Link to="/services" className="py-3 hover:text-[#22D3EE] transition-colors">
              Services
            </Link>
            <Link to="/blog" className="py-3 hover:text-[#22D3EE] transition-colors">
              Blog
            </Link>
            <Link to="/b2b" className="py-3 hover:text-[#22D3EE] transition-colors">
              B2B &amp; Coopération
            </Link>
            <Link to="/contact" className="py-3 hover:text-[#22D3EE] transition-colors">
              Contact
            </Link>
          </nav>
        </div>
      </div>

      {/* Menu Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[70] flex lg:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-5 flex flex-col gap-4 z-10">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <span className="font-display font-extrabold text-lg text-[#0B132B]">Menu {parametres.boutique_nom}</span>
              <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-1 text-sm font-semibold text-[#0F172A]">
              {[
                ['/', 'Accueil'],
                ['/boutique', 'Boutique complète'],
                ['/familles', `Toutes les Familles (${familles.length})`],
                ['/packs-offres', 'Packs & Offres Promo'],
                ['/nos-marques', 'Nos Marques'],
                ['/services', 'Services & Réparation'],
                ['/blog', 'Blog & Guides'],
                ['/b2b', 'B2B & Coopération'],
                ['/suivi-commande', 'Suivi de commande'],
                ['/livraison-retours', 'Livraison & Retours'],
                ['/contact', 'Contact & SAV'],
                ['/mon-compte', 'Mon Compte'],
                ['/admin', 'Administration'],
              ].map(([to, label]) => (
                <Link key={to} to={to} className="px-3 py-2.5 rounded-xl hover:bg-[#F4F7FB] hover:text-[#1D4ED8]">
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}

