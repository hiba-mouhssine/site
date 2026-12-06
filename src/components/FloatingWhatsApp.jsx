import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageCircle, Home, LayoutGrid, ShoppingBag, Store, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function FloatingWhatsApp() {
  const { parametres } = useStore();
  const wa = (parametres.whatsapp || '212600112233').replace(/\D/g, '');
  const href = `https://wa.me/${wa}?text=${encodeURIComponent('Bonjour BADRPHONE, je souhaite un renseignement sur un produit.')}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Contacter sur WhatsApp"
      className="fixed bottom-20 lg:bottom-6 right-5 z-40 flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-xl shadow-emerald-950/25 transition-transform hover:scale-105"
    >
      <MessageCircle className="w-5 h-5" />
      <span className="hidden sm:inline text-sm font-bold">Commander sur WhatsApp</span>
    </a>
  );
}

export function MobileBottomNav() {
  const { cartSummary, setIsCartOpen } = useStore();
  const { pathname } = useLocation();

  const itemCls = (active) =>
    `flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
      active ? 'text-[#1D4ED8]' : 'text-[#64748B]'
    }`;

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#E2E8F0] h-15 grid grid-cols-5 px-2">
      <Link to="/" className={itemCls(pathname === '/')}>
        <Home className="w-5 h-5" />
        <span>Accueil</span>
      </Link>
      <Link to="/boutique" className={itemCls(pathname.startsWith('/boutique'))}>
        <Store className="w-5 h-5" />
        <span>Boutique</span>
      </Link>
      <Link to="/familles" className={itemCls(pathname.startsWith('/famille'))}>
        <LayoutGrid className="w-5 h-5" />
        <span>Familles</span>
      </Link>
      <button onClick={() => setIsCartOpen(true)} className={`${itemCls(false)} relative cursor-pointer`}>
        <div className="relative">
          <ShoppingBag className="w-5 h-5" />
          {cartSummary.count > 0 && (
            <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-[#1D4ED8] text-white text-[9px] font-bold flex items-center justify-center">
              {cartSummary.count}
            </span>
          )}
        </div>
        <span>Panier</span>
      </button>
      <Link to="/mon-compte" className={itemCls(pathname === '/mon-compte')}>
        <User className="w-5 h-5" />
        <span>Compte</span>
      </Link>
    </div>
  );
}

