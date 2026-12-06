import React from 'react';
import { Link } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, Truck, ArrowRight } from 'lucide-react';
import { formatDH, useStore } from '../context/StoreContext';
import ProductVisual from './ProductVisual';

export default function MiniCartDrawer() {
  const { isCartOpen, setIsCartOpen, cart, cartSummary, updateCartQty, removeFromCart } = useStore();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] flex justify-end">
      <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={() => setIsCartOpen(false)} />

      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10">
        {/* En-tête */}
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#0B132B] text-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#22D3EE]" />
            <h3 className="font-display font-bold text-base">
              Mon Panier ({cartSummary.count})
            </h3>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Barre progression livraison gratuite */}
        <div className="px-5 py-3 bg-[#EFF6FF] border-b border-[#DBEAFE]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1E40AF] mb-1.5">
            <Truck className="w-4 h-4 shrink-0" />
            {cartSummary.remainingForFree === 0 ? (
              <span className="text-[#10B981]">Félicitations ! Vous bénéficiez de la livraison gratuite.</span>
            ) : (
              <span>
                Ajoutez encore <strong>{formatDH(cartSummary.remainingForFree)}</strong> pour profiter de la livraison gratuite !
              </span>
            )}
          </div>
          <div className="w-full h-2 rounded-full bg-white overflow-hidden">
            <div
              className="h-full bg-[#1D4ED8] transition-all duration-300"
              style={{ width: `${cartSummary.progressPct}%` }}
            />
          </div>
        </div>

        {/* Liste articles */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scroll">
          {cart.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="font-display font-bold text-[#0F172A]">Votre panier est vide</p>
              <p className="text-sm text-[#64748B] mt-1 mb-5">
                Découvrez nos téléphones, chargeurs rapides et accessoires.
              </p>
              <Link
                to="/boutique"
                onClick={() => setIsCartOpen(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold"
              >
                Explorer la boutique
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="flex gap-3.5 pb-4 border-b border-[#F1F5F9]">
                <Link
                  to={`/article/${item.slug}`}
                  onClick={() => setIsCartOpen(false)}
                  className="w-20 h-20 rounded-xl overflow-hidden border border-[#E2E8F0] shrink-0"
                >
                  <ProductVisual article={item} showBadges={false} className="w-full h-full" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/article/${item.slug}`}
                    onClick={() => setIsCartOpen(false)}
                    className="text-sm font-bold text-[#0F172A] hover:text-[#1D4ED8] line-clamp-2"
                  >
                    {item.libelle}
                  </Link>
                  <div className="text-xs text-[#64748B] mt-0.5">{item.famille_libelle}</div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#E2E8F0] rounded-lg">
                      <button
                        onClick={() => updateCartQty(item.id, item.qty - 1)}
                        className="p-1.5 text-[#475569] hover:text-[#1D4ED8] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold">{item.qty}</span>
                      <button
                        onClick={() => updateCartQty(item.id, item.qty + 1)}
                        className="p-1.5 text-[#475569] hover:text-[#1D4ED8] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-extrabold text-[#1D4ED8]">
                        {formatDH(item.prix_vente * item.qty)}
                      </span>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-slate-400 hover:text-[#E11D48] cursor-pointer"
                        title="Supprimer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer panier */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-[#E2E8F0] bg-[#F8FAFC] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#475569]">Sous-total</span>
              <span className="text-xl font-extrabold text-[#0B132B]">{formatDH(cartSummary.subtotal)}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/panier"
                onClick={() => setIsCartOpen(false)}
                className="py-3 px-4 rounded-xl border border-[#CBD5E1] bg-white hover:bg-slate-50 text-center text-sm font-bold text-[#0F172A] transition-colors"
              >
                Voir le panier
              </Link>
              <Link
                to="/commander"
                onClick={() => setIsCartOpen(false)}
                className="py-3 px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-center text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                Commander <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

