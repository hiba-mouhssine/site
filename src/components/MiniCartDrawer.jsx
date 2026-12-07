import React from 'react';
import { Link } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, Truck, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getCatLabel } from '../i18n/darija';
import ProductVisual from './ProductVisual';

export default function MiniCartDrawer() {
  const { isCartOpen, setIsCartOpen, cart, cartSummary, updateCartQty, removeFromCart, lang, t, formatPrice } = useStore();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-[85] flex justify-end">
      <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={() => setIsCartOpen(false)} />

      <div className="relative w-full max-w-[430px] sm:max-w-md bg-white h-full shadow-2xl flex flex-col z-10">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#0B132B] text-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#22D3EE]" />
            <h3 className="font-display font-bold text-base">
              {t(`Mon Panier (${cartSummary.count})`, `السلة ديالي (${cartSummary.count})`)}
            </h3>
          </div>
          <button onClick={() => setIsCartOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-3 bg-[#EFF6FF] border-b border-[#DBEAFE]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1E40AF] mb-1.5">
            <Truck className="w-4 h-4 shrink-0" />
            {cartSummary.remainingForFree === 0 ? (
              <span className="text-[#10B981]">
                {t('Félicitations ! Vous bénéficiez de la livraison gratuite.', 'مبروك! عندك التوصيل فابور (مجاني).')}
              </span>
            ) : (
              <span>
                {t('Ajoutez encore ', 'زيد غير ')}
                <strong>{formatPrice(cartSummary.remainingForFree)}</strong>
                {t(' pour profiter de la livraison gratuite !', ' باش تستافد من التوصيل فابور!')}
              </span>
            )}
          </div>
          <div className="w-full h-2 rounded-full bg-white overflow-hidden">
            <div className="h-full bg-[#1D4ED8] transition-all duration-300" style={{ width: `${cartSummary.progressPct}%` }} />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scroll">
          {cart.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="font-display font-bold text-[#0F172A]">{t('Votre panier est vide', 'السلة ديالك خاوية')}</p>
              <p className="text-sm text-[#64748B] mt-1 mb-5">
                {t('Découvrez nos téléphones, chargeurs rapides et accessoires.', 'كتاشف التيليفونات والشارجورات والأكسسوارات ديالنا.')}
              </p>
              <Link
                to="/boutique"
                onClick={() => setIsCartOpen(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold"
              >
                {t('Explorer la boutique', 'دخل للمتجر')}
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="flex gap-3.5 pb-4 border-b border-[#F1F5F9]">
                <Link
                  to={`/produit/${item.slug}`}
                  onClick={() => setIsCartOpen(false)}
                  className="w-20 h-20 rounded-xl overflow-hidden border border-[#E2E8F0] shrink-0"
                >
                  <ProductVisual article={item} className="w-full h-full" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/produit/${item.slug}`}
                    onClick={() => setIsCartOpen(false)}
                    className="text-sm font-bold text-[#0F172A] hover:text-[#1D4ED8] line-clamp-2"
                  >
                    {item.libelle}
                  </Link>
                  <div className="text-xs text-[#64748B] mt-0.5">{getCatLabel(item.famille_id, item.famille_libelle, lang)}</div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#E2E8F0] rounded-lg">
                      <button onClick={() => updateCartQty(item.id, item.qty - 1)} className="p-1.5 text-[#475569] hover:text-[#1D4ED8] cursor-pointer">
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold">{item.qty}</span>
                      <button onClick={() => updateCartQty(item.id, item.qty + 1)} className="p-1.5 text-[#475569] hover:text-[#1D4ED8] cursor-pointer">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-extrabold text-[#1D4ED8]">{formatPrice(item.prix_vente * item.qty)}</span>
                      <button onClick={() => removeFromCart(item.id)} className="text-slate-400 hover:text-[#E11D48] cursor-pointer" title={t('Supprimer', 'حيد')}>
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 border-t border-[#E2E8F0] bg-[#F8FAFC] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#475569]">{t('Sous-total', 'المجموع')}</span>
              <span className="text-xl font-extrabold text-[#0B132B]">{formatPrice(cartSummary.subtotal)}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/panier"
                onClick={() => setIsCartOpen(false)}
                className="py-3 px-4 rounded-xl border border-[#CBD5E1] bg-white hover:bg-slate-50 text-center text-sm font-bold text-[#0F172A] transition-colors"
              >
                {t('Voir le panier', 'شوف السلة')}
              </Link>
              <Link
                to="/commander"
                onClick={() => setIsCartOpen(false)}
                className="py-3 px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-center text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                {t('Commander', 'كمل الطلبية')} <ArrowRight className="w-4 h-4 rtl-flip" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
