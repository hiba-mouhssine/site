import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, LayoutGrid, List, Search, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getCatLabel, getUnivTitle } from '../i18n/darija';
import ProductCard from '../components/ProductCard';

export default function ShopPage({ mode = 'shop' }) {
  const { familles, marques, univers, lang, t, techToken, techAuthHeaders } = useStore();
  const { slug: categorieSlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [produits, setProduits] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('grid');
  const [catFilterText, setCatFilterText] = useState('');
  const [mobileFilters, setMobileFilters] = useState(false);

  const q = searchParams.get('q') || '';
  const universParam = searchParams.get('univers') || 'all';
  const marqueParam = searchParams.get('marque') || 'all';
  const minPrice = searchParams.get('min_price') || '';
  const maxPrice = searchParams.get('max_price') || '';
  const inStock = searchParams.get('in_stock') === '1';
  const sort = searchParams.get('sort') || 'featured';
  const page = Number(searchParams.get('page') || 1);
  const categorieParam = categorieSlug || searchParams.get('categorie') || searchParams.get('famille') || 'all';

  const currentCategorie = useMemo(
    () => familles.find((f) => f.slug === categorieParam || String(f.id) === String(categorieParam)),
    [familles, categorieParam]
  );

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (categorieParam !== 'all') params.set('famille', categorieParam);
    if (universParam !== 'all') params.set('univers', universParam);
    if (marqueParam !== 'all') params.set('marque', marqueParam);
    if (q) params.set('q', q);
    if (minPrice) params.set('min_price', minPrice);
    if (maxPrice) params.set('max_price', maxPrice);
    if (inStock) params.set('in_stock', '1');
    if (mode === 'packs') params.set('promo', '1');
    params.set('sort', sort);
    params.set('page', String(page));
    params.set('limit', '20');

    fetch(`/api/articles?${params.toString()}`, { headers: techAuthHeaders() })
      .then((r) => r.json())
      .then((data) => {
        setProduits(data.items || []);
        setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
      })
      .finally(() => setLoading(false));
  }, [categorieParam, universParam, marqueParam, q, minPrice, maxPrice, inStock, sort, page, mode, techToken]);

  const updateFilter = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (!val || val === 'all' || val === false) next.delete(key);
    else next.set(key, String(val));
    next.set('page', '1');
    setSearchParams(next);
  };

  const visibleCategories = familles.filter((f) => {
    const lbl = getCatLabel(f, f.libelle, lang);
    return (
      lbl.toLowerCase().includes(catFilterText.toLowerCase()) ||
      f.libelle.toLowerCase().includes(catFilterText.toLowerCase())
    );
  });

  const pageTitle =
    mode === 'packs'
      ? t('Packs & Offres', 'الباقات والعروض')
      : currentCategorie
      ? getCatLabel(currentCategorie, currentCategorie.libelle, lang)
      : universParam !== 'all' && univers[universParam]
      ? getUnivTitle(universParam, univers, lang)
      : t('Boutique', 'المتجر');

  const SidebarContent = (
    <div className="space-y-6">
      <div>
        <h3 className="font-display font-bold text-sm text-[#0F172A] mb-2.5">
          {t(`Catégories (${familles.length})`, `الأصناف (${familles.length})`)}
        </h3>
        <div className="relative mb-2">
          <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={catFilterText}
            onChange={(e) => setCatFilterText(e.target.value)}
            placeholder={t('Filtrer une catégorie...', 'قلب على صنف...')}
            className="w-full ps-8 pe-3 py-1.5 text-xs rounded-lg border border-[#E2E8F0] focus:outline-none focus:border-[#1D4ED8]"
          />
        </div>
        <div className="max-h-72 overflow-y-auto custom-scroll space-y-1 pe-1">
          <Link
            to="/boutique"
            className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
              categorieParam === 'all' ? 'bg-[#1D4ED8] text-white' : 'text-[#334155] hover:bg-slate-100'
            }`}
          >
            <span>{t('Toutes les catégories', 'جميع الأصناف')}</span>
          </Link>
          {visibleCategories.map((c) => {
            const active = currentCategorie?.id === c.id;
            return (
              <Link
                key={c.id}
                to={`/categorie/${c.slug}`}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                  active ? 'bg-[#1D4ED8] text-white font-bold' : 'text-[#334155] hover:bg-slate-100'
                }`}
              >
                <span className="truncate pe-2">{getCatLabel(c, c.libelle, lang)}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${active ? 'bg-white/20' : 'bg-slate-100 text-[#64748B]'}`}>
                  {c.nb_articles}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="font-display font-bold text-sm text-[#0F172A] mb-2.5">{t('Marques', 'الماركات')}</h3>
        <select
          value={marqueParam}
          onChange={(e) => updateFilter('marque', e.target.value)}
          className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-[#E2E8F0] bg-white focus:outline-none focus:border-[#1D4ED8]"
        >
          <option value="all">{t('Toutes les marques', 'جميع الماركات')}</option>
          {marques.map((m) => (
            <option key={m.id} value={m.slug}>
              {m.nom} ({m.nb_articles})
            </option>
          ))}
        </select>
      </div>

      <div>
        <h3 className="font-display font-bold text-sm text-[#0F172A] mb-2.5">{t('Prix (DH)', 'التمن (درهم)')}</h3>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder={t('Min DH', 'أقل تمن')}
            value={minPrice}
            onChange={(e) => updateFilter('min_price', e.target.value)}
            className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#E2E8F0]"
          />
          <input
            type="number"
            placeholder={t('Max DH', 'أعلى تمن')}
            value={maxPrice}
            onChange={(e) => updateFilter('max_price', e.target.value)}
            className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#E2E8F0]"
          />
        </div>
      </div>

      <label className="flex items-center gap-2.5 text-xs font-semibold text-[#0F172A] cursor-pointer">
        <input
          type="checkbox"
          checked={inStock}
          onChange={(e) => updateFilter('in_stock', e.target.checked ? '1' : false)}
          className="rounded accent-[#1D4ED8] w-4 h-4"
        />
        {t('En stock uniquement', 'المتوفر فالستوك فقط')}
      </label>
    </div>
  );

  return (
    <div className="bp-container py-6">
      <nav className="text-xs text-[#64748B] flex items-center gap-2 mb-4">
        <Link to="/" className="hover:text-[#1D4ED8]">{t('Accueil', 'الرئيسية')}</Link>
        <span>/</span>
        <Link to="/boutique" className="hover:text-[#1D4ED8]">{t('Boutique', 'المتجر')}</Link>
        {currentCategorie && (
          <>
            <span>/</span>
            <span className="font-semibold text-[#0F172A]">{getCatLabel(currentCategorie, currentCategorie.libelle, lang)}</span>
          </>
        )}
      </nav>

      <div className="bg-white rounded-xl border border-[#EAECEF] p-5 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl text-[#0F172A]">{pageTitle}</h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            {pagination.total} {t(`produit${pagination.total > 1 ? 's' : ''}`, 'منتوج')}
            {q ? ` — « ${q} »` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setMobileFilters(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E2E8F0] text-xs font-bold bg-white"
          >
            <SlidersHorizontal className="w-4 h-4" /> {t('Filtres', 'الفلتر')}
          </button>

          <select
            value={sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-[#E2E8F0] bg-white text-xs font-semibold text-[#0F172A] focus:outline-none"
          >
            <option value="featured">{t('Tri par défaut', 'الترتيب الافتراضي')}</option>
            <option value="popular">{t('Meilleures ventes', 'الأكثر مبيعا')}</option>
            <option value="newest">{t('Nouveautés', 'الجديد')}</option>
            <option value="price_asc">{t('Tarif croissant', 'التمن: من الأرخص للأغلى')}</option>
            <option value="price_desc">{t('Tarif décroissant', 'التمن: من الأغلى للأرخص')}</option>
            <option value="name_asc">{t('Nom A → Z', 'الاسم أ ← ي')}</option>
          </select>

          <div className="inline-flex border border-[#E2E8F0] rounded-lg overflow-hidden bg-white">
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <aside className="hidden lg:block lg:col-span-3 xl:col-span-2">
          <div className="bg-white rounded-xl border border-[#EAECEF] p-4 sticky top-28">
            {SidebarContent}
          </div>
        </aside>

        <div className="lg:col-span-9 xl:col-span-10">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl border border-[#EAECEF] h-80 animate-pulse" />
              ))}
            </div>
          ) : produits.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#EAECEF] p-12 text-center">
              <p className="font-display font-bold text-lg text-[#0F172A]">{t('Aucun produit trouvé', 'ما لقينا حتى منتوج')}</p>
              <p className="text-sm text-[#64748B] mt-1 mb-5">{t('Essayez de modifier vos filtres ou votre recherche.', 'جرب تبدل الفلتر أو البحث.')}</p>
              <Link to="/boutique" className="inline-flex px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-bold">
                {t('Voir tous les produits', 'شوف جميع المنتوجات')}
              </Link>
            </div>
          ) : (
            <>
              <div
                className={
                  view === 'grid'
                    ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4'
                    : 'flex flex-col gap-4'
                }
              >
                {produits.map((prod) => (
                  <ProductCard key={prod.id} article={prod} view={view} />
                ))}
              </div>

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
                    className="px-3.5 py-2 rounded-lg border border-[#E2E8F0] bg-white disabled:opacity-40 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4 rtl-flip" /> {t('Précédent', 'السابق')}
                  </button>
                  <span className="px-4 py-2 text-xs font-bold text-[#0F172A]">
                    {t('Page', 'الصفحة')} {pagination.page} / {pagination.totalPages}
                  </span>
                  <button
                    disabled={page >= pagination.totalPages}
                    onClick={() => {
                      const next = new URLSearchParams(searchParams);
                      next.set('page', String(page + 1));
                      setSearchParams(next);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-3.5 py-2 rounded-lg border border-[#E2E8F0] bg-white disabled:opacity-40 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    {t('Suivant', 'التالي')} <ChevronRight className="w-4 h-4 rtl-flip" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {mobileFilters && (
        <div className="fixed inset-0 z-[75] flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileFilters(false)} />
          <div className="relative w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-5 z-10">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#EAECEF]">
              <span className="font-display font-bold text-base">{t('Filtres', 'الفلتر')}</span>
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
