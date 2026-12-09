import React, { useEffect, useMemo, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import {
  CheckoutScreen,
  PlacedOrderInfo,
} from './components/CheckoutScreen';
import { CoverScreen } from './components/CoverScreen';
import { DishDetailScreen } from './components/DishDetailScreen';
import { Header } from './components/Header';
import { CheckIcon } from './components/Icons';
import { MenuListingScreen } from './components/MenuListingScreen';
import { OrderConfirmationScreen } from './components/OrderConfirmationScreen';
import { CartProvider, useCart } from './context/CartContext';
import { CategoryId, Dish, formatKD, MENU_DISHES } from './data/menuData';

interface ToastState {
  id: number;
  message: string;
}

type ActiveScreen = 'listing' | 'detail' | 'checkout' | 'confirmation';

const AppContent: React.FC = () => {
  const { addItem, clearCart } = useCart();

  const [lang, setLang] = useState<'en' | 'ar'>('en');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Cover welcome screen state (shown first on load, smoothly exits into listing)
  const [showCover, setShowCover] = useState<boolean>(true);
  const [isCoverExiting, setIsCoverExiting] = useState<boolean>(false);

  // Screen state
  const [screen, setScreen] = useState<ActiveScreen>('listing');
  const [activeDetailIndex, setActiveDetailIndex] = useState<number>(0);
  const [returnScreenBeforeCheckout, setReturnScreenBeforeCheckout] =
    useState<'listing' | 'detail'>('listing');
  const [detailTransitionDir, setDetailTransitionDir] = useState<
    'next' | 'prev' | null
  >(null);

  // Cart drawer overlay state
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  // Latest placed order info for confirmation screen
  const [placedOrder, setPlacedOrder] = useState<PlacedOrderInfo | null>(null);

  // Add-to-cart toast feedback
  const [toast, setToast] = useState<ToastState | null>(null);

  // Sync HTML dir and lang attributes for accessible RTL mirroring
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const filteredDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MENU_DISHES.filter((dish) => {
      const matchesCat =
        selectedCategory === 'all' || dish.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        dish.name.en.toLowerCase().includes(q) ||
        dish.name.ar.includes(q) ||
        dish.shortDescription.en.toLowerCase().includes(q) ||
        dish.shortDescription.ar.includes(q) ||
        dish.subtitle.en.toLowerCase().includes(q) ||
        dish.subtitle.ar.includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const handleToggleLang = () => {
    setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
  };

  const handleStartOrdering = () => {
    if (isCoverExiting) return;
    setIsCoverExiting(true);
    window.setTimeout(() => {
      setShowCover(false);
      setIsCoverExiting(false);
    }, 370);
  };

  const handleAddToCart = (dish: Dish, quantity: number) => {
    addItem(dish, quantity);

    const msg =
      lang === 'ar'
        ? `تمت إضافة ${quantity} × ${dish.name.ar} (${formatKD(
            dish.priceKD * quantity,
            'ar'
          )})`
        : `Added ${quantity} × ${dish.name.en} · ${formatKD(
            dish.priceKD * quantity,
            'en'
          )}`;

    const toastId = Date.now();
    setToast({ id: toastId, message: msg });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === toastId ? null : curr));
    }, 2400);
  };

  const handleOpenDetail = (dish: Dish) => {
    const idx = MENU_DISHES.findIndex((d) => d.id === dish.id);
    if (idx !== -1) {
      setDetailTransitionDir(null);
      setActiveDetailIndex(idx);
      setScreen('detail');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBackToListing = () => {
    if (screen === 'confirmation') {
      clearCart();
      setPlacedOrder(null);
    }
    setDetailTransitionDir(null);
    setScreen('listing');
  };

  const handleNavigateDetail = (nextIndex: number, dir: 'next' | 'prev') => {
    setDetailTransitionDir(dir);
    setActiveDetailIndex(nextIndex);
  };

  const handleProceedToCheckout = () => {
    if (screen === 'listing' || screen === 'detail') {
      setReturnScreenBeforeCheckout(screen);
    }
    setIsCartOpen(false);
    setScreen('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackFromCheckoutToCart = () => {
    setScreen(returnScreenBeforeCheckout);
    setIsCartOpen(true);
  };

  const handleOrderPlaced = (order: PlacedOrderInfo) => {
    setPlacedOrder(order);
    clearCart();
    setScreen('confirmation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishConfirmationToMenu = () => {
    clearCart();
    setPlacedOrder(null);
    setDetailTransitionDir(null);
    setScreen('listing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col">
      {/* Cover (Welcome) Screen — rendered on initial load; listing renders underneath during exit so there is zero flash */}
      {showCover && (
        <CoverScreen
          lang={lang}
          isExiting={isCoverExiting}
          onToggleLang={handleToggleLang}
          onStartOrdering={handleStartOrdering}
        />
      )}

      {/* Persistent CaptainBE Brand Header (hidden only while cover is fully opaque to avoid double focus stops) */}
      {(!showCover || isCoverExiting) && (
        <>
          <Header
            lang={lang}
            onToggleLang={handleToggleLang}
            onLogoClick={handleBackToListing}
            onOpenCart={() => setIsCartOpen(true)}
          />

          {/* Active Screen Router */}
          <div className="flex-1">
            {screen === 'listing' && (
              <MenuListingScreen
                dishes={filteredDishes}
                lang={lang}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onOpenDetail={handleOpenDetail}
              />
            )}

            {screen === 'detail' && (
              <DishDetailScreen
                dishes={MENU_DISHES}
                currentIndex={activeDetailIndex}
                lang={lang}
                onBack={handleBackToListing}
                onNavigateIndex={handleNavigateDetail}
                transitionDir={detailTransitionDir}
                onAddToCart={handleAddToCart}
                onOpenCart={() => setIsCartOpen(true)}
              />
            )}

            {screen === 'checkout' && (
              <CheckoutScreen
                lang={lang}
                onBackToCart={handleBackFromCheckoutToCart}
                onOrderPlaced={handleOrderPlaced}
              />
            )}

            {screen === 'confirmation' && placedOrder && (
              <OrderConfirmationScreen
                order={placedOrder}
                lang={lang}
                onBackToMenu={handleFinishConfirmationToMenu}
              />
            )}
          </div>
        </>
      )}

      {/* Responsive Cart Screen (Desktop Side Panel / Mobile Full-Screen Page) */}
      <CartDrawer
        isOpen={isCartOpen}
        lang={lang}
        onClose={() => setIsCartOpen(false)}
        onBrowseMenu={handleBackToListing}
        onProceedToCheckout={handleProceedToCheckout}
      />

      {/* Subtle Bottom Toast Confirmation on Add to Cart */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="animate-screen-in pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4"
        >
          <div
            className="inline-flex items-center gap-2.5 rounded-[var(--radius-pill)] bg-[var(--deep)] px-4 py-2.5 text-sm font-medium text-[var(--on-deep)] border border-white/15"
            style={{ boxShadow: 'var(--shadow-lift)' }}
          >
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-[var(--radius-pill)] bg-[var(--lagoon)] text-[var(--on-lagoon)]">
              <CheckIcon size={13} />
            </span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => (
  <CartProvider>
    <AppContent />
  </CartProvider>
);

export default App;
