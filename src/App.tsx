import React, { Suspense, lazy, useEffect } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AdSlot } from './components/AdSlot';
import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { OfflineIndicator } from './components/OfflineIndicator';
import { StickyAdBar } from './components/StickyAdBar';
import { WelcomeAdModal } from './components/WelcomeAdModal';
import { StoreProvider, useStore } from './context/StoreContext';
import { HomePage } from './pages/HomePage';

const CategoryPage = lazy(() =>
  import('./pages/CategoryPage').then((m) => ({ default: m.CategoryPage }))
);
const ProductDetailsPage = lazy(() =>
  import('./pages/ProductDetailsPage').then((m) => ({ default: m.ProductDetailsPage }))
);
const CartPage = lazy(() => import('./pages/CartPage').then((m) => ({ default: m.CartPage })));
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const OrderTrackingPage = lazy(() =>
  import('./pages/OrderTrackingPage').then((m) => ({ default: m.OrderTrackingPage }))
);
const StoreLocatorPage = lazy(() =>
  import('./pages/StoreLocatorPage').then((m) => ({ default: m.StoreLocatorPage }))
);
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({ default: m.AccountPage }))
);
const WishlistPage = lazy(() =>
  import('./pages/WishlistPage').then((m) => ({ default: m.WishlistPage }))
);
const ServicePage = lazy(() =>
  import('./pages/ServicePage').then((m) => ({ default: m.ServicePage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppShell() {
  const { locale } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <ScrollToTop />
      <WelcomeAdModal />
      <Header />
      <CartDrawer />

      {/* Global Top Ads — visible across 100% of routes */}
      <div className="max-w-7xl mx-auto w-full px-4 pt-4 space-y-3">
        <AdSlot variant="strip" />
        <AdSlot variant="triple" />
      </div>

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-4 py-16">
              <div className="h-64 rounded-2xl bg-slate-100 animate-pulse" />
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/category/:categoryId" element={<CategoryPage mode="category" />} />
            <Route path="/brand/:brandId" element={<CategoryPage mode="brand" />} />
            <Route path="/brands" element={<CategoryPage mode="brands" />} />
            <Route path="/search" element={<CategoryPage mode="search" />} />
            <Route path="/product/:productId" element={<ProductDetailsPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/track-order" element={<OrderTrackingPage />} />
            <Route path="/branches" element={<StoreLocatorPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/service/:slug" element={<ServicePage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>

      {/* Global Bottom Ads — visible across 100% of routes */}
      <div className="max-w-7xl mx-auto w-full px-4 py-6 space-y-3">
        <AdSlot variant="strip" />
        <AdSlot variant="triple" />
      </div>

      <Footer />
      <StickyAdBar />
      <OfflineIndicator locale={locale} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <HashRouter>
          <AppShell />
        </HashRouter>
      </StoreProvider>
    </ErrorBoundary>
  );
}
