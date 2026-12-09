import React, { useEffect, useRef, useState } from 'react';
import { useCart } from '../context/CartContext';
import { CATEGORIES, Dish, formatKD } from '../data/menuData';
import { DishImage } from './DishImage';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CarbsIcon,
  CartIcon,
  CheckIcon,
  FatsIcon,
  MinusIcon,
  PlusIcon,
  ProteinIcon,
  StarRatingIcon,
  TallChevronLeftIcon,
  TallChevronRightIcon,
} from './Icons';

interface DishDetailScreenProps {
  dishes: Dish[];
  currentIndex: number;
  lang: 'en' | 'ar';
  onBack: () => void;
  onNavigateIndex: (nextIndex: number, dir: 'next' | 'prev') => void;
  transitionDir: 'next' | 'prev' | null;
  onAddToCart: (dish: Dish, quantity: number) => void;
  onNotify?: (message: string) => void;
}

export const DishDetailScreen: React.FC<DishDetailScreenProps> = ({
  dishes,
  currentIndex,
  lang,
  onBack,
  onNavigateIndex,
  transitionDir,
  onAddToCart,
  onNotify,
}) => {
  const { items, updateQuantity } = useCart();
  const total = dishes.length;
  const dish = dishes[currentIndex];
  const inCartQty =
    items.find((entry) => entry.dish.id === dish.id)?.quantity ?? 0;
  const isInCart = inCartQty > 0;

  const [quantity, setQuantity] = useState<number>(isInCart ? inCartQty : 1);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  // Sync stepper to this dish's cart state whenever the active dish or its cart quantity changes
  useEffect(() => {
    setQuantity(inCartQty > 0 ? inCartQty : 1);
    setActionFeedback(null);
  }, [dish.id, inCartQty]);

  // Preload adjacent dish photos for instant next/previous dish transitions
  useEffect(() => {
    if (total <= 1) return;
    const prevIdx = (currentIndex - 1 + total) % total;
    const nextIdx = (currentIndex + 1) % total;
    [dishes[prevIdx]?.image, dishes[nextIdx]?.image].forEach((src) => {
      if (src) {
        const img = new Image();
        img.src = src;
      }
    });
  }, [currentIndex, dishes, total]);

  const goPrev = () => {
    if (total <= 1) return;
    const prevIdx = (currentIndex - 1 + total) % total;
    onNavigateIndex(prevIdx, 'prev');
  };

  const goNext = () => {
    if (total <= 1) return;
    const nextIdx = (currentIndex + 1) % total;
    onNavigateIndex(nextIdx, 'next');
  };

  // Keyboard support: Left / Right arrows switch dishes; Escape returns to listing
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        onBack();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (lang === 'ar') {
          goPrev();
        } else {
          goNext();
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (lang === 'ar') {
          goNext();
        } else {
          goPrev();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  // Mobile swipe left/right support
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;

    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
      if (lang === 'ar') {
        // In RTL, swipe right moves forward, swipe left moves back
        if (deltaX > 0) goNext();
        else goPrev();
      } else {
        // In LTR, swipe left moves to next dish, swipe right moves to previous dish
        if (deltaX < 0) goNext();
        else goPrev();
      }
    }
  };

  const handlePrimaryCartAction = () => {
    const qty = Math.max(1, quantity);
    if (!isInCart) {
      onAddToCart(dish, qty);
      const label =
        lang === 'ar' ? `تمت الإضافة (${qty})` : `Added (${qty})`;
      setActionFeedback(label);
      window.setTimeout(() => {
        setActionFeedback((curr) => (curr === label ? null : curr));
      }, 1400);
      return;
    }

    updateQuantity(dish.id, qty);
    onNotify?.(
      lang === 'ar'
        ? `تم تحديث السلة (${qty} × ${dish.name.ar})`
        : `Updated cart · ${qty} × ${dish.name.en}`
    );
    const label = lang === 'ar' ? 'تم التحديث' : 'Cart updated';
    setActionFeedback(label);
    window.setTimeout(() => {
      setActionFeedback((curr) => (curr === label ? null : curr));
    }, 1400);
  };

  const prevDish = dishes[(currentIndex - 1 + total) % total];
  const nextDish = dishes[(currentIndex + 1) % total];
  const categoryLabel =
    CATEGORIES.find((c) => c.id === dish.category)?.label[lang] ?? dish.category;

  const BackIcon = lang === 'ar' ? ArrowRightIcon : ArrowLeftIcon;
  const PrevChevron = lang === 'ar' ? TallChevronRightIcon : TallChevronLeftIcon;
  const NextChevron = lang === 'ar' ? TallChevronLeftIcon : TallChevronRightIcon;

  // Determine animation class so image AND all content transition together
  const contentAnimClass =
    transitionDir === 'next'
      ? lang === 'ar'
        ? 'animate-dish-prev'
        : 'animate-dish-next'
      : transitionDir === 'prev'
        ? lang === 'ar'
          ? 'animate-dish-next'
          : 'animate-dish-prev'
        : 'animate-screen-in';

  const lineTotalKD = dish.priceKD * quantity;

  return (
    <main
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="animate-screen-in relative flex flex-1 min-h-0 w-full flex-col overflow-hidden"
    >
      {/* ================= SCROLLING CONTENT AREA (between header and pinned bottom bar) ================= */}
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar md:overflow-y-auto">
        <div className="mx-auto w-full max-w-2xl md:max-w-5xl px-3.5 pb-5 pt-3 sm:px-6 sm:pt-5">
          <div
            className="overflow-hidden rounded-[22px] border border-[var(--line)] bg-[var(--surface)] p-3 sm:p-4 md:grid md:grid-cols-12 md:items-center md:gap-6 md:p-5"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            {/* FULL DISH IMAGE BOX: 4:3 max 42dvh on mobile; left 50% column on desktop; blurred same-image backdrop fills any leftover space */}
            <div className="relative aspect-[4/3] max-h-[42dvh] w-full overflow-hidden rounded-[16px] bg-[var(--deep)] md:col-span-6 md:aspect-auto md:h-[420px] md:max-h-[calc(100dvh-210px)] md:min-h-[320px] md:rounded-[20px]">
              {/* Top-Start Back Button with subtle round semi-transparent backdrop */}
              <button
                type="button"
                onClick={onBack}
                aria-label={
                  lang === 'ar' ? 'العودة إلى القائمة' : 'Back to menu listing'
                }
                className="absolute start-2.5 top-2.5 sm:start-3 sm:top-3 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--deep)]/50 text-[var(--on-deep)] backdrop-blur-sm transition-all hover:bg-[var(--deep)]/70 hover:scale-105 active:scale-95 cursor-pointer"
              >
                <BackIcon size={20} strokeWidth={2.2} />
              </button>

              {/* PREVIOUS & NEXT DISH ARROWS with subtle round semi-transparent backdrop */}
              {total > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    title={
                      lang === 'ar'
                        ? `الطبق السابق: ${prevDish.name.ar}`
                        : `Previous dish: ${prevDish.name.en}`
                    }
                    aria-label={
                      lang === 'ar'
                        ? `الطبق السابق: ${prevDish.name.ar}`
                        : `Previous dish: ${prevDish.name.en}`
                    }
                    className="absolute start-2 sm:start-3 top-1/2 z-30 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--deep)]/45 text-[var(--on-deep)] backdrop-blur-sm transition-all hover:bg-[var(--deep)]/70 hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <PrevChevron className="h-6 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={goNext}
                    title={
                      lang === 'ar'
                        ? `الطبق التالي: ${nextDish.name.ar}`
                        : `Next dish: ${nextDish.name.en}`
                    }
                    aria-label={
                      lang === 'ar'
                        ? `الطبق التالي: ${nextDish.name.ar}`
                        : `Next dish: ${nextDish.name.en}`
                    }
                    className="absolute end-2 sm:end-3 top-1/2 z-30 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--deep)]/45 text-[var(--on-deep)] backdrop-blur-sm transition-all hover:bg-[var(--deep)]/70 hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <NextChevron className="h-6 w-4" />
                  </button>
                </>
              )}

              {/* Animated Blurred Backdrop + Sharp Full Dish Photo (crossfade/slide together) */}
              <div
                key={`hero-${dish.id}`}
                className={`${contentAnimClass} absolute inset-0`}
              >
                {/* Blurred, enlarged copy of the exact same photo (zero extra file load) */}
                <img
                  src={dish.image}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full scale-[1.2] object-cover blur-[24px] brightness-[0.8] select-none"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[var(--deep)]/15"
                />

                {/* Sharp full dish photo on top (object-fit: contain, centered, never cropped) */}
                <DishImage
                  src={dish.image}
                  alt={dish.name[lang]}
                  fit="contain"
                  priority
                  className="relative z-10 h-full w-full !bg-transparent"
                />
              </div>
            </div>

            {/* Animated Dish Details (below image on mobile, right column on desktop) */}
            <div
              key={`body-${dish.id}`}
              className={`${contentAnimClass} px-1 pt-3.5 sm:px-2 sm:pt-4 md:col-span-6 md:px-1 md:pt-0`}
            >
              {/* Category Tag */}
              <div className="flex items-center">
                <span className="inline-flex items-center rounded-[var(--radius-pill)] bg-[var(--sand)] px-2.5 py-0.5 text-[11.5px] sm:text-xs font-semibold text-[var(--ink)]">
                  {categoryLabel}
                </span>
              </div>

              {/* Dish Name & Price on One Row */}
              <div className="mt-2 flex items-baseline justify-between gap-3">
                <h1 className="min-w-0 font-display-brand text-[20px] sm:text-[24px] md:text-[26px] font-semibold leading-tight tracking-tight text-[var(--ink)]">
                  {dish.name[lang]}
                </h1>
                <span className="shrink-0 font-display-brand text-[19px] sm:text-[22px] md:text-[24px] font-bold text-[var(--lagoon-text)]">
                  {formatKD(dish.priceKD, lang)}
                </span>
              </div>

              {/* Rating & Prep Row */}
              <div className="mt-1.5 flex items-center gap-1.5 text-[13px] sm:text-sm">
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--ink)]">
                  <StarRatingIcon size={15} className="text-[var(--lagoon)]" />
                  <span>{dish.rating.toFixed(1)} / 5</span>
                </span>
                <span aria-hidden="true" className="text-[var(--line)]">
                  ·
                </span>
                <span className="text-[var(--muted)]">
                  {lang === 'ar'
                    ? `${dish.reviewCount} تقييم`
                    : `${dish.reviewCount} ratings`}
                </span>
                <span aria-hidden="true" className="text-[var(--line)]">
                  ·
                </span>
                <span className="text-[var(--muted)]">
                  {lang === 'ar'
                    ? `تحضير ${dish.prepMinutes} د`
                    : `~${dish.prepMinutes} min`}
                </span>
              </div>

              {/* Compact One-Line Nutrition Row */}
              <div
                aria-label={
                  lang === 'ar' ? 'القيمة الغذائية التقريبية' : 'Nutrition facts'
                }
                className="mt-3 md:mt-4 grid grid-cols-3 rounded-[14px] bg-[var(--sand)]/75 px-1.5 py-2.5 border border-[var(--line)]/70"
              >
                <div className="flex items-center justify-center gap-1.5 px-1 text-[12.5px] sm:text-[13.5px]">
                  <ProteinIcon
                    size={16}
                    className="shrink-0 text-[var(--lagoon-text)]"
                  />
                  <span className="text-[var(--muted)] hidden sm:inline">
                    {lang === 'ar' ? 'بروتين' : 'Protein'}
                  </span>
                  <span className="font-display-brand font-semibold text-[var(--ink)]">
                    {dish.nutrition.protein}
                  </span>
                </div>

                <div className="flex items-center justify-center gap-1.5 border-x border-[var(--line)] px-1 text-[12.5px] sm:text-[13.5px]">
                  <CarbsIcon
                    size={16}
                    className="shrink-0 text-[var(--lagoon-text)]"
                  />
                  <span className="text-[var(--muted)] hidden sm:inline">
                    {lang === 'ar' ? 'كارب' : 'Carbs'}
                  </span>
                  <span className="font-display-brand font-semibold text-[var(--ink)]">
                    {dish.nutrition.carbs}
                  </span>
                </div>

                <div className="flex items-center justify-center gap-1.5 px-1 text-[12.5px] sm:text-[13.5px]">
                  <FatsIcon
                    size={16}
                    className="shrink-0 text-[var(--lagoon-text)]"
                  />
                  <span className="text-[var(--muted)] hidden sm:inline">
                    {lang === 'ar' ? 'دهون' : 'Fats'}
                  </span>
                  <span className="font-display-brand font-semibold text-[var(--ink)]">
                    {dish.nutrition.fats}
                  </span>
                </div>
              </div>

              {/* Dish Description */}
              <p className="mt-3 md:mt-4 text-[14px] sm:text-[15px] leading-[1.55] text-[var(--muted)]">
                {dish.fullDescription[lang]}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ================= PINNED BOTTOM ACTION BAR (always visible, safe-area aware) ================= */}
      <div
        className="shrink-0 border-t border-[var(--line)] bg-[var(--surface)] px-3.5 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] sm:px-6"
        style={{ boxShadow: '0 -6px 20px rgba(23, 48, 46, 0.06)' }}
      >
        <div className="mx-auto flex w-full max-w-2xl md:max-w-5xl flex-row items-center gap-2.5 sm:gap-3">
          {/* Quantity Stepper (minimum 1; removing is done only in the Cart screen) */}
          <div
            role="group"
            aria-label={lang === 'ar' ? 'الكمية' : 'Quantity'}
            className="inline-flex h-[50px] sm:h-[52px] min-w-[116px] sm:min-w-[144px] shrink-0 items-center justify-between rounded-[var(--radius-pill)] border border-[var(--line)] bg-[var(--bg)] px-1.5 sm:px-2"
          >
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              aria-label={lang === 'ar' ? 'إنقاص الكمية' : 'Decrease quantity'}
              className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-[var(--radius-pill)] text-[var(--ink)] transition-colors hover:bg-[var(--sand)] disabled:opacity-35 active:scale-95 cursor-pointer disabled:cursor-not-allowed"
            >
              <MinusIcon size={18} />
            </button>

            <span
              aria-live="polite"
              className="min-w-[26px] sm:min-w-[34px] text-center font-display-brand text-base font-semibold text-[var(--ink)] select-none"
            >
              {quantity}
            </span>

            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              aria-label={lang === 'ar' ? 'زيادة الكمية' : 'Increase quantity'}
              className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-[var(--radius-pill)] text-[var(--ink)] transition-colors hover:bg-[var(--sand)] active:scale-95 cursor-pointer"
            >
              <PlusIcon size={18} />
            </button>
          </div>

          {/* Primary Action: Add to Cart / Update cart */}
          <button
            type="button"
            onClick={handlePrimaryCartAction}
            className={`inline-flex h-[50px] min-h-[50px] sm:h-[52px] sm:min-h-[52px] flex-1 items-center justify-center gap-2 sm:gap-2.5 whitespace-nowrap rounded-[var(--radius-pill)] px-4 sm:px-6 font-display-brand text-[15px] sm:text-base font-semibold transition-all active:scale-[0.985] cursor-pointer ${
              actionFeedback !== null
                ? 'bg-[var(--deep)] text-[var(--on-deep)]'
                : 'bg-[var(--lagoon)] text-[var(--on-lagoon)] hover:brightness-105'
            }`}
          >
            {actionFeedback !== null ? (
              <>
                <CheckIcon size={18} className="shrink-0" />
                <span>{actionFeedback}</span>
              </>
            ) : (
              <>
                <CartIcon size={18} className="shrink-0" />
                <span>
                  {isInCart
                    ? lang === 'ar'
                      ? 'تحديث السلة'
                      : 'Update cart'
                    : lang === 'ar'
                      ? 'أضف إلى السلة'
                      : 'Add to Cart'}
                </span>
                <span aria-hidden="true" className="opacity-55">
                  ·
                </span>
                <span className="font-mono-brand text-xs sm:text-sm font-medium">
                  {formatKD(lineTotalKD, lang)}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </main>
  );
};
