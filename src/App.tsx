import React, { useCallback, useEffect, useState } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { SearchOverlay } from './components/SearchOverlay';
import { PaperBurnReveal } from './components/PaperBurnReveal';
import { HomePage } from './pages/HomePage';
import { CollectionPage } from './pages/CollectionPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AccountPage, WishlistPage } from './pages/AccountAndWishlistPages';
import { AboutPage, ContactPage, FaqsPage, PolicyPage } from './pages/InfoPages';

const StoreShell: React.FC = () => {
  const { route, toast, burnTriggerCount } = useStore();
  // Start immediately with the cinematic Paper Burn parchment reveal
  const [burnActive, setBurnActive] = useState(true);

  useEffect(() => {
    if (burnTriggerCount > 0) {
      setBurnActive(true);
    }
  }, [burnTriggerCount]);

  const handleBurnComplete = useCallback(() => {
    setBurnActive(false);
  }, []);

  const renderPage = () => {
    switch (route.page) {
      case 'home':
        return <HomePage />;
      case 'men':
        return <CollectionPage mode="men" initialSubFilter={route.subFilter} />;
      case 'women':
        return <CollectionPage mode="women" initialSubFilter={route.subFilter} />;
      case 'new-arrivals':
        return <CollectionPage mode="new-arrivals" />;
      case 'collections':
        return <CollectionPage mode="collections" initialSubFilter={route.collection} />;
      case 'product':
        return <ProductDetailPage productId={route.productId} />;
      case 'cart':
        return <CartPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'wishlist':
        return <WishlistPage />;
      case 'account':
        return <AccountPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'faqs':
        return <FaqsPage />;
      case 'policy':
        return <PolicyPage kind={route.kind} />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F5F1] text-[#1A1918]">
      <Navbar />
      <div className="flex-1">{renderPage()}</div>
      <Footer />

      <CartDrawer />
      <SearchOverlay />
      <PaperBurnReveal active={burnActive} onComplete={handleBurnComplete} />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 border border-white/15 bg-[#111110] px-5 py-2.5 text-xs font-medium tracking-wide text-[#F6F5F1] shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <StoreShell />
    </StoreProvider>
  );
}
