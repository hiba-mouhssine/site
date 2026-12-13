import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import ProductVisual from '../components/ProductVisual';
import { useStore } from '../context/StoreContext';
import { getCatLabel } from '../i18n/darija';

export default function MobileProductCard({ article }) {
  const { addToCart, toggleWishlist, wishlist, lang, t, formatPrice } = useStore();
  const inWishlist = wishlist.some((i) => i.id === article.id);
  const inStock = Number(article.stock_reel) > 0;
  const catLabel = getCatLabel(article.famille_id, article.famille_libelle, lang);

  return (
    <div className="group bg-white rounded-xl border border-[#EAECEF] shadow-2xs overflow-hidden flex flex-col relative min-w-0">
      {/* Zone image carrée 1:1 façon WoodMart Mobile */}
      <div className="relative w-full aspect-square bg-[#ECEFF3] overflow-hidden">
        {article.is_prix_technicien ? (
          <span className="absolute top-2 start-2 z-10 px-1.5 py-0.5 rounded bg-[#059669] text-white text-[9.5px] font-extrabold leading-none">
            {t('Prix Pro', 'ثمن التقني')}
          </span>
        ) : article.discount_percent > 0 ? (
          <span
            className="absolute top-2 start-2 z-10 px-1.5 py-0.5 rounded bg-[#E11D48] text-white text-[10px] font-extrabold leading-none"
            dir="ltr"
          >
            -{article.discount_percent}%
          </span>
        ) : null}

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(article);
          }}
          aria-label={t('Ajouter aux favoris', 'زيد للمفضلة')}
          className={`absolute top-2 end-2 z-10 w-7 h-7 rounded-full bg-white/90 shadow-xs border border-[#EAECEF] flex items-center justify-center transition-colors cursor-pointer ${
            inWishlist ? 'text-[#E11D48]' : 'text-[#64748B]'
          }`}
        >
          <Heart className="w-3.5 h-3.5" fill={inWishlist ? 'currentColor' : 'none'} />
        </button>

        <Link to={`/produit/${article.slug}`} className="block w-full h-full">
          <ProductVisual article={article} className="w-full h-full" />
        </Link>

        {/* Indicateurs visuels WoodMart */}
        <div className="absolute bottom-1.5 inset-x-0 flex justify-center gap-1 pointer-events-none">
          <span className="w-2.5 h-1 rounded-full bg-[#1D4ED8]" />
          <span className="w-1 h-1 rounded-full bg-white/80 border border-slate-300" />
        </div>
      </div>

      {/* Infos produit compactes & structurées */}
      <div className="p-2.5 flex-1 flex flex-col">
        <Link
          to={`/categorie/${article.famille_slug}`}
          className="text-[10px] font-medium text-[#64748B] hover:text-[#1D4ED8] truncate mb-0.5"
        >
          {catLabel}
        </Link>

        <Link
          to={`/produit/${article.slug}`}
          className="text-[12.5px] font-bold text-[#0F172A] leading-snug line-clamp-2 min-h-[2.1rem] hover:text-[#1D4ED8]"
        >
          {article.libelle}
        </Link>

        <div className="mt-1.5 flex items-baseline gap-1.5 flex-wrap">
          <span className="text-[13.5px] font-extrabold text-[#1D4ED8]">
            {formatPrice(article.prix_vente)}
          </span>
          {article.prix_ancien && (
            <span className="text-[10.5px] text-[#94A3B8] line-through">
              {formatPrice(article.prix_ancien)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => addToCart(article, 1)}
          disabled={!inStock}
          className="mt-2.5 w-full h-8.5 rounded-lg bg-[#1D4ED8] active:bg-[#1E40AF] disabled:bg-slate-200 disabled:text-slate-400 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{inStock ? t('Ajouter au panier', 'زيد للسلة') : t('Rupture', 'سالا')}</span>
        </button>
      </div>
    </div>
  );
}

