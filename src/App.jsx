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

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-[#F4F7FB]">
          <Header />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/boutique" element={<ShopPage mode="shop" />} />
              <Route path="/familles" element={<FamiliesPage />} />
              <Route path="/famille/:slug" element={<ShopPage mode="shop" />} />
              <Route path="/packs-offres" element={<ShopPage mode="packs" />} />
              <Route path="/article/:slug" element={<ProductDetailPage />} />
              <Route path="/panier" element={<CartPage />} />
              <Route path="/commander" element={<CheckoutPage />} />
              <Route path="/suivi-commande" element={<OrderTrackingPage />} />
              <Route path="/nos-marques" element={<BrandsPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/livraison-retours" element={<ShippingReturnsPage />} />
              <Route path="/conditions-generales" element={<TermsPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogPostPage />} />
              <Route path="/b2b" element={<B2BPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/favoris" element={<WishlistPage />} />
              <Route path="/comparer" element={<ComparePage />} />
              <Route path="/mon-compte" element={<AccountPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </main>
          <Footer />
          <MiniCartDrawer />
          <QuickViewModal />
          <FloatingWhatsApp />
          <MobileBottomNav />
        </div>
      </StoreProvider>
    </BrowserRouter>
  );
}

