import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CartDrawer } from './components/CartDrawer';
import {
  CheckoutScreen,
  PlacedOrderInfo,
} from './components/CheckoutScreen';
import { CoverScreen } from './components/CoverScreen';
import { DeliveryDetailsScreen } from './components/DeliveryDetailsScreen';
import { DishDetailScreen } from './components/DishDetailScreen';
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

interface FlyingThumb {
  id: number;
  image: string;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
}

const FlyingDishDisc: React.FC<{
  flyer: FlyingThumb;
  onArrive: (id: number) => void;
}> = ({ flyer, onArrive }) => {
  const elRef = useRef<HTMLDivElement | null>(null);
  const settledRef = useRef(false);

  useEffect(() => {
    const el = elRef.current;
    let effectCleanedUp = false;

    const finish = () => {
      if (effectCleanedUp || settledRef.current) return;
      settledRef.current = true;
      onArrive(flyer.id);
    };

    if (!el || typeof el.animate !== 'function') {
      const fallback = window.setTimeout(finish, 680);
      return () => {
        effectCleanedUp = true;
        window.clearTimeout(fallback);
      };
    }

    const { startX, startY, targetX, targetY } = flyer;
    const dx = targetX - startX;
    const viewportW = typeof window !== 'undefined' ? window.innerWidth : 390;

    // Curve control point: lift above the chord and bow slightly inward when nearly vertical
    const horizontalBow =
      Math.abs(dx) < 90 ? (startX > viewportW / 2 ? -56 : 56) : 0;
    const ctrlX = (startX + targetX) / 2 + horizontalBow;
    const ctrlY = Math.max(
      18,
      Math.min(startY - 72, (startY + targetY) / 2 - 92)
    );

    const steps = 16;
    const keyframes: Keyframe[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const inv = 1 - t;
      const x = inv * inv * startX + 2 * inv * t * ctrlX + t * t * targetX;
      const y = inv * inv * startY + 2 * inv * t * ctrlY + t * t * targetY;

      let scale: number;
      if (t <= 0.16) {
        scale = 0.9 + (t / 0.16) * 0.22;
      } else {
        const shrinkProgress = (t - 0.16) / 0.84;
        scale = 1.12 - shrinkProgress * 0.82;
      }

      const opacity = t < 0.74 ? 1 : 1 - ((t - 0.74) / 0.26) * 0.84;

      keyframes.push({
        transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
        opacity: Number(opacity.toFixed(3)),
      });
    }

    const anim = el.animate(keyframes, {
      duration: 680,
      easing: 'ease-in-out',
      fill: 'forwards',
    });

    anim.onfinish = finish;
    const safetyTimer = window.setTimeout(finish, 760);

    return () => {
      effectCleanedUp = true;
      window.clearTimeout(safetyTimer);
      anim.onfinish = null;
      anim.cancel();
    };
  }, [flyer, onArrive]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={elRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9999] -ml-[22px] -mt-[22px] h-[44px] w-[44px] overflow-hidden rounded-full ring-2 ring-white"
      style={{
        boxShadow: '0 10px 26px rgba(23, 48, 46, 0.34)',
        transform: `translate3d(${flyer.startX}px, ${flyer.startY}px, 0) scale(0.9)`,
        willChange: 'transform, opacity',
      }}
    >
      <img
        src={flyer.image}
        alt=""
        className="h-full w-full object-cover object-center"
      />
    </div>,
    document.body
  );
};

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

  // Add-to-cart toast feedback
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Mobile fly-to-cart thumbnails in flight + landing bump counter
  const [flyers, setFlyers] = useState<FlyingThumb[]>([]);
  const [landingBumpKey, setLandingBumpKey] = useState<number>(0);
  const nextFlyerIdRef = useRef<number>(1);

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

  const handleFlyerArrive = useCallback((id: number) => {
    setFlyers((prev) => {
      if (!prev.some((f) => f.id === id)) return prev;
      return prev.filter((f) => f.id !== id);
    });
    setLandingBumpKey((k) => k + 1);
  }, []);

  const handleMobileQuickAdd = useCallback(
    (dish: Dish, sourceRect: DOMRect) => {
      addItem(dish, 1);

      showToastMessage(
        lang === 'ar' ? 'تمت الإضافة إلى السلة' : 'Added to cart',
        1800
      );

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const targetBtn =
        typeof document !== 'undefined'
          ? document.querySelector<HTMLElement>(
              '[data-header-cart-button="true"]'
            )
          : null;

      if (reducedMotion || !targetBtn) {
        setLandingBumpKey((k) => k + 1);
        return;
      }

      const targetRect = targetBtn.getBoundingClientRect();
      const id = nextFlyerIdRef.current++;

      setFlyers((prev) => [
        ...prev,
        {
          id,
          image: dish.image,
          startX: sourceRect.left + sourceRect.width / 2,
          startY: sourceRect.top + sourceRect.height / 2,
          targetX: targetRect.left + targetRect.width / 2,
          targetY: targetRect.top + targetRect.height / 2,
        },
      ]);
    },
    [addItem, lang, showToastMessage]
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
    (dish: Dish, quantity: number, sourceRect?: DOMRect) => {
      addItem(dish, quantity);

      showToastMessage(
        lang === 'ar' ? 'تمت الإضافة إلى السلة' : 'Added to cart',
        1800
      );

      if (!sourceRect) return;

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const targetBtn =
        typeof document !== 'undefined'
          ? document.querySelector<HTMLElement>(
              '[data-header-cart-button="true"]'
            )
          : null;

      if (reducedMotion || !targetBtn) {
        setLandingBumpKey((k) => k + 1);
        return;
      }

      const targetRect = targetBtn.getBoundingClientRect();
      const id = nextFlyerIdRef.current++;

      setFlyers((prev) => [
        ...prev,
        {
          id,
          image: dish.image,
          startX: sourceRect.left + sourceRect.width / 2,
          startY: sourceRect.top + sourceRect.height / 2,
          targetX: targetRect.left + targetRect.width / 2,
          targetY: targetRect.top + targetRect.height / 2,
        },
      ]);
    },
    [addItem, lang, showToastMessage]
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
            onOpenCart={() => setIsCartOpen(true)}
            showSearchButton={screen === 'listing'}
            hasActiveSearch={searchQuery.trim().length > 0}
            onOpenSearch={() => setIsSearchOpen(true)}
            searchButtonRef={headerSearchBtnRef}
            inFlightCount={flyers.length}
            landingBumpKey={landingBumpKey}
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
                onMobileQuickAdd={handleMobileQuickAdd}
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

      {/* Responsive Cart Screen (Desktop Side Panel / Mobile Full-Screen Page) */}
      <CartDrawer
        isOpen={isCartOpen}
        lang={lang}
        onClose={() => setIsCartOpen(false)}
        onBrowseMenu={handleBackToListing}
        onProceedToCheckout={handleProceedToDelivery}
      />

      {/* Mobile Fly-to-Cart Parabolic Arc Thumbnails */}
      {flyers.map((flyer) => (
        <FlyingDishDisc
          key={flyer.id}
          flyer={flyer}
          onArrive={handleFlyerArrive}
        />
      ))}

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
