import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import {
  CheckoutScreen,
  PlacedOrderInfo,
} from './components/CheckoutScreen';
import { CoverScreen } from './components/CoverScreen';
import { DeliveryDetailsScreen } from './components/DeliveryDetailsScreen';
import { DishDetailScreen } from './components/DishDetailScreen';
import { FloatingCartBar } from './components/FloatingCartBar';
import { Header } from './components/Header';
import { CheckIcon } from './components/Icons';
import { MenuListingScreen } from './components/MenuListingScreen';
import { OrderConfirmationScreen } from './components/OrderConfirmationScreen';
import {
  DeliveryDetails,
  EMPTY_DELIVERY_DETAILS,
} from './config/delivery.config';
import {
  RESTAURANT_CONFIG,
  ThemeVersion,
} from './config/restaurant.config';
import { CartProvider, useCart } from './context/CartContext';
import { CategoryId, Dish, MENU_DISHES } from './data/menuData';

interface ToastState {
  id: number;
  message: string;
}

type ActiveScreen =
  | 'listing'
  | 'detail'
  | 'delivery'
  | 'checkout'
  | 'confirmation';

const THEME_STORAGE_KEY = 'karak-city-theme-version';

function getInitialThemeVersion(): ThemeVersion {
  if (typeof window === 'undefined') return 'v1';
  const params = new URLSearchParams(window.location.search);
  const qv = params.get('v');
  if (qv === '2' || qv === 'v2') return 'v2';
  if (qv === '1' || qv === 'v1') return 'v1';
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === 'v2') return 'v2';
  return 'v1';
}

const AppContent: React.FC = () => {
  const { addItem, clearCart } = useCart();

  const [lang, setLang] = useState<'en' | 'ar'>('en');
  const [themeVersion, setThemeVersion] = useState<ThemeVersion>(
    getInitialThemeVersion
  );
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

  // Cart drawer & floating search panel overlay state
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const headerSearchBtnRef = useRef<HTMLButtonElement | null>(null);

  // Latest placed order info & persisted delivery details state
  const [placedOrder, setPlacedOrder] = useState<PlacedOrderInfo | null>(null);
  const [deliveryDetails, setDeliveryDetails] = useState<DeliveryDetails>(
    EMPTY_DELIVERY_DETAILS
  );

  // Toast feedback (used for "Cart updated" on detail screen)
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToastMessage = useCallback((message: string, durationMs = 2000) => {
    const toastId = Date.now() + Math.random();
    setToast({ id: toastId, message });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast((curr) => (curr?.id === toastId ? null : curr));
      toastTimerRef.current = null;
    }, durationMs);
  }, []);

  const handleQuickAdd = useCallback(
    (dish: Dish) => {
      addItem(dish, 1);
    },
    [addItem]
  );

  // Sync data-theme attribute, URL ?v=1|2 query param, localStorage, and favicon
  useEffect(() => {
    document.documentElement.dataset.theme = themeVersion;
    window.localStorage.setItem(THEME_STORAGE_KEY, themeVersion);

    const url = new URL(window.location.href);
    const paramVal = themeVersion === 'v2' ? '2' : '1';
    if (url.searchParams.get('v') !== paramVal) {
      url.searchParams.set('v', paramVal);
      window.history.replaceState({}, '', url.toString());
    }

    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (favicon) {
      favicon.href =
        themeVersion === 'v2'
          ? '/brand/karak-city-v2-logo.svg'
          : '/brand/captainbe-favicon-32.png';
    }
  }, [themeVersion]);

  // Sync HTML dir, lang, and document title from shared restaurant config
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title =
      lang === 'ar'
        ? `${RESTAURANT_CONFIG.name.ar} · قائمة الطلب`
        : `${RESTAURANT_CONFIG.name.en} · Online Ordering Menu`;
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

  const handleAddToCart = useCallback(
    (dish: Dish, quantity: number) => {
      addItem(dish, quantity);
    },
    [addItem]
  );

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
      setDeliveryDetails(EMPTY_DELIVERY_DETAILS);
    }
    setDetailTransitionDir(null);
    setScreen('listing');
  };

  const handleNavigateDetail = (nextIndex: number, dir: 'next' | 'prev') => {
    setDetailTransitionDir(dir);
    setActiveDetailIndex(nextIndex);
  };

  const handleProceedToDelivery = () => {
    if (screen === 'listing' || screen === 'detail') {
      setReturnScreenBeforeCheckout(screen);
    }
    setIsCartOpen(false);
    setScreen('delivery');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackFromDeliveryToCart = () => {
    setScreen(returnScreenBeforeCheckout);
    setIsCartOpen(true);
  };

  const handleContinueToPayment = () => {
    setScreen('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackFromCheckoutToDelivery = () => {
    setScreen('delivery');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOrderPlaced = (order: PlacedOrderInfo) => {
    setPlacedOrder(order);
    clearCart();
    setDeliveryDetails(EMPTY_DELIVERY_DETAILS);
    setScreen('confirmation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishConfirmationToMenu = () => {
    clearCart();
    setPlacedOrder(null);
    setDeliveryDetails(EMPTY_DELIVERY_DETAILS);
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
          themeVersion={themeVersion}
          onChangeThemeVersion={setThemeVersion}
          isExiting={isCoverExiting}
          onToggleLang={handleToggleLang}
          onStartOrdering={handleStartOrdering}
        />
      )}

      {/* Persistent Brand Header (hidden only while cover is fully opaque to avoid double focus stops) */}
      {(!showCover || isCoverExiting) && (
        <>
          <Header
            lang={lang}
            themeVersion={themeVersion}
            onChangeThemeVersion={setThemeVersion}
            onToggleLang={handleToggleLang}
            onLogoClick={handleBackToListing}
            showSearchButton={screen === 'listing'}
            hasActiveSearch={searchQuery.trim().length > 0}
            onOpenSearch={() => setIsSearchOpen(true)}
            searchButtonRef={headerSearchBtnRef}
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
                isSearchOpen={isSearchOpen}
                onCloseSearch={() => {
                  setIsSearchOpen(false);
                  window.setTimeout(() => {
                    headerSearchBtnRef.current?.focus();
                  }, 20);
                }}
                onOpenDetail={handleOpenDetail}
                onQuickAdd={handleQuickAdd}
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
                onNotify={(msg) => showToastMessage(msg, 2200)}
              />
            )}

            {screen === 'delivery' && (
              <DeliveryDetailsScreen
                lang={lang}
                details={deliveryDetails}
                onChange={setDeliveryDetails}
                onBackToCart={handleBackFromDeliveryToCart}
                onContinueToPayment={handleContinueToPayment}
              />
            )}

            {screen === 'checkout' && (
              <CheckoutScreen
                lang={lang}
                deliveryDetails={deliveryDetails}
                onBackToDelivery={handleBackFromCheckoutToDelivery}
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

      {/* Floating Bottom Cart Summary Bar (Menu Listing & Dish Detail only) */}
      <FloatingCartBar
        lang={lang}
        visible={
          (!showCover || isCoverExiting) &&
          (screen === 'listing' || screen === 'detail') &&
          !isCartOpen
        }
        stackedAboveDetailBar={screen === 'detail'}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Responsive Cart Screen (Desktop Side Panel / Mobile Full-Screen Page) */}
      <CartDrawer
        isOpen={isCartOpen}
        lang={lang}
        onClose={() => setIsCartOpen(false)}
        onBrowseMenu={handleBackToListing}
        onProceedToCheckout={handleProceedToDelivery}
      />

      {/* Subtle Bottom Toast Confirmation (e.g. Cart updated) */}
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
