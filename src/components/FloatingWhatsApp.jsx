import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageCircle, Home, LayoutGrid, ShoppingBag, Store, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function FloatingWhatsApp({ mobileMode = false }) {
  const { parametres, t, isDarija } = useStore();
  const wa = (parametres.whatsapp || '212600112233').replace(/\D/g, '');
  const text = isDarija
    ? 'السلام عليكم BADRPHONE، بغيت نسول على واحد المنتوج.'
    : 'Bonjour BADRPHONE, je souhaite un renseignement sur un produit.';
  const href = `https://wa.me/${wa}?text=${encodeURIComponent(text)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="WhatsApp"
      title={t('Commander sur WhatsApp', 'طلب فالواتساب')}
      className={`group fixed ${
        mobileMode
          ? 'bottom-20 end-3 w-11 h-11'
          : 'bottom-20 lg:bottom-5 end-4 w-12 h-12 hover:w-auto hover:px-4'
      } z-40 flex items-center justify-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-lg shadow-emerald-950/25 transition-all`}
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      {!mobileMode && (
        <span className="hidden group-hover:inline text-xs font-bold whitespace-nowrap">{t('WhatsApp', 'واتساب')}</span>
      )}
    </a>
  );
}

export function MobileBottomNav() {
  const { cartSummary, setIsCartOpen, t } = useStore();
  const { pathname } = useLocation();

  const itemCls = (active) =>
    `flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
      active ? 'text-[#1D4ED8]' : 'text-[#64748B]'
    }`;

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#E2E8F0] h-15 grid grid-cols-5 px-2">
      <Link to="/" className={itemCls(pathname === '/')}>
        <Home className="w-5 h-5" />
        <span>{t('Accueil', 'الرئيسية')}</span>
      </Link>
      <Link to="/boutique" className={itemCls(pathname.startsWith('/boutique'))}>
        <Store className="w-5 h-5" />
        <span>{t('Boutique', 'المتجر')}</span>
      </Link>
      <Link to="/categories" className={itemCls(pathname.startsWith('/categor'))}>
        <LayoutGrid className="w-5 h-5" />
        <span>{t('Catégories', 'الأصناف')}</span>
      </Link>
      <button onClick={() => setIsCartOpen(true)} className={`${itemCls(false)} relative cursor-pointer`}>
        <div className="relative">
          <ShoppingBag className="w-5 h-5" />
          {cartSummary.count > 0 && (
            <span className="absolute -top-1.5 -end-2 w-4 h-4 rounded-full bg-[#1D4ED8] text-white text-[9px] font-bold flex items-center justify-center">
              {cartSummary.count}
            </span>
          )}
        </div>
        <span>{t('Panier', 'السلة')}</span>
      </button>
      <Link to="/mon-compte" className={itemCls(pathname === '/mon-compte')}>
        <User className="w-5 h-5" />
        <span>{t('Compte', 'حسابي')}</span>
      </Link>
    </div>
  );
}
