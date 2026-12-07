import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, ShoppingBag, CheckCircle2, ArrowRight, Plus, Minus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getCatLabel, getProductDesc } from '../i18n/darija';
import ProductVisual from './ProductVisual';

export default function QuickViewModal() {
  const { quickViewArticle, setQuickViewArticle, addToCart, lang, t, formatPrice } = useStore();
  const [qty, setQty] = useState(1);

  if (!quickViewArticle) return null;
  const article = quickViewArticle;
  const inStock = Number(article.stock_reel) > 0;

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setQuickViewArticle(null)} />
      <div className="relative bg-white rounded-3xl max-w-3xl w-full shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2 z-10">
        <button
          onClick={() => setQuickViewArticle(null)}
          className="absolute top-3 end-3 z-20 w-9 h-9 rounded-full bg-white/90 shadow flex items-center justify-center text-[#0F172A] hover:text-[#E11D48] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <ProductVisual article={article} className="h-64 md:h-full min-h-[280px]" />

        <div className="p-6 flex flex-col">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
            {getCatLabel(article.famille_id, article.famille_libelle, lang)}
          </span>
          <h3 className="font-display font-extrabold text-xl text-[#0B132B] mt-1">{article.libelle}</h3>
          <div className="text-xs text-[#64748B] mt-1">
            {t('Marque :', 'الماركة :')} <strong className="text-[#0F172A]">{article.marque_nom}</strong> • {t('Réf :', 'المرجع :')} {article.code}
          </div>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-2xl font-extrabold text-[#1D4ED8]">{formatPrice(article.prix_vente)}</span>
            {article.prix_ancien && (
              <span className="text-sm text-[#94A3B8] line-through">{formatPrice(article.prix_ancien)}</span>
            )}
          </div>

          <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#10B981]">
            <CheckCircle2 className="w-4 h-4" />
            {inStock
              ? t(`En stock (${article.stock_reel} disponibles) • Paiement à la livraison`, `متوفر فالستوك (${article.stock_reel}) • الخلاص عند الاستلام`)
              : t('Rupture de stock', 'سالا من الستوك')}
          </div>

          <p className="text-sm text-[#475569] mt-4 leading-relaxed line-clamp-4">{getProductDesc(article, lang)}</p>

          <div className="mt-auto pt-6 space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#CBD5E1] rounded-xl">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-2.5 cursor-pointer">
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-3 text-sm font-bold">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(99, q + 1))} className="p-2.5 cursor-pointer">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={() => {
                  addToCart(article, qty);
                  setQuickViewArticle(null);
                }}
                disabled={!inStock}
                className="flex-1 py-3 px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                {t('Ajouter au panier', 'زيد للسلة')}
              </button>
            </div>
            <Link
              to={`/produit/${article.slug}`}
              onClick={() => setQuickViewArticle(null)}
              className="w-full py-2.5 rounded-xl border border-[#E2E8F0] hover:border-[#1D4ED8] text-center text-sm font-semibold text-[#0F172A] flex items-center justify-center gap-1.5"
            >
              {t('Voir la fiche produit & Commander', 'شوف تفاصيل المنتوج وطلب دابا')} <ArrowRight className="w-4 h-4 rtl-flip" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
