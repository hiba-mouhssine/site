import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import Header from './components/Header';
import Footer from './components/Footer';
import MiniCartDrawer from './components/MiniCartDrawer';
import QuickViewModal from './components/QuickViewModal';
import SeoHead from './components/SeoHead';
import { FloatingWhatsApp, MobileBottomNav } from './components/FloatingWhatsApp';

import HomePage from './pages/HomePage';
import MobileShell from './mobile/MobileShell';
import MobileHomePage from './mobile/MobileHomePage';

// Chargement différé (Code Splitting) pour accélérer le FCP/LCP de la page d'accueil
const ShopPage = lazy(() => import('./pages/ShopPage'));
const FamiliesPage = lazy(() => import('./pages/FamiliesPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const CartPage = lazy(() => import('./pages/CartCheckoutPages').then((m) => ({ default: m.CartPage })));
const CheckoutPage = lazy(() => import('./pages/CartCheckoutPages').then((m) => ({ default: m.CheckoutPage })));
const BrandsPage = lazy(() => import('./pages/SecondaryPages').then((m) => ({ default: m.BrandsPage })));
const ShippingReturnsPage = lazy(() => import('./pages/SecondaryPages').then((m) => ({ default: m.ShippingReturnsPage })));
const TermsPage = lazy(() => import('./pages/SecondaryPages').then((m) => ({ default: m.TermsPage })));
const B2BPage = lazy(() => import('./pages/SecondaryPages').then((m) => ({ default: m.B2BPage })));
const ContactPage = lazy(() => import('./pages/SecondaryPages').then((m) => ({ default: m.ContactPage })));
const OrderTrackingPage = lazy(() => import('./pages/SecondaryPages').then((m) => ({ default: m.OrderTrackingPage })));
const WishlistPage = lazy(() => import('./pages/SecondaryPages').then((m) => ({ default: m.WishlistPage })));
const ComparePage = lazy(() => import('./pages/SecondaryPages').then((m) => ({ default: m.ComparePage })));
const AccountPage = lazy(() => import('./pages/SecondaryPages').then((m) => ({ default: m.AccountPage })));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const LocationPage = lazy(() => import('./pages/LocationPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const TechnicienPage = lazy(() => import('./pages/TechnicienPage'));
const MobileLocationPage = lazy(() => import('./mobile/MobileLocationPage'));
const MobileServicesPage = lazy(() => import('./mobile/MobileServicesPage'));
const MobileCategoriesPage = lazy(() => import('./mobile/MobilePages').then((m) => ({ default: m.MobileCategoriesPage })));
const MobileShopPage = lazy(() => import('./mobile/MobilePages').then((m) => ({ default: m.MobileShopPage })));
const MobileProductPage = lazy(() => import('./mobile/MobilePages').then((m) => ({ default: m.MobileProductPage })));
const MobileCartPage = lazy(() => import('./mobile/MobilePages').then((m) => ({ default: m.MobileCartPage })));
const MobileCheckoutPage = lazy(() => import('./mobile/MobilePages').then((m) => ({ default: m.MobileCheckoutPage })));

function PageLoader() {
  return (
    <div className="bp-container py-10">
      <div className="h-44 rounded-2xl bg-white border border-[#EAECEF] animate-pulse" />
    </div>
  );
}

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
  const { parametres, techToken } = useStore();
  const b2bEnabled = parametres?.activer_b2b === '1';
  const sec = (el) => (isMobile ? <div className="mobile-secondary">{el}</div> : el);
  return (
    <Suspense fallback={<PageLoader />}>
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
        <Route path="/services" element={isMobile ? <MobileServicesPage /> : <ServicesPage />} />
        <Route path="/livraison-retours" element={sec(<ShippingReturnsPage />)} />
        <Route path="/conditions-generales" element={sec(<TermsPage />)} />
        <Route path="/b2b" element={b2bEnabled ? sec(<B2BPage />) : <Navigate to="/" replace />} />
        <Route path="/notre-location" element={isMobile ? <MobileLocationPage /> : <LocationPage />} />
        <Route path="/location" element={isMobile ? <MobileLocationPage /> : <LocationPage />} />
        <Route path="/contact" element={sec(<ContactPage />)} />
        <Route path="/favoris" element={sec(<WishlistPage />)} />
        <Route path="/comparer" element={sec(<ComparePage />)} />
        <Route path="/mon-compte" element={sec(<AccountPage />)} />
        <Route path="/pro/:accessToken" element={sec(<TechnicienPage />)} />
        <Route path="/espace-technicien" element={techToken ? sec(<TechnicienPage />) : <Navigate to="/" replace />} />
        <Route path="/acces/:secretKey" element={sec(<AdminPage />)} />
        <Route path="/admin" element={<Navigate to="/" replace />} />
        <Route path="*" element={isMobile ? <MobileHomePage /> : <HomePage />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  const isMobile = useIsMobileEdition();

  return (
    <BrowserRouter>
      <StoreProvider>
        <SeoHead />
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
