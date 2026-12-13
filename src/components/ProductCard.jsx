import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, GitCompareArrows, ShoppingBag } from 'lucide-react';
import ProductVisual from './ProductVisual';
import { useStore } from '../context/StoreContext';
import { getCatLabel, getProductDesc } from '../i18n/darija';

export default function ProductCard({ article, view = 'grid' }) {
  const { addToCart, toggleWishlist, wishlist, toggleCompare, compareList, setQuickViewArticle, lang, t, formatPrice } = useStore();
  const inWishlist = wishlist.some((i) => i.id === article.id);
  const inCompare = compareList.some((i) => i.id === article.id);
  const inStock = Number(article.stock_reel) > 0;
  const catLabel = getCatLabel(article.famille_id, article.famille_libelle, lang);

  if (view === 'list') {
    return (
      <div className="group bg-white rounded-xl border border-[#EAECEF] hover:border-[#1D4ED8]/35 hover:shadow-md transition-all p-4 flex flex-col sm:flex-row gap-5 items-center">
        <Link to={`/produit/${article.slug}`} className="w-full sm:w-48 aspect-[4/3] rounded-lg overflow-hidden shrink-0">
          <ProductVisual article={article} className="w-full h-full" />
        </Link>
        <div className="flex-1 min-w-0">
          <Link to={`/categorie/${article.famille_slug}`} className="text-xs font-medium text-[#64748B] hover:text-[#1D4ED8]">
            {catLabel}
          </Link>
          <Link to={`/produit/${article.slug}`} className="block font-display font-bold text-base text-[#0F172A] hover:text-[#1D4ED8] mt-0.5">
            {article.libelle}
          </Link>
          <p className="text-xs text-[#64748B] mt-1.5 line-clamp-2">{getProductDesc(article, lang)}</p>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-lg font-extrabold text-[#1D4ED8]">{formatPrice(article.prix_vente)}</span>
            {article.prix_ancien && (
              <span className="text-xs text-[#94A3B8] line-through">{formatPrice(article.prix_ancien)}</span>
            )}
          </div>
        </div>
        <div className="flex sm:flex-col gap-2 w-full sm:w-auto shrink-0">
          <button
            onClick={() => addToCart(article, 1)}
            disabled={!inStock}
            className="flex-1 sm:w-44 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-slate-200 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            {inStock ? t('Ajouter au panier', 'زيد للسلة') : t('Rupture', 'سالا')}
          </button>
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => setQuickViewArticle(article)}
              title={t('Aperçu rapide', 'نظرة سريعة')}
              className="p-2 rounded-lg border border-[#EAECEF] text-[#64748B] hover:text-[#1D4ED8] cursor-pointer"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={() => toggleWishlist(article)}
              title={t('Favoris', 'المفضلة')}
              className={`p-2 rounded-lg border cursor-pointer ${
                inWishlist ? 'border-[#E11D48] text-[#E11D48]' : 'border-[#EAECEF] text-[#64748B]'
              }`}
            >
              <Heart className="w-4 h-4" fill={inWishlist ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group bg-white rounded-xl border border-[#EAECEF] hover:border-[#1D4ED8]/30 hover:shadow-lg transition-all duration-200 flex flex-col overflow-hidden relative">
      {article.is_prix_technicien ? (
        <span className="absolute top-3 start-3 z-10 px-2 py-0.5 rounded-md text-[10.5px] font-extrabold bg-[#059669] text-white shadow-xs">
          {t('Prix Pro', 'ثمن التقني')} {article.discount_percent > 0 ? `(-${article.discount_percent}%)` : ''}
        </span>
      ) : article.discount_percent > 0 ? (
        <span className="absolute top-3 start-3 z-10 px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#E11D48] text-white" dir="ltr">
          -{article.discount_percent}%
        </span>
      ) : null}

      <div className="absolute top-3 end-3 z-10 flex flex-col gap-1.5 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => toggleWishlist(article)}
          title={t('Ajouter aux favoris', 'زيد للمفضلة')}
          className={`w-8 h-8 rounded-full bg-white shadow-sm border border-[#EAECEF] flex items-center justify-center transition-colors cursor-pointer ${
            inWishlist ? 'text-[#E11D48]' : 'text-[#64748B] hover:text-[#E11D48]'
          }`}
        >
          <Heart className="w-3.5 h-3.5" fill={inWishlist ? 'currentColor' : 'none'} />
        </button>
        <button
          onClick={() => setQuickViewArticle(article)}
          title={t('Aperçu rapide', 'نظرة سريعة')}
          className="w-8 h-8 rounded-full bg-white shadow-sm border border-[#EAECEF] flex items-center justify-center text-[#64748B] hover:text-[#1D4ED8] transition-colors cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => toggleCompare(article)}
          title={t('Comparer', 'قارن')}
          className={`w-8 h-8 rounded-full bg-white shadow-sm border border-[#EAECEF] flex items-center justify-center transition-colors cursor-pointer ${
            inCompare ? 'text-[#0284C7]' : 'text-[#64748B] hover:text-[#1D4ED8]'
          }`}
        >
          <GitCompareArrows className="w-3.5 h-3.5" />
        </button>
      </div>

      <Link to={`/produit/${article.slug}`} className="block w-full overflow-hidden">
        <ProductVisual article={article} className="w-full aspect-[4/3]" />
      </Link>

      <div className="p-3.5 sm:p-4 flex-1 flex flex-col">
        <Link
          to={`/categorie/${article.famille_slug}`}
          className="text-[11px] font-medium text-[#64748B] hover:text-[#1D4ED8] truncate mb-1"
        >
          {catLabel}
        </Link>

        <Link
          to={`/produit/${article.slug}`}
          className="font-display font-semibold text-sm text-[#1E293B] hover:text-[#1D4ED8] line-clamp-2 min-h-[2.5rem] transition-colors"
        >
          {article.libelle}
        </Link>

        <div className="mt-auto pt-3 flex items-baseline gap-2">
          <span className="text-base font-extrabold text-[#1D4ED8]">{formatPrice(article.prix_vente)}</span>
          {article.prix_ancien && (
            <span className="text-xs text-[#94A3B8] line-through">{formatPrice(article.prix_ancien)}</span>
          )}
        </div>

        <button
          onClick={() => addToCart(article, 1)}
          disabled={!inStock}
          className="mt-3 w-full py-2.5 px-3 rounded-lg bg-[#F1F5F9] hover:bg-[#1D4ED8] text-[#0F172A] hover:text-white disabled:bg-slate-100 disabled:text-slate-400 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          {inStock ? t('Ajouter au panier', 'زيد للسلة') : t('Rupture de stock', 'سالا من الستوك')}
        </button>
      </div>
    </div>
  );
}
