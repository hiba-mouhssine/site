import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, GitCompareArrows, ShoppingBag, CheckCircle2, AlertCircle } from 'lucide-react';
import ProductVisual from './ProductVisual';
import { formatDH, useStore } from '../context/StoreContext';

export default function ProductCard({ article, view = 'grid' }) {
  const { addToCart, toggleWishlist, wishlist, toggleCompare, compareList, setQuickViewArticle } = useStore();
  const inWishlist = wishlist.some((i) => i.id === article.id);
  const inCompare = compareList.some((i) => i.id === article.id);
  const inStock = Number(article.stock_reel) > 0;

  if (view === 'list') {
    return (
      <div className="group bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#1D4ED8]/40 hover:shadow-lg transition-all p-4 flex flex-col sm:flex-row gap-5 items-center">
        <Link to={`/article/${article.slug}`} className="w-full sm:w-48 h-40 rounded-xl overflow-hidden shrink-0">
          <ProductVisual article={article} className="w-full h-full" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <Link
              to={`/famille/${article.famille_slug}`}
              className="text-[11px] font-semibold uppercase tracking-wide text-[#1D4ED8] bg-[#EFF6FF] px-2.5 py-0.5 rounded-full"
            >
              {article.famille_libelle}
            </Link>
            {article.discount_percent > 0 && (
              <span className="text-[11px] font-bold text-white bg-[#E11D48] px-2 py-0.5 rounded-full">
                -{article.discount_percent}%
              </span>
            )}
            <span className="text-xs text-[#64748B]">Réf: {article.code}</span>
          </div>
          <Link to={`/article/${article.slug}`} className="block font-display font-bold text-base text-[#0F172A] hover:text-[#1D4ED8] transition-colors">
            {article.libelle}
          </Link>
          <p className="text-sm text-[#475569] mt-1 line-clamp-2">{article.description}</p>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-extrabold text-[#1D4ED8]">{formatDH(article.prix_vente)}</span>
              {article.prix_ancien && (
                <span className="text-sm text-[#94A3B8] line-through">{formatDH(article.prix_ancien)}</span>
              )}
            </div>
            <span className={`inline-flex items-center gap-1 text-xs font-semibold ${inStock ? 'text-[#10B981]' : 'text-[#E11D48]'}`}>
              {inStock ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
              {inStock ? `En stock (${article.stock_reel})` : 'Rupture'}
            </span>
          </div>
        </div>
        <div className="flex sm:flex-col gap-2 w-full sm:w-auto shrink-0">
          <button
            onClick={() => addToCart(article, 1)}
            disabled={!inStock}
            className="flex-1 sm:w-44 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-slate-300 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            Ajouter au panier
          </button>
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => setQuickViewArticle(article)}
              title="Aperçu rapide"
              className="p-2.5 rounded-xl border border-[#E2E8F0] hover:border-[#1D4ED8] text-[#475569] hover:text-[#1D4ED8] transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={() => toggleWishlist(article)}
              title="Favoris"
              className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                inWishlist ? 'border-[#E11D48] bg-[#FFF1F2] text-[#E11D48]' : 'border-[#E2E8F0] text-[#475569] hover:text-[#E11D48]'
              }`}
            >
              <Heart className="w-4 h-4" fill={inWishlist ? 'currentColor' : 'none'} />
            </button>
            <button
              onClick={() => toggleCompare(article)}
              title="Comparer"
              className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                inCompare ? 'border-[#06B6D4] bg-[#ECFEFF] text-[#0284C7]' : 'border-[#E2E8F0] text-[#475569] hover:text-[#1D4ED8]'
              }`}
            >
              <GitCompareArrows className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#1D4ED8]/40 hover:shadow-xl hover:shadow-blue-950/5 transition-all duration-200 flex flex-col overflow-hidden relative">
      {/* Badges haut gauche */}
      <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1 pointer-events-none">
        {article.discount_percent > 0 && (
          <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-[#E11D48] text-white shadow-sm">
            -{article.discount_percent}%
          </span>
        )}
        {article.is_pack && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#0B132B] text-[#22D3EE] uppercase tracking-wide">
            Pack
          </span>
        )}
      </div>

      {/* Actions rapides haut droite */}
      <div className="absolute top-2.5 right-2.5 z-10 flex flex-col gap-1.5 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => toggleWishlist(article)}
          title="Ajouter aux favoris"
          className={`w-8 h-8 rounded-full shadow-md flex items-center justify-center transition-colors cursor-pointer ${
            inWishlist ? 'bg-[#E11D48] text-white' : 'bg-white text-[#475569] hover:text-[#E11D48]'
          }`}
        >
          <Heart className="w-4 h-4" fill={inWishlist ? 'currentColor' : 'none'} />
        </button>
        <button
          onClick={() => setQuickViewArticle(article)}
          title="Aperçu rapide"
          className="w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center text-[#475569] hover:text-[#1D4ED8] transition-colors cursor-pointer"
        >
          <Eye className="w-4 h-4" />
        </button>
        <button
          onClick={() => toggleCompare(article)}
          title="Comparer"
          className={`w-8 h-8 rounded-full shadow-md flex items-center justify-center transition-colors cursor-pointer ${
            inCompare ? 'bg-[#06B6D4] text-white' : 'bg-white text-[#475569] hover:text-[#1D4ED8]'
          }`}
        >
          <GitCompareArrows className="w-4 h-4" />
        </button>
      </div>

      {/* Visuel */}
      <Link to={`/article/${article.slug}`} className="block border-b border-[#F1F5F9]">
        <ProductVisual article={article} className="h-44 sm:h-48 w-full" />
      </Link>

      {/* Infos */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col">
        <Link
          to={`/famille/${article.famille_slug}`}
          className="text-[11px] font-semibold text-[#0284C7] hover:underline truncate mb-1"
        >
          {article.famille_libelle}
        </Link>

        <Link
          to={`/article/${article.slug}`}
          className="font-display font-bold text-sm text-[#0F172A] hover:text-[#1D4ED8] line-clamp-2 min-h-[2.5rem] transition-colors"
        >
          {article.libelle}
        </Link>

        <div className="mt-2 flex items-center justify-between text-xs">
          <span className={`inline-flex items-center gap-1 font-semibold ${inStock ? 'text-[#10B981]' : 'text-[#E11D48]'}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${inStock ? 'bg-[#10B981]' : 'bg-[#E11D48]'}`} />
            {inStock ? 'En stock' : 'Rupture'}
          </span>
          <span className="text-[#94A3B8] font-mono text-[10px]">{article.code}</span>
        </div>

        <div className="mt-auto pt-3 flex items-baseline gap-2">
          <span className="text-lg font-extrabold text-[#1D4ED8]">{formatDH(article.prix_vente)}</span>
          {article.prix_ancien && (
            <span className="text-xs text-[#94A3B8] line-through">{formatDH(article.prix_ancien)}</span>
          )}
        </div>

        <button
          onClick={() => addToCart(article, 1)}
          disabled={!inStock}
          className="mt-3 w-full py-2.5 px-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          {inStock ? 'Ajouter au panier' : 'Indisponible'}
        </button>
      </div>
    </div>
  );
}

