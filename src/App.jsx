import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import Header from './components/Header';
import Footer from './components/Footer';
import MiniCartDrawer from './components/MiniCartDrawer';
import QuickViewModal from './components/QuickViewModal';
import { FloatingWhatsApp, MobileBottomNav } from './components/FloatingWhatsApp';

import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import FamiliesPage from './pages/FamiliesPage';
import ProductDetailPage from './pages/ProductDetailPage';
import { CartPage, CheckoutPage } from './pages/CartCheckoutPages';
import {
  BrandsPage,
  ServicesPage,
  ShippingReturnsPage,
  TermsPage,
  BlogPage,
  BlogPostPage,
  B2BPage,
  ContactPage,
  OrderTrackingPage,
  WishlistPage,
  ComparePage,
  AccountPage,
} from './pages/SecondaryPages';
import AdminPage from './pages/AdminPage';
import MobileShell from './mobile/MobileShell';
import MobileHomePage from './mobile/MobileHomePage';
import {
  MobileCategoriesPage,
  MobileShopPage,
  MobileProductPage,
  MobileCartPage,
  MobileCheckoutPage,
} from './mobile/MobilePages';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function getExplicitEdition() {
  if (typeof window === 'undefined') return 'desktop';
  const params = new URLSearchParams(window.location.search);
  const qEd = params.get('edition');
  if (qEd === 'mobile' || qEd === 'desktop') return qEd;
  if (window.__BP_EDITION__ === 'mobile') return 'mobile';
  return 'auto';
}

function useIsMobileEdition() {
  const mode = getExplicitEdition();
  const [isNarrow, setIsNarrow] = React.useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false
  );

  useEffect(() => {
    if (mode !== 'auto' || typeof window === 'undefined') return undefined;
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => setIsNarrow(e.matches);
    setIsNarrow(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [mode]);

  if (mode === 'mobile') return true;
  if (mode === 'desktop' && typeof window !== 'undefined') {
    const qEd = new URLSearchParams(window.location.search).get('edition');
    if (qEd === 'desktop') return false;
  }
  return isNarrow;
}

function AppRoutes({ isMobile }) {
  const sec = (el) => (isMobile ? <div className="mobile-secondary">{el}</div> : el);
  return (
    <Routes>
      <Route path="/" element={isMobile ? <MobileHomePage /> : <HomePage />} />
      <Route path="/boutique" element={isMobile ? <MobileShopPage mode="shop" /> : <ShopPage mode="shop" />} />
      <Route path="/categories" element={isMobile ? <MobileCategoriesPage /> : <FamiliesPage />} />
      <Route path="/categorie/:slug" element={isMobile ? <MobileShopPage mode="shop" /> : <ShopPage mode="shop" />} />
      <Route path="/produit/:slug" element={isMobile ? <MobileProductPage /> : <ProductDetailPage />} />
      <Route path="/packs-offres" element={isMobile ? <MobileShopPage mode="packs" /> : <ShopPage mode="packs" />} />
      <Route path="/familles" element={isMobile ? <MobileCategoriesPage /> : <FamiliesPage />} />
      <Route path="/famille/:slug" element={isMobile ? <MobileShopPage mode="shop" /> : <ShopPage mode="shop" />} />
      <Route path="/article/:slug" element={isMobile ? <MobileProductPage /> : <ProductDetailPage />} />
      <Route path="/panier" element={isMobile ? <MobileCartPage /> : <CartPage />} />
      <Route path="/commander" element={isMobile ? <MobileCheckoutPage /> : <CheckoutPage />} />
      <Route path="/suivi-commande" element={sec(<OrderTrackingPage />)} />
      <Route path="/nos-marques" element={sec(<BrandsPage />)} />
      <Route path="/services" element={sec(<ServicesPage />)} />
      <Route path="/livraison-retours" element={sec(<ShippingReturnsPage />)} />
      <Route path="/conditions-generales" element={sec(<TermsPage />)} />
      <Route path="/blog" element={sec(<BlogPage />)} />
      <Route path="/blog/:slug" element={sec(<BlogPostPage />)} />
      <Route path="/b2b" element={sec(<B2BPage />)} />
      <Route path="/contact" element={sec(<ContactPage />)} />
      <Route path="/favoris" element={sec(<WishlistPage />)} />
      <Route path="/comparer" element={sec(<ComparePage />)} />
      <Route path="/mon-compte" element={sec(<AccountPage />)} />
      <Route path="/admin" element={sec(<AdminPage />)} />
      <Route path="*" element={isMobile ? <MobileHomePage /> : <HomePage />} />
    </Routes>
  );
}

export default function App() {
  const isMobile = useIsMobileEdition();

  return (
    <BrowserRouter>
      <StoreProvider>
        <ScrollToTop />
        {isMobile ? (
          <MobileShell>
            <AppRoutes isMobile />
          </MobileShell>
        ) : (
          <div className="min-h-screen flex flex-col bg-[#F7F8FA]">
            <Header />
            <main className="flex-1">
              <AppRoutes isMobile={false} />
            </main>
            <Footer />
            <FloatingWhatsApp />
            <MobileBottomNav />
          </div>
        )}
        <MiniCartDrawer />
        <QuickViewModal />
      </StoreProvider>
    </BrowserRouter>
  );
}
