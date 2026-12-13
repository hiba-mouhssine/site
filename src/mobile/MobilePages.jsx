import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  X,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ShoppingBag,
  Heart,
  GitCompareArrows,
  CheckCircle2,
  MessageCircle,
  Truck,
  ShieldCheck,
  Star,
  Plus,
  Minus,
  Trash2,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getCatLabel, getProductDesc, getSpecKeyLabel, getUnivTitle } from '../i18n/darija';
import ProductVisual from '../components/ProductVisual';
import MobileProductCard from './MobileProductCard';
import { useProductSchema } from '../components/SeoHead';
import OrderDocumentModal from '../components/OrderDocumentModal';

export function MobileCategoriesPage() {
  const { familles, univers, lang, t, formatPrice } = useStore();
  const [selectedUnivers, setSelectedUnivers] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(
    () =>
      familles.filter((c) => {
        const matchU = selectedUnivers === 'all' || c.groupe_univers === selectedUnivers;
        const lbl = getCatLabel(c, c.libelle, lang);
        const matchQ =
          !search.trim() ||
          lbl.toLowerCase().includes(search.toLowerCase()) ||
          c.libelle.toLowerCase().includes(search.toLowerCase());
        return matchU && matchQ;
      }),
    [familles, selectedUnivers, search, lang]
  );

  return (
    <div className="w-full max-w-full min-w-0 overflow-x-hidden px-3 py-4 space-y-3.5">
      <div className="bg-white rounded-2xl border border-[#EAECEF] p-3.5 space-y-3">
        <div>
          <h1 className="font-display font-extrabold text-lg text-[#0F172A]">
            {t(`Nos Catégories (${familles.length})`, `الأصناف ديالنا (${familles.length})`)}
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            {t('Téléphones, chargeurs rapides & accessoires certifiés.', 'تصفح جميع الأصناف ديال التيليفونات والأكسسوارات.')}
          </p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#94A3B8] absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('Chercher une catégorie...', 'قلب على شي صنف...')}
            className="w-full ps-9 pe-3 py-2 rounded-xl border border-[#E2E8F0] bg-[#F7F8FA] text-xs focus:outline-none focus:border-[#1D4ED8]"
          />
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setSelectedUnivers('all')}
          className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer ${
            selectedUnivers === 'all' ? 'bg-[#1D4ED8] text-white' : 'bg-white border border-[#E2E8F0] text-[#334155]'
          }`}
        >
          {t(`Toutes (${familles.length})`, `الكل (${familles.length})`)}
        </button>
        {Object.entries(univers).map(([key]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSelectedUnivers(key)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer ${
              selectedUnivers === key ? 'bg-[#1D4ED8] text-white' : 'bg-white border border-[#E2E8F0] text-[#334155]'
            }`}
          >
            {getUnivTitle(key, univers, lang)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {filtered.map((cat) => {
          const imgSrc = cat.image_url || '/images-articles/adaptateur_chargeur_rapide_67w.webp';
          const isWhiteV2 = imgSrc.includes('images-articles-v2') || imgSrc.includes('images-services');
          return (
            <Link
              key={cat.id}
              to={`/categorie/${cat.slug}`}
              className="bg-white rounded-xl border border-[#EAECEF] overflow-hidden flex flex-col justify-between shadow-2xs min-w-0"
            >
              <div className={`w-full aspect-[16/10] overflow-hidden ${isWhiteV2 ? 'bg-white' : 'bg-[#ECEFF3]'}`}>
                <img
                  src={imgSrc}
                  alt={getCatLabel(cat, cat.libelle, lang)}
                  width={240}
                  height={150}
                  className={`w-full h-full object-center block ${isWhiteV2 ? 'object-contain p-1' : 'object-cover'}`}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="p-2.5 flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="text-[12.5px] font-bold text-[#0F172A] leading-snug line-clamp-2">
                    {getCatLabel(cat, cat.libelle, lang)}
                  </h2>
                  <p className="text-[10.5px] text-[#64748B] mt-1">
                    {cat.nb_articles} {t('produits', 'منتوج')}
                  </p>
                </div>
                <div className="mt-2 pt-2 border-t border-[#F1F5F9] flex items-center justify-between text-[11px] font-extrabold">
                  <span className="text-[#0F172A]">
                    {t('Dès', 'من')} {formatPrice(cat.prix_min)}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#1D4ED8] rtl-flip shrink-0" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function MobileShopPage({ mode = 'shop' }) {
  const { familles, marques, univers, lang, t, techToken, techAuthHeaders } = useStore();
  const { slug: categorieSlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [produits, setProduits] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [catFilterText, setCatFilterText] = useState('');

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

  const [draftMarque, setDraftMarque] = useState(marqueParam);
  const [draftMin, setDraftMin] = useState(minPrice);
  const [draftMax, setDraftMax] = useState(maxPrice);
  const [draftStock, setDraftStock] = useState(inStock);

  useEffect(() => {
    if (filtersOpen) {
      setDraftMarque(marqueParam);
      setDraftMin(minPrice);
      setDraftMax(maxPrice);
      setDraftStock(inStock);
    }
  }, [filtersOpen, marqueParam, minPrice, maxPrice, inStock]);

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

  const applyDrawerFilters = () => {
    const next = new URLSearchParams(searchParams);
    if (draftMarque && draftMarque !== 'all') next.set('marque', draftMarque);
    else next.delete('marque');
    if (draftMin) next.set('min_price', draftMin);
    else next.delete('min_price');
    if (draftMax) next.set('max_price', draftMax);
    else next.delete('max_price');
    if (draftStock) next.set('in_stock', '1');
    else next.delete('in_stock');
    next.set('page', '1');
    setSearchParams(next);
    setFiltersOpen(false);
  };

  const resetDrawerFilters = () => {
    setDraftMarque('all');
    setDraftMin('');
    setDraftMax('');
    setDraftStock(false);
    setSearchParams({});
    setFiltersOpen(false);
  };

  const activeFilterCount =
    (marqueParam !== 'all' ? 1 : 0) + (minPrice ? 1 : 0) + (maxPrice ? 1 : 0) + (inStock ? 1 : 0);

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

  return (
    <div className="w-full max-w-full min-w-0 overflow-x-hidden px-3 py-3 space-y-3">
      <nav className="text-[11px] text-[#64748B] flex items-center gap-1.5 flex-wrap">
        <Link to="/" className="hover:text-[#1D4ED8]">{t('Accueil', 'الرئيسية')}</Link>
        <span>/</span>
        <Link to="/boutique" className="hover:text-[#1D4ED8]">{t('Boutique', 'المتجر')}</Link>
        {currentCategorie && (
          <>
            <span>/</span>
            <span className="font-bold text-[#0F172A] truncate">
              {getCatLabel(currentCategorie, currentCategorie.libelle, lang)}
            </span>
          </>
        )}
      </nav>

      <div className="bg-white rounded-2xl border border-[#EAECEF] p-3.5">
        <h1 className="font-display font-extrabold text-lg text-[#0F172A] leading-snug">{pageTitle}</h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          {pagination.total} {t(`produit${pagination.total > 1 ? 's' : ''}`, 'منتوج')}
          {q ? ` — « ${q} »` : ''}
        </p>
      </div>

      {/* Puces catégories rapides */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
        <Link
          to="/boutique"
          className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap ${
            categorieParam === 'all' ? 'bg-[#0B132B] text-white' : 'bg-white border border-[#E2E8F0] text-[#334155]'
          }`}
        >
          {t('Toutes', 'الكل')}
        </Link>
        {familles.slice(0, 14).map((c) => {
          const active = currentCategorie?.id === c.id;
          return (
            <Link
              key={c.id}
              to={`/categorie/${c.slug}`}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap ${
                active ? 'bg-[#1D4ED8] text-white' : 'bg-white border border-[#E2E8F0] text-[#334155]'
              }`}
            >
              {getCatLabel(c, c.libelle, lang)}
            </Link>
          );
        })}
      </div>

      {/* Barre sticky Filtres + Tri 2 colonnes */}
      <div className="grid grid-cols-2 gap-2 sticky top-[104px] z-30 bg-[#F7F8FA] py-1">
        <button
          type="button"
          onClick={() => setFiltersOpen(true)}
          className="h-10 px-3 rounded-xl bg-white border border-[#CBD5E1] text-xs font-extrabold text-[#0F172A] flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#1D4ED8]" />
          <span>{t('Filtres', 'الفلتر')}</span>
          {activeFilterCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[#1D4ED8] text-white text-[10px] leading-none">
              {activeFilterCount}
            </span>
          )}
        </button>

        <select
          value={sort}
          onChange={(e) => updateFilter('sort', e.target.value)}
          className="h-10 px-2.5 rounded-xl bg-white border border-[#CBD5E1] text-xs font-bold text-[#0F172A] shadow-2xs focus:outline-none min-w-0"
        >
          <option value="featured">{t('Tri par défaut', 'الترتيب الافتراضي')}</option>
          <option value="popular">{t('Meilleures ventes', 'الأكثر مبيعا')}</option>
          <option value="newest">{t('Nouveautés', 'الجديد')}</option>
          <option value="price_asc">{t('Prix croissant', 'الأرخص للأغلى')}</option>
          <option value="price_desc">{t('Prix décroissant', 'الأغلى للأرخص')}</option>
          <option value="name_asc">{t('Nom A → Z', 'الاسم أ ← ي')}</option>
        </select>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-2.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-[#EAECEF] h-64 animate-pulse" />
          ))}
        </div>
      ) : produits.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#EAECEF] p-8 text-center space-y-3">
          <p className="font-display font-bold text-sm text-[#0F172A]">
            {t('Aucun produit trouvé', 'ما لقينا حتى منتوج')}
          </p>
          <button
            type="button"
            onClick={resetDrawerFilters}
            className="px-4 py-2 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
          >
            {t('Réinitialiser les filtres', 'رجع المتجر كامل')}
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            {produits.map((p) => (
              <MobileProductCard key={p.id} article={p} />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="pt-3 flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.set('page', String(page - 1));
                  setSearchParams(next);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white disabled:opacity-40 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 rtl-flip" /> {t('Précédent', 'السابق')}
              </button>
              <span className="text-xs font-extrabold text-[#0F172A]">
                {pagination.page} / {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.set('page', String(page + 1));
                  setSearchParams(next);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white disabled:opacity-40 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                {t('Suivant', 'التالي')} <ChevronRight className="w-4 h-4 rtl-flip" />
              </button>
            </div>
          )}
        </>
      )}

      {/* Tiroir Filtres Mobile dédié */}
      {filtersOpen && (
        <div className="fixed inset-0 z-[82] flex justify-center overflow-hidden">
          <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={() => setFiltersOpen(false)} />
          <div className="relative w-full sm:max-w-[430px] flex justify-start z-10 pointer-events-none">
            <div className="w-[86%] max-w-[330px] bg-white h-full flex flex-col pointer-events-auto shadow-2xl">
              <div className="px-4 py-3.5 border-b border-[#EAECEF] flex items-center justify-between">
                <span className="font-display font-extrabold text-sm text-[#0F172A]">
                  {t('Filtrer les produits', 'فلتر المنتوجات')}
                </span>
                <button type="button" onClick={() => setFiltersOpen(false)} className="p-1 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scroll p-4 space-y-5">
                <div>
                  <h3 className="text-xs font-extrabold text-[#0F172A] mb-2">
                    {t(`Catégories (${familles.length})`, `الأصناف (${familles.length})`)}
                  </h3>
                  <div className="relative mb-2">
                    <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute start-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={catFilterText}
                      onChange={(e) => setCatFilterText(e.target.value)}
                      placeholder={t('Chercher une catégorie...', 'قلب على صنف...')}
                      className="w-full ps-8 pe-3 py-2 text-xs rounded-lg border border-[#E2E8F0]"
                    />
                  </div>
                  <div className="max-h-52 overflow-y-auto custom-scroll space-y-1">
                    {visibleCategories.map((c) => {
                      const active = currentCategorie?.id === c.id;
                      return (
                        <Link
                          key={c.id}
                          to={`/categorie/${c.slug}`}
                          onClick={() => setFiltersOpen(false)}
                          className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs ${
                            active ? 'bg-[#1D4ED8] text-white font-bold' : 'text-[#334155] hover:bg-slate-100'
                          }`}
                        >
                          <span className="truncate pe-2">{getCatLabel(c, c.libelle, lang)}</span>
                          <span className={`text-[10px] px-1.5 rounded-full ${active ? 'bg-white/20' : 'bg-slate-100'}`}>
                            {c.nb_articles}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-extrabold text-[#0F172A] mb-2">{t('Marque', 'الماركة')}</h3>
                  <select
                    value={draftMarque}
                    onChange={(e) => setDraftMarque(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E2E8F0] bg-white"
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
                  <h3 className="text-xs font-extrabold text-[#0F172A] mb-2">{t('Prix (DH)', 'التمن (درهم)')}</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      placeholder={t('Min', 'أقل')}
                      value={draftMin}
                      onChange={(e) => setDraftMin(e.target.value)}
                      className="px-3 py-2 text-xs rounded-lg border border-[#E2E8F0]"
                    />
                    <input
                      type="number"
                      placeholder={t('Max', 'أعلى')}
                      value={draftMax}
                      onChange={(e) => setDraftMax(e.target.value)}
                      className="px-3 py-2 text-xs rounded-lg border border-[#E2E8F0]"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-xs font-bold text-[#0F172A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftStock}
                    onChange={(e) => setDraftStock(e.target.checked)}
                    className="w-4 h-4 accent-[#1D4ED8]"
                  />
                  {t('En stock uniquement', 'المتوفر فالستوك فقط')}
                </label>
              </div>

              <div className="p-3.5 border-t border-[#EAECEF] grid grid-cols-2 gap-2.5 bg-[#F8FAFC]">
                <button
                  type="button"
                  onClick={resetDrawerFilters}
                  className="py-2.5 rounded-xl border border-[#CBD5E1] bg-white text-xs font-bold text-[#334155] cursor-pointer"
                >
                  {t('Réinitialiser', 'مسح')}
                </button>
                <button
                  type="button"
                  onClick={applyDrawerFilters}
                  className="py-2.5 rounded-xl bg-[#1D4ED8] text-white text-xs font-extrabold cursor-pointer"
                >
                  {t('Appliquer', 'تطبيق')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function MobileProductPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, wishlist, toggleCompare, compareList, parametres, regions, notify, lang, isDarija, t, formatPrice, techToken, technicien, techAuthHeaders } = useStore();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [openSection, setOpenSection] = useState('specs');

  const [villes, setVilles] = useState([]);
  useProductSchema(data?.article);
  const [codForm, setCodForm] = useState({
    client_nom: '',
    client_telephone: '',
    region_id: '',
    ville_id: '',
    ville_nom: '',
    adresse: '',
  });
  const [submittingCod, setSubmittingCod] = useState(false);
  const [reviewForm, setReviewForm] = useState({ auteur_nom: '', note: 5, commentaire: '' });

  useEffect(() => {
    setLoading(true);
    fetch(`/api/articles/${encodeURIComponent(slug)}`, { headers: techAuthHeaders() })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, [slug, techToken]);

  useEffect(() => {
    if (technicien) {
      setCodForm((prev) => ({
        ...prev,
        client_nom: prev.client_nom || technicien.boutique_nom || technicien.nom || '',
        client_telephone: prev.client_telephone || technicien.telephone || '',
        ville_nom: prev.ville_nom || technicien.ville || 'Agadir',
        adresse: prev.adresse || technicien.adresse || '',
      }));
    }
  }, [technicien]);

  useEffect(() => {
    const url = codForm.region_id ? `/api/villes?region_id=${codForm.region_id}` : '/api/villes';
    fetch(url)
      .then((r) => r.json())
      .then((d) => setVilles(d.villes || []))
      .catch(() => {});
  }, [codForm.region_id]);

  if (loading) {
    return <div className="px-3 py-12 text-center text-xs text-[#64748B]">{t('Chargement du produit...', 'جاري التحميل...')}</div>;
  }

  if (!data?.article) {
    return (
      <div className="px-3 py-12 text-center space-y-3">
        <h1 className="font-display font-bold text-base text-[#0F172A]">{t('Produit introuvable', 'هاد المنتوج ما كاينش')}</h1>
        <Link to="/boutique" className="inline-block px-4 py-2 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold">
          {t('Retour à la boutique', 'رجع للمتجر')}
        </Link>
      </div>
    );
  }

  const { article: produit, avis = [], similaires = [] } = data;
  const inStock = Number(produit.stock_reel) > 0;
  const inWishlist = wishlist.some((i) => i.id === produit.id);
  const inCompare = compareList.some((i) => i.id === produit.id);
  const catLabel = getCatLabel(produit.famille_id, produit.famille_libelle, lang);

  const selectedVilleObj = villes.find((v) => String(v.id) === String(codForm.ville_id));
  const freeThreshold = Number(parametres.seuil_livraison_gratuite || 350);
  const subtotalExpress = produit.prix_vente * qty;
  const shippingExpress = subtotalExpress >= freeThreshold ? 0 : selectedVilleObj ? selectedVilleObj.tarif_livraison : 35;
  const totalExpress = subtotalExpress + shippingExpress;

  const waNum = (parametres.whatsapp || '212702911187').replace(/\D/g, '');
  const waText = isDarija
    ? `السلام عليكم BADRPHONE، بغيت نطلب : ${qty}x ${produit.libelle} (المرجع: ${produit.code}) بالتمن ${formatPrice(produit.prix_vente)}.`
    : `Bonjour BADRPHONE, je souhaite commander : ${qty}x ${produit.libelle} (Réf: ${produit.code}) au prix de ${formatPrice(produit.prix_vente)}.`;
  const waHref = `https://wa.me/${waNum}?text=${encodeURIComponent(waText)}`;

  const handleCodSubmit = async (e) => {
    e.preventDefault();
    setSubmittingCod(true);
    try {
      const res = await fetch('/api/commandes', {
        method: 'POST',
        headers: techAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          ...codForm,
          ville_nom: selectedVilleObj?.libelle || codForm.ville_nom,
          items: [{ article_id: produit.id, quantite: qty }],
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || t('Erreur lors de la commande', 'وقع مشكل فالطلبية'), 'error');
      } else {
        notify(t(`Commande ${json.commande.numero_commande} enregistrée !`, `تسجلات الطلبية ${json.commande.numero_commande}!`));
        navigate(`/suivi-commande?numero=${encodeURIComponent(json.commande.numero_commande)}&tel=${encodeURIComponent(codForm.client_telephone)}`);
      }
    } catch {
      notify(t('Erreur réseau', 'مشكل فالاتصال'), 'error');
    } finally {
      setSubmittingCod(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch(`/api/articles/${produit.id}/avis`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reviewForm),
    });
    if (res.ok) {
      const d = await res.json();
      setData((prev) => ({ ...prev, avis: d.avis }));
      setReviewForm({ auteur_nom: '', note: 5, commentaire: '' });
      notify(t('Merci ! Votre avis a été publié.', 'شكرا! التقييم ديالك تنشر.'));
    }
  };

  return (
    <div className="w-full max-w-full min-w-0 overflow-x-hidden px-3 py-3 pb-20 space-y-4">
      <nav className="text-[11px] text-[#64748B] flex items-center gap-1.5 flex-wrap">
        <Link to="/" className="hover:text-[#1D4ED8]">{t('Accueil', 'الرئيسية')}</Link>
        <span>/</span>
        <Link to={`/categorie/${produit.famille_slug}`} className="hover:text-[#1D4ED8]">{catLabel}</Link>
      </nav>

      {/* Galerie carrée 1:1 */}
      <div className="bg-white rounded-2xl border border-[#EAECEF] overflow-hidden relative">
        {produit.discount_percent > 0 && (
          <span className="absolute top-3 start-3 z-10 px-2 py-0.5 rounded bg-[#E11D48] text-white text-xs font-extrabold" dir="ltr">
            -{produit.discount_percent}%
          </span>
        )}
        <div className="absolute top-3 end-3 z-10 flex gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(produit)}
            aria-label={t('Ajouter aux favoris', 'زيد للمفضلة')}
            className={`w-8 h-8 rounded-full bg-white/95 shadow border border-[#EAECEF] flex items-center justify-center cursor-pointer ${
              inWishlist ? 'text-[#E11D48]' : 'text-[#475569]'
            }`}
          >
            <Heart className="w-4 h-4" fill={inWishlist ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(produit)}
            aria-label={t('Comparer ce produit', 'قارن هاد المنتوج')}
            className={`w-8 h-8 rounded-full bg-white/95 shadow border border-[#EAECEF] flex items-center justify-center cursor-pointer ${
              inCompare ? 'text-[#0284C7]' : 'text-[#475569]'
            }`}
          >
            <GitCompareArrows className="w-4 h-4" />
          </button>
        </div>
        <ProductVisual article={produit} className="w-full aspect-square" priority />
      </div>

      {/* Infos principales */}
      <div className="bg-white rounded-2xl border border-[#EAECEF] p-4 space-y-3">
        <Link to={`/categorie/${produit.famille_slug}`} className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
          {catLabel}
        </Link>
        <h1 className="font-display font-extrabold text-lg text-[#0F172A] leading-snug">{produit.libelle}</h1>

        <div className="flex items-baseline gap-2.5 flex-wrap">
          <span className="text-2xl font-extrabold text-[#1D4ED8]">{formatPrice(produit.prix_vente)}</span>
          {produit.prix_ancien && (
            <span className="text-sm text-[#94A3B8] line-through">{formatPrice(produit.prix_ancien)}</span>
          )}
          <span className={`ms-auto inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${inStock ? 'bg-[#ECFDF5] text-[#10B981]' : 'bg-[#FFF1F2] text-[#E11D48]'}`}>
            <CheckCircle2 className="w-3.5 h-3.5" />
            {inStock ? t(`En stock (${produit.stock_reel})`, `متوفر (${produit.stock_reel})`) : t('Rupture', 'سالا')}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
          <div className="p-2 rounded-lg bg-[#F7F8FA] border border-[#EAECEF]">
            <div className="text-[#64748B]">{t('Réf.', 'المرجع')}</div>
            <div className="font-mono font-bold text-[#0F172A] truncate">{produit.code}</div>
          </div>
          <div className="p-2 rounded-lg bg-[#F7F8FA] border border-[#EAECEF]">
            <div className="text-[#64748B]">{t('Marque', 'الماركة')}</div>
            <div className="font-bold text-[#1D4ED8] truncate">{produit.marque_nom}</div>
          </div>
          <div className="p-2 rounded-lg bg-[#F7F8FA] border border-[#EAECEF]">
            <div className="text-[#64748B]">{t('Catégorie', 'الصنف')}</div>
            <div className="font-bold text-[#0F172A] truncate">{catLabel}</div>
          </div>
        </div>

        <p className="text-xs text-[#475569] leading-relaxed">{getProductDesc(produit, lang)}</p>

        {/* Quantité + Ajout Panier + WhatsApp */}
        <div className="flex items-center gap-2 pt-1">
          <div className="inline-flex items-center border border-[#E2E8F0] rounded-xl bg-[#F7F8FA]">
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-2.5 cursor-pointer">
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-2.5 font-extrabold text-xs">{qty}</span>
            <button type="button" onClick={() => setQty((q) => Math.min(99, q + 1))} className="p-2.5 cursor-pointer">
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => addToCart(produit, qty)}
            disabled={!inStock}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#1D4ED8] disabled:bg-slate-300 text-white font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            {t('Ajouter au panier', 'زيد للسلة')}
          </button>
        </div>

        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          className="w-full py-2.5 px-4 rounded-xl bg-[#25D366] text-white font-extrabold text-xs inline-flex items-center justify-center gap-2"
        >
          <MessageCircle className="w-4 h-4" />
          {t('Commander sur WhatsApp', 'طلب عبر الواتساب')}
        </a>
      </div>

      {/* Formulaire COD Express Mobile 1 colonne */}
      <form onSubmit={handleCodSubmit} className="bg-white rounded-2xl border border-[#DBEAFE] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-[#1D4ED8]" />
            <h2 className="font-display font-extrabold text-xs text-[#0F172A]">
              {t('Commande rapide — Cash à la livraison', 'طلب سريع — الخلاص عند الاستلام')}
            </h2>
          </div>
          <span className="text-xs font-extrabold text-[#10B981] shrink-0">{formatPrice(totalExpress)}</span>
        </div>

        <div className="space-y-2.5">
          <input
            type="text"
            required
            placeholder={t('Nom complet *', 'السمية والكنية *')}
            value={codForm.client_nom}
            onChange={(e) => setCodForm({ ...codForm, client_nom: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-xs focus:outline-none focus:border-[#1D4ED8]"
          />
          <input
            type="tel"
            required
            placeholder={t('Téléphone (06... / 07...) *', 'نمرة التيليفون (06... / 07...) *')}
            value={codForm.client_telephone}
            onChange={(e) => setCodForm({ ...codForm, client_telephone: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-xs focus:outline-none focus:border-[#1D4ED8]"
          />
          <select
            value={codForm.region_id}
            onChange={(e) => setCodForm({ ...codForm, region_id: e.target.value, ville_id: '' })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-white text-xs"
          >
            <option value="">{t('Toutes les régions', 'جميع الجهات')}</option>
            {regions.map((r) => (
              <option key={r.id} value={r.id}>{r.libelle}</option>
            ))}
          </select>
          <select
            required
            value={codForm.ville_id}
            onChange={(e) => setCodForm({ ...codForm, ville_id: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-white text-xs"
          >
            <option value="">{t('Choisir votre ville *', 'ختار المدينة ديالك *')}</option>
            {villes.map((v) => (
              <option key={v.id} value={v.id}>
                {v.libelle} ({formatPrice(v.tarif_livraison)})
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder={t('Adresse de livraison *', 'العنوان الكامل *')}
            value={codForm.adresse}
            onChange={(e) => setCodForm({ ...codForm, adresse: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-xs focus:outline-none focus:border-[#1D4ED8]"
          />
        </div>

        <button
          type="submit"
          disabled={submittingCod || !inStock}
          className="w-full py-3 rounded-xl bg-[#0B132B] disabled:bg-slate-400 text-white font-extrabold text-xs cursor-pointer"
        >
          {submittingCod
            ? t('Enregistrement...', 'جاري التسجيل...')
            : t(`Confirmer la commande (${formatPrice(totalExpress)})`, `أكد الطلبية (${formatPrice(totalExpress)})`)}
        </button>
      </form>

      {/* 3 Accordéons WoodMart Mobile */}
      <div className="bg-white rounded-2xl border border-[#EAECEF] divide-y divide-[#F1F5F9]">
        <div>
          <button
            type="button"
            onClick={() => setOpenSection(openSection === 'specs' ? '' : 'specs')}
            className="w-full px-4 py-3.5 flex items-center justify-between text-xs font-extrabold text-[#0F172A] cursor-pointer"
          >
            <span>{t('Description & Caractéristiques', 'الوصف والمميزات')}</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${openSection === 'specs' ? 'rotate-180 text-[#1D4ED8]' : ''}`} />
          </button>
          {openSection === 'specs' && (
            <div className="px-4 pb-4 space-y-2 text-xs">
              {Object.entries(produit.specs || {}).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between p-2.5 rounded-lg bg-[#F7F8FA] border border-[#EAECEF]">
                  <span className="font-semibold text-[#64748B]">{getSpecKeyLabel(k, lang)}</span>
                  <span className="font-bold text-[#0F172A]">{k === 'famille' ? catLabel : String(v)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <button
            type="button"
            onClick={() => setOpenSection(openSection === 'livraison' ? '' : 'livraison')}
            className="w-full px-4 py-3.5 flex items-center justify-between text-xs font-extrabold text-[#0F172A] cursor-pointer"
          >
            <span>{t('Livraison 24h–72h & Retours 7 jours', 'التوصيل والاسترجاع')}</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${openSection === 'livraison' ? 'rotate-180 text-[#1D4ED8]' : ''}`} />
          </button>
          {openSection === 'livraison' && (
            <div className="px-4 pb-4 space-y-2.5 text-xs text-[#475569]">
              <div className="p-3 rounded-xl bg-[#F7F8FA] flex items-start gap-2">
                <Truck className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                <p>
                  {t(
                    `24h Casablanca (20 DH) • 24h–72h Maroc (35 DH, gratuite dès ${freeThreshold} DH).`,
                    `24 ساعة فالدار البيضاء (20 درهم) • 24–72 ساعة للمغرب كامل (35 درهم، فابور ابتداءً من ${freeThreshold} درهم).`
                  )}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F8FA] flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                <p>{t('Échange ou retour sous 7 jours dans l’emballage d’origine.', 'تقدر تبدل أو ترجع المنتوج فـ 7 أيام إلى بقى جديد فالكرتونة.')}</p>
              </div>
            </div>
          )}
        </div>

        <div>
          <button
            type="button"
            onClick={() => setOpenSection(openSection === 'avis' ? '' : 'avis')}
            className="w-full px-4 py-3.5 flex items-center justify-between text-xs font-extrabold text-[#0F172A] cursor-pointer"
          >
            <span>{t(`Avis clients (${avis.length})`, `آراء الكليان (${avis.length})`)}</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${openSection === 'avis' ? 'rotate-180 text-[#1D4ED8]' : ''}`} />
          </button>
          {openSection === 'avis' && (
            <div className="px-4 pb-4 space-y-3">
              {avis.length === 0 ? (
                <p className="text-xs text-[#64748B]">{t('Aucun avis pour le moment.', 'مازال ما كاين حتى تقييم.')}</p>
              ) : (
                avis.map((av) => (
                  <div key={av.id} className="p-3 rounded-xl bg-[#F7F8FA] border border-[#EAECEF]">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-[#0F172A]">{av.auteur_nom}</span>
                      <div className="flex text-amber-400">
                        {Array.from({ length: av.note }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="text-[11px] text-[#475569] mt-1">{av.commentaire}</p>
                  </div>
                ))
              )}

              <form onSubmit={handleReviewSubmit} className="p-3 rounded-xl bg-[#F7F8FA] space-y-2">
                <input
                  type="text"
                  required
                  placeholder={t('Votre nom', 'السمية ديالك')}
                  value={reviewForm.auteur_nom}
                  onChange={(e) => setReviewForm({ ...reviewForm, auteur_nom: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white text-xs"
                />
                <select
                  value={reviewForm.note}
                  onChange={(e) => setReviewForm({ ...reviewForm, note: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white text-xs"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{n} {t(`étoile${n > 1 ? 's' : ''}`, 'نجوم')}</option>
                  ))}
                </select>
                <textarea
                  required
                  rows={2}
                  placeholder={t('Votre avis...', 'التقييم ديالك...')}
                  value={reviewForm.commentaire}
                  onChange={(e) => setReviewForm({ ...reviewForm, commentaire: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white text-xs"
                />
                <button type="submit" className="w-full py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer">
                  {t('Publier', 'نشر الرأي')}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Produits similaires 2 colonnes */}
      {similaires.length > 0 && (
        <section>
          <h2 className="font-display font-extrabold text-sm text-[#0F172A] mb-2.5">
            {t('Produits similaires', 'منتوجات بحال هادا')}
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            {similaires.slice(0, 4).map((s) => (
              <MobileProductCard key={s.id} article={s} />
            ))}
          </div>
        </section>
      )}

      {/* Barre Sticky Ajout Panier au-dessus du dock flottant */}
      <div className="fixed bottom-[66px] inset-x-2.5 mx-auto max-w-[396px] z-30 bg-white/95 backdrop-blur-md border border-[#DBEAFE] shadow-lg rounded-2xl px-3 py-2 flex items-center justify-between gap-2">
        <img
          src={produit.image_url || '/images-articles/adaptateur_chargeur_rapide_67w.webp'}
          alt={produit.libelle}
          width={36}
          height={36}
          loading="lazy"
          decoding="async"
          className="w-9 h-9 rounded-lg object-cover bg-[#ECEFF3] shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="text-[10px] text-[#64748B] truncate">{produit.libelle}</div>
          <div className="text-xs font-extrabold text-[#1D4ED8]">{formatPrice(produit.prix_vente)}</div>
        </div>
        <button
          type="button"
          onClick={() => addToCart(produit, qty)}
          disabled={!inStock}
          className="px-3.5 py-2 rounded-xl bg-[#1D4ED8] disabled:bg-slate-300 text-white text-xs font-extrabold shrink-0 cursor-pointer"
        >
          {t('Ajouter', 'زيد للسلة')}
        </button>
      </div>
    </div>
  );
}

export function MobileCartPage() {
  const { cart, cartSummary, updateCartQty, removeFromCart, lang, t, formatPrice } = useStore();

  return (
    <div className="w-full max-w-full min-w-0 overflow-x-hidden px-3 py-4 space-y-4">
      <h1 className="font-display font-extrabold text-lg text-[#0F172A]">
        {t(`Mon Panier (${cartSummary.count})`, `السلة ديالي (${cartSummary.count})`)}
      </h1>

      <div className="rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] p-3 space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E40AF]">
          <Truck className="w-4 h-4 shrink-0" />
          {cartSummary.remainingForFree === 0 ? (
            <span className="text-[#10B981]">{t('Livraison gratuite débloquée !', 'مبروك! التوصيل فابور.')}</span>
          ) : (
            <span>
              {t('Plus que ', 'باقي غير ')} <strong>{formatPrice(cartSummary.remainingForFree)}</strong> {t('pour la livraison gratuite', 'للتوصيل فابور')}
            </span>
          )}
        </div>
        <div className="w-full h-1.5 rounded-full bg-white overflow-hidden">
          <div className="h-full bg-[#1D4ED8]" style={{ width: `${cartSummary.progressPct}%` }} />
        </div>
      </div>

      {cart.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#EAECEF] p-8 text-center space-y-3">
          <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-[#0F172A]">{t('Votre panier est vide', 'السلة ديالك خاوية')}</p>
          <Link to="/boutique" className="inline-flex px-4 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold">
            {t('Découvrir la boutique', 'دخل للمتجر')}
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-2.5">
            {cart.map((item) => (
              <div key={item.id} className="bg-white rounded-2xl border border-[#EAECEF] p-3 flex items-center gap-3">
                <Link to={`/produit/${item.slug}`} className="w-[68px] h-[68px] rounded-xl overflow-hidden shrink-0 border border-[#EAECEF]">
                  <ProductVisual article={item} className="w-full h-full" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/produit/${item.slug}`} className="text-xs font-bold text-[#0F172A] line-clamp-2">
                    {item.libelle}
                  </Link>
                  <div className="text-[10px] text-[#64748B] truncate mt-0.5">
                    {getCatLabel(item.famille_id, item.famille_libelle, lang)} • {item.code}
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#1D4ED8]">{formatPrice(item.prix_vente * item.qty)}</span>
                    <div className="flex items-center gap-1.5">
                      <div className="inline-flex items-center border border-[#E2E8F0] rounded-lg">
                        <button type="button" onClick={() => updateCartQty(item.id, item.qty - 1)} className="p-1.5 cursor-pointer">
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs font-bold">{item.qty}</span>
                        <button type="button" onClick={() => updateCartQty(item.id, item.qty + 1)} className="p-1.5 cursor-pointer">
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button type="button" onClick={() => removeFromCart(item.id)} className="p-1.5 text-slate-400 hover:text-[#E11D48] cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-[#EAECEF] p-4 space-y-3">
            <div className="flex justify-between text-xs">
              <span className="text-[#64748B]">{t('Sous-total', 'مجموع المنتوجات')}</span>
              <span className="font-bold">{formatPrice(cartSummary.subtotal)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#64748B]">{t('Livraison estimée', 'التوصيل')}</span>
              <span className="font-bold text-[#10B981]">
                {cartSummary.remainingForFree === 0 ? t('Gratuite', 'فابور') : t('20 à 35 DH', '20 حتى لـ 35 درهم')}
              </span>
            </div>
            <div className="pt-2.5 border-t border-[#EAECEF] flex justify-between items-baseline">
              <span className="font-extrabold text-sm text-[#0F172A]">{t('Total estimé', 'المجموع')}</span>
              <span className="text-lg font-extrabold text-[#1D4ED8]">{formatPrice(cartSummary.subtotal)}</span>
            </div>
            <Link
              to="/commander"
              className="w-full py-3 rounded-xl bg-[#1D4ED8] text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
            >
              {t('Valider ma commande', 'كمل الطلبية')} <ArrowRight className="w-4 h-4 rtl-flip" />
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

export function MobileCheckoutPage() {
  const { cart, cartSummary, clearCart, regions, parametres, notify, t, formatPrice, technicien, techAuthHeaders } = useStore();
  const [villes, setVilles] = useState([]);
  const [docModal, setDocModal] = useState(null);
  const [form, setForm] = useState({
    client_nom: '',
    client_telephone: '',
    client_email: '',
    region_id: '',
    ville_id: '',
    adresse: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (technicien) {
      setForm((prev) => ({
        ...prev,
        client_nom: prev.client_nom || technicien.boutique_nom || technicien.nom || '',
        client_telephone: prev.client_telephone || technicien.telephone || '',
        adresse: prev.adresse || technicien.adresse || '',
      }));
    }
  }, [technicien]);

  useEffect(() => {
    const url = form.region_id ? `/api/villes?region_id=${form.region_id}` : '/api/villes';
    fetch(url)
      .then((r) => r.json())
      .then((d) => setVilles(d.villes || []));
  }, [form.region_id]);

  const selectedVille = villes.find((v) => String(v.id) === String(form.ville_id));
  const freeThreshold = Number(parametres.seuil_livraison_gratuite || 350);
  const shipping = cartSummary.subtotal >= freeThreshold ? 0 : selectedVille ? selectedVille.tarif_livraison : 35;
  const total = cartSummary.subtotal + shipping;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/commandes', {
        method: 'POST',
        headers: techAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          ...form,
          ville_nom: selectedVille?.libelle || '',
          items: cart.map((i) => ({ article_id: i.id, quantite: i.qty })),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || t('Erreur validation commande', 'وقع مشكل فالتسجيل'), 'error');
      } else {
        setReceipt(json);
        clearCart();
        notify(t(`Commande ${json.commande.numero_commande} confirmée !`, `تأكدات الطلبية ${json.commande.numero_commande}!`));
      }
    } catch {
      notify(t('Erreur réseau', 'مشكل فالاتصال'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div className="px-3 py-6">
        <div className="bg-white rounded-2xl border border-[#EAECEF] p-5 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#ECFDF5] text-[#10B981] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h1 className="font-display font-extrabold text-base text-[#0F172A]">
            {t(`Merci ${receipt.commande.client_nom} !`, `شكرا ${receipt.commande.client_nom}!`)}
          </h1>
          <div className="inline-block px-3 py-1.5 rounded-lg bg-[#EFF6FF] font-mono font-extrabold text-[#1D4ED8] text-sm">
            {receipt.commande.numero_commande}
          </div>
          <p className="text-xs text-[#475569]">
            {receipt.commande.ville_nom} — {receipt.commande.adresse}
          </p>
          <div className="bg-[#F8FAFC] rounded-xl p-3 text-start text-xs space-y-1.5 border border-[#E2E8F0]">
            {receipt.lignes.map((l, idx) => (
              <div key={idx} className="flex justify-between gap-2">
                <span className="truncate">{l.quantite}x {l.libelle}</span>
                <span className="font-bold shrink-0">{formatPrice(l.sous_total)}</span>
              </div>
            ))}
            <div className="pt-2 border-t border-[#E2E8F0] flex justify-between font-extrabold">
              <span>{t('Total', 'المجموع')}</span>
              <span className="text-[#1D4ED8]">{formatPrice(receipt.commande.total)}</span>
            </div>
          </div>
          <div className="space-y-2">
            <a
              href={receipt.whatsapp_url}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3 rounded-xl bg-[#25D366] text-white font-extrabold text-xs flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> {t('Confirmer via WhatsApp', 'أكد فالواتساب')}
            </a>
            <Link
              to={`/suivi-commande?numero=${receipt.commande.numero_commande}`}
              className="block w-full py-3 rounded-xl bg-[#0B132B] text-white font-extrabold text-xs"
            >
              {t('Suivre ma commande', 'تبع الطلبية ديالي')}
            </Link>
            <button
              type="button"
              onClick={() => setDocModal({ order: { ...receipt.commande, lignes: receipt.lignes }, mode: 'facture' })}
              className="w-full py-3 rounded-xl bg-[#1D4ED8] text-white font-extrabold text-xs cursor-pointer"
            >
              {t('Facture / Bon de commande', 'فاتورة / وصل طلب')}
            </button>
          </div>
          {docModal && (
            <OrderDocumentModal
              order={docModal.order}
              initialMode={docModal.mode}
              onClose={() => setDocModal(null)}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-full min-w-0 overflow-x-hidden px-3 py-4 space-y-4">
      <h1 className="font-display font-extrabold text-lg text-[#0F172A]">
        {t('Validation de commande', 'تأكيد الطلبية')}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="bg-white rounded-2xl border border-[#EAECEF] p-4 space-y-2.5">
          <h2 className="font-display font-bold text-sm text-[#0F172A]">{t('Coordonnées', 'معلومات التوصيل')}</h2>
          <input
            type="text"
            required
            placeholder={t('Nom complet *', 'السمية والكنية *')}
            value={form.client_nom}
            onChange={(e) => setForm({ ...form, client_nom: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
          />
          <input
            type="tel"
            required
            placeholder={t('Téléphone (06... / 07...) *', 'نمرة التيليفون (06... / 07...) *')}
            value={form.client_telephone}
            onChange={(e) => setForm({ ...form, client_telephone: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
          />
          <select
            value={form.region_id}
            onChange={(e) => setForm({ ...form, region_id: e.target.value, ville_id: '' })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs bg-white"
          >
            <option value="">{t('Filtrer par région', 'ختار الجهة')}</option>
            {regions.map((r) => (
              <option key={r.id} value={r.id}>{r.libelle}</option>
            ))}
          </select>
          <select
            required
            value={form.ville_id}
            onChange={(e) => setForm({ ...form, ville_id: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs bg-white"
          >
            <option value="">{t('Sélectionner votre ville *', 'ختار المدينة ديالك *')}</option>
            {villes.map((v) => (
              <option key={v.id} value={v.id}>{v.libelle} — {formatPrice(v.tarif_livraison)}</option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder={t('Adresse complète *', 'العنوان الكامل *')}
            value={form.adresse}
            onChange={(e) => setForm({ ...form, adresse: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
          />
          <textarea
            rows={2}
            placeholder={t('Notes (optionnel)', 'ملاحظات (اختياري)')}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs"
          />
        </div>

        <div className="bg-white rounded-2xl border border-[#EAECEF] p-4 space-y-2.5 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-[#1E40AF]">
            <ShieldCheck className="w-4 h-4" /> {t('Paiement à la livraison (Cash)', 'الخلاص عند الاستلام')}
          </div>
          <div className="space-y-1 max-h-36 overflow-y-auto">
            {cart.map((i) => (
              <div key={i.id} className="flex justify-between gap-2 text-[#334155]">
                <span className="truncate">{i.qty}x {i.libelle}</span>
                <span className="font-bold shrink-0">{formatPrice(i.prix_vente * i.qty)}</span>
              </div>
            ))}
          </div>
          <div className="pt-2 border-t border-[#EAECEF] flex justify-between">
            <span className="text-[#64748B]">{t('Livraison', 'التوصيل')}</span>
            <span className="font-bold text-[#10B981]">{shipping === 0 ? t('Gratuite', 'فابور') : formatPrice(shipping)}</span>
          </div>
          <div className="flex justify-between items-baseline font-extrabold text-sm">
            <span>{t('Total à payer', 'المجموع')}</span>
            <span className="text-lg text-[#1D4ED8]">{formatPrice(total)}</span>
          </div>
          <button
            type="submit"
            disabled={submitting || cart.length === 0}
            className="w-full py-3 rounded-xl bg-[#1D4ED8] disabled:bg-slate-300 text-white font-extrabold text-xs cursor-pointer"
          >
            {submitting ? t('Confirmation...', 'جاري التأكيد...') : t(`Confirmer (${formatPrice(total)})`, `أكد الطلبية (${formatPrice(total)})`)}
          </button>
        </div>
      </form>
    </div>
  );
}

