import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, LayoutGrid, List, Search, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

export default function ShopPage({ mode = 'shop' }) {
  const { familles, marques, univers } = useStore();
  const { slug: familleSlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [articles, setArticles] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('grid');
  const [famFilterText, setFamFilterText] = useState('');
  const [mobileFilters, setMobileFilters] = useState(false);

  const q = searchParams.get('q') || '';
  const universParam = searchParams.get('univers') || 'all';
  const marqueParam = searchParams.get('marque') || 'all';
  const minPrice = searchParams.get('min_price') || '';
  const maxPrice = searchParams.get('max_price') || '';
  const inStock = searchParams.get('in_stock') === '1';
  const sort = searchParams.get('sort') || 'featured';
  const page = Number(searchParams.get('page') || 1);
  const familleParam = familleSlug || searchParams.get('famille') || 'all';

  const currentFamille = useMemo(
    () => familles.find((f) => f.slug === familleParam || String(f.id) === String(familleParam)),
    [familles, familleParam]
  );

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (familleParam !== 'all') params.set('famille', familleParam);
    if (universParam !== 'all') params.set('univers', universParam);
    if (marqueParam !== 'all') params.set('marque', marqueParam);
    if (q) params.set('q', q);
    if (minPrice) params.set('min_price', minPrice);
    if (maxPrice) params.set('max_price', maxPrice);
    if (inStock) params.set('in_stock', '1');
    if (mode === 'packs') params.set('promo', '1');
    params.set('sort', sort);
    params.set('page', String(page));
    params.set('limit', '24');

    fetch(`/api/articles?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        setArticles(data.items || []);
        setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
      })
      .finally(() => setLoading(false));
  }, [familleParam, universParam, marqueParam, q, minPrice, maxPrice, inStock, sort, page, mode]);

  const updateFilter = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (!val || val === 'all' || val === false) next.delete(key);
    else next.set(key, String(val));
    next.set('page', '1');
    setSearchParams(next);
  };

  const visibleFamilles = familles.filter((f) =>
    f.libelle.toLowerCase().includes(famFilterText.toLowerCase())
  );

  const pageTitle =
    mode === 'packs'
      ? 'Packs & Offres Promotionnelles'
      : currentFamille
      ? currentFamille.libelle
      : universParam !== 'all' && univers[universParam]
      ? univers[universParam].titre
      : 'Boutique Complète';

  const SidebarContent = (
    <div className="space-y-6">
      {/* Familles */}
      <div>
        <h3 className="font-display font-bold text-sm text-[#0B132B] mb-2.5">
          Familles ({familles.length})
        </h3>
        <div className="relative mb-2">
          <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={famFilterText}
            onChange={(e) => setFamFilterText(e.target.value)}
            placeholder="Filtrer une famille..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#E2E8F0] focus:outline-none focus:border-[#1D4ED8]"
          />
        </div>
        <div className="max-h-72 overflow-y-auto custom-scroll space-y-1 pr-1">
          <Link
            to="/boutique"
            className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
              familleParam === 'all' ? 'bg-[#1D4ED8] text-white' : 'text-[#334155] hover:bg-slate-100'
            }`}
          >
            <span>Toutes les familles</span>
          </Link>
          {visibleFamilles.map((f) => {
            const active = currentFamille?.id === f.id;
            return (
              <Link
                key={f.id}
                to={`/famille/${f.slug}`}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                  active ? 'bg-[#1D4ED8] text-white font-bold' : 'text-[#334155] hover:bg-slate-100'
                }`}
              >
                <span className="truncate pr-2">{f.libelle}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${active ? 'bg-white/20' : 'bg-slate-100 text-[#64748B]'}`}>
                  {f.nb_articles}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Marques */}
      <div>
        <h3 className="font-display font-bold text-sm text-[#0B132B] mb-2.5">Marques</h3>
        <select
          value={marqueParam}
          onChange={(e) => updateFilter('marque', e.target.value)}
          className="w-full px-3 py-2 text-xs font-medium rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#1D4ED8]"
        >
          <option value="all">Toutes les marques</option>
          {marques.map((m) => (
            <option key={m.id} value={m.slug}>
              {m.nom} ({m.nb_articles})
            </option>
          ))}
        </select>
      </div>

      {/* Fourchette de prix */}
      <div>
        <h3 className="font-display font-bold text-sm text-[#0B132B] mb-2.5">Prix (DH)</h3>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min DH"
            value={minPrice}
            onChange={(e) => updateFilter('min_price', e.target.value)}
            className="w-full px-2.5 py-2 text-xs rounded-xl border border-[#CBD5E1]"
          />
          <input
            type="number"
            placeholder="Max DH"
            value={maxPrice}
            onChange={(e) => updateFilter('max_price', e.target.value)}
            className="w-full px-2.5 py-2 text-xs rounded-xl border border-[#CBD5E1]"
          />
        </div>
      </div>

      {/* Disponibilité */}
      <label className="flex items-center gap-2.5 text-xs font-semibold text-[#0F172A] cursor-pointer">
        <input
          type="checkbox"
          checked={inStock}
          onChange={(e) => updateFilter('in_stock', e.target.checked ? '1' : false)}
          className="rounded accent-[#1D4ED8] w-4 h-4"
        />
        En stock uniquement
      </label>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Fil d'Ariane */}
      <nav className="text-xs text-[#64748B] flex items-center gap-2 mb-4">
        <Link to="/" className="hover:text-[#1D4ED8]">Accueil</Link>
        <span>/</span>
        <Link to="/boutique" className="hover:text-[#1D4ED8]">Boutique</Link>
        {currentFamille && (
          <>
            <span>/</span>
            <span className="font-semibold text-[#0B132B]">{currentFamille.libelle}</span>
          </>
        )}
      </nav>

      {/* En-tête */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl text-[#0B132B]">{pageTitle}</h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            {pagination.total} article{pagination.total > 1 ? 's' : ''} trouvé{pagination.total > 1 ? 's' : ''}
            {q ? ` pour « ${q} »` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setMobileFilters(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-xs font-bold bg-white"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filtres
          </button>

          <select
            value={sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0F172A] focus:outline-none"
          >
            <option value="featured">Pertinence / Sélection</option>
            <option value="popular">Meilleures ventes</option>
            <option value="newest">Nouveautés</option>
            <option value="price_asc">Prix croissant</option>
            <option value="price_desc">Prix décroissant</option>
            <option value="name_asc">Nom A → Z</option>
          </select>

          <div className="inline-flex border border-[#CBD5E1] rounded-xl overflow-hidden bg-white">
            <button
              onClick={() => setView('grid')}
              className={`p-2 cursor-pointer ${view === 'grid' ? 'bg-[#1D4ED8] text-white' : 'text-[#64748B]'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView('list')}
              className={`p-2 cursor-pointer ${view === 'list' ? 'bg-[#1D4ED8] text-white' : 'text-[#64748B]'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar Desktop */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sticky top-28">
            {SidebarContent}
          </div>
        </aside>

        {/* Grille Produits */}
        <main className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-[#E2E8F0] h-80 animate-pulse" />
              ))}
            </div>
          ) : articles.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E2E8F0] p-12 text-center">
              <p className="font-display font-bold text-lg text-[#0B132B]">Aucun article ne correspond à vos filtres</p>
              <p className="text-sm text-[#64748B] mt-1 mb-5">Essayez de réinitialiser votre recherche ou changer de famille.</p>
              <Link
                to="/boutique"
                className="inline-flex px-5 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-sm font-bold"
              >
                Voir tous les articles
              </Link>
            </div>
          ) : (
            <>
              <div
                className={
                  view === 'grid'
                    ? 'grid grid-cols-2 sm:grid-cols-3 gap-4'
                    : 'flex flex-col gap-4'
                }
              >
                {articles.map((art) => (
                  <ProductCard key={art.id} article={art} view={view} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => {
                      const next = new URLSearchParams(searchParams);
                      next.set('page', String(page - 1));
                      setSearchParams(next);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white disabled:opacity-40 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" /> Précédent
                  </button>
                  <span className="px-4 py-2 text-xs font-bold text-[#0B132B]">
                    Page {pagination.page} / {pagination.totalPages}
                  </span>
                  <button
                    disabled={page >= pagination.totalPages}
                    onClick={() => {
                      const next = new URLSearchParams(searchParams);
                      next.set('page', String(page + 1));
                      setSearchParams(next);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white disabled:opacity-40 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    Suivant <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Drawer Filtres Mobile */}
      {mobileFilters && (
        <div className="fixed inset-0 z-[75] flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileFilters(false)} />
          <div className="relative w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-5 z-10">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E2E8F0]">
              <span className="font-display font-bold text-base">Filtres catalogue</span>
              <button onClick={() => setMobileFilters(false)} className="p-1.5">
                <X className="w-5 h-5" />
              </button>
            </div>
            {SidebarContent}
          </div>
        </div>
      )}
    </div>
  );
}

