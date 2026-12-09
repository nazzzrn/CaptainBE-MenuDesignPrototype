import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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
  onAddToCart: (dish: Dish, quantity: number, sourceRect?: DOMRect) => void;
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

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  // Sync stepper to this dish's cart state whenever the active dish or its cart quantity changes
  useEffect(() => {
    setQuantity(inCartQty > 0 ? inCartQty : 1);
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

  const buttonState: 'add' | 'added' | 'update' = !isInCart
    ? 'add'
    : quantity === inCartQty
      ? 'added'
      : 'update';

  const handlePrimaryCartAction = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (buttonState === 'added') {
      // Confirmed state: tapping does nothing (no toast, no animation, no change)
      return;
    }

    const qty = Math.max(1, quantity);
    if (buttonState === 'add') {
      onAddToCart(dish, qty, e.currentTarget.getBoundingClientRect());
      return;
    }

    // buttonState === 'update'
    updateQuantity(dish.id, qty);
    onNotify?.(lang === 'ar' ? 'تم تحديث السلة' : 'Cart updated');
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
      className="animate-screen-in relative mx-auto w-full max-w-2xl px-4 pb-28 pt-4 sm:px-6 sm:pt-7"
    >
      {/* Main Elevated Single-Column Detail Card (fuller earlier layout) */}
      <div
        className="relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--line)] bg-[var(--surface)] p-3.5 sm:p-5"
        style={{ boxShadow: 'var(--shadow-lift)' }}
      >
        {/* BIG FULL DISH IMAGE: ~1:1 on mobile, 4:3 on desktop, object-fit: cover, no side bars */}
        <div className="relative aspect-square sm:aspect-[4/3] w-full overflow-hidden rounded-[22px]">
          {/* Top-Start Bare Back Button (no circle) */}
          <button
            type="button"
            onClick={onBack}
            aria-label={
              lang === 'ar' ? 'العودة إلى القائمة' : 'Back to menu listing'
            }
            className="absolute start-3 top-3 sm:start-4 sm:top-4 z-30 inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] text-[var(--on-deep)] [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.75))_drop-shadow(0_2px_8px_rgba(0,0,0,0.45))] transition-all hover:text-[var(--lagoon-light)] hover:scale-110 active:scale-95 cursor-pointer"
          >
            <BackIcon size={24} strokeWidth={2.35} />
          </button>

          {/* Bare Vertically Tall PREVIOUS & NEXT DISH ARROWS (no circle) */}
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
                className="absolute start-1.5 sm:start-2.5 top-1/2 z-30 -translate-y-1/2 inline-flex h-16 w-11 items-center justify-center rounded-[var(--radius-sm)] text-[var(--on-deep)] [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.75))_drop-shadow(0_2px_8px_rgba(0,0,0,0.45))] transition-all hover:text-[var(--lagoon-light)] hover:scale-110 active:scale-95 cursor-pointer"
              >
                <PrevChevron />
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
                className="absolute end-1.5 sm:end-2.5 top-1/2 z-30 -translate-y-1/2 inline-flex h-16 w-11 items-center justify-center rounded-[var(--radius-sm)] text-[var(--on-deep)] [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.75))_drop-shadow(0_2px_8px_rgba(0,0,0,0.45))] transition-all hover:text-[var(--lagoon-light)] hover:scale-110 active:scale-95 cursor-pointer"
              >
                <NextChevron />
              </button>
            </>
          )}

          {/* Animated Full-Bleed Dish Photo (object-fit: cover, centered, optional focalPoint) */}
          <div
            key={`hero-${dish.id}`}
            className={`${contentAnimClass} absolute inset-0`}
          >
            <DishImage
              src={dish.image}
              alt={dish.name[lang]}
              focalPoint={dish.focalPoint}
              fit="cover"
              priority
              className="h-full w-full"
            />
          </div>
        </div>

        {/* Animated Dish Content Below Hero (generous earlier order & spacing) */}
        <div
          key={`body-${dish.id}`}
          className={`${contentAnimClass} px-1.5 pb-1 pt-5 sm:px-2 sm:pt-6`}
        >
          {/* Category Pill */}
          <div className="flex items-center">
            <span className="inline-flex items-center rounded-[var(--radius-pill)] bg-[var(--sand)] px-3 py-1 text-xs font-semibold text-[var(--ink)]">
              {categoryLabel}
            </span>
          </div>

          {/* Dish Name (large) */}
          <h1 className="mt-3 font-display-brand text-[24px] sm:text-[28px] font-semibold leading-tight tracking-tight text-[var(--ink)]">
            {dish.name[lang]}
          </h1>

          {/* Price on its own line below the name */}
          <p className="mt-1.5 font-display-brand text-[22px] sm:text-[26px] font-bold text-[var(--lagoon-text)]">
            {formatKD(dish.priceKD, lang)}
          </p>

          {/* Star Rating & Prep Metadata */}
          <div className="mt-2.5 flex items-center gap-2 text-sm">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink)]">
              <StarRatingIcon size={17} className="text-[var(--lagoon)]" />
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

          {/* Hairline Divider */}
          <div className="my-4 border-t border-[var(--line)]" />

          {/* Nutrition Stat Tile (label above each value, generous padding) */}
          <div
            aria-label={
              lang === 'ar' ? 'القيمة الغذائية التقريبية' : 'Nutrition facts'
            }
            className="grid grid-cols-3 rounded-[var(--radius-lg)] bg-[var(--sand)]/75 px-2 py-3.5 border border-[var(--line)]/70"
          >
            <div className="flex items-center justify-center gap-2 px-2">
              <span className="hidden sm:inline-flex text-[var(--lagoon-text)]">
                <ProteinIcon size={20} />
              </span>
              <div className="text-center sm:text-start">
                <p className="text-xs font-medium text-[var(--muted)]">
                  {lang === 'ar' ? 'بروتين' : 'Protein'}
                </p>
                <p className="font-display-brand text-[15px] sm:text-[16px] font-semibold text-[var(--ink)]">
                  {dish.nutrition.protein}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 border-x border-[var(--line)] px-2">
              <span className="hidden sm:inline-flex text-[var(--lagoon-text)]">
                <CarbsIcon size={20} />
              </span>
              <div className="text-center sm:text-start">
                <p className="text-xs font-medium text-[var(--muted)]">
                  {lang === 'ar' ? 'كارب' : 'Carbs'}
                </p>
                <p className="font-display-brand text-[15px] sm:text-[16px] font-semibold text-[var(--ink)]">
                  {dish.nutrition.carbs}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 px-2">
              <span className="hidden sm:inline-flex text-[var(--lagoon-text)]">
                <FatsIcon size={20} />
              </span>
              <div className="text-center sm:text-start">
                <p className="text-xs font-medium text-[var(--muted)]">
                  {lang === 'ar' ? 'دهون' : 'Fats'}
                </p>
                <p className="font-display-brand text-[15px] sm:text-[16px] font-semibold text-[var(--ink)]">
                  {dish.nutrition.fats}
                </p>
              </div>
            </div>
          </div>

          {/* Full Dish Description (no line limit) */}
          <p className="mt-4 text-[15px] sm:text-[16px] leading-[25px] text-[var(--muted)]">
            {dish.fullDescription[lang]}
          </p>
        </div>
      </div>

      {/* ================= PINNED BOTTOM ACTION BAR (portaled to body so it stays fixed while scrolling) ================= */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line)] bg-[var(--surface)] px-3.5 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] sm:px-6"
            style={{ boxShadow: '0 -6px 20px rgba(23, 48, 46, 0.08)' }}
          >
            <div className="mx-auto flex w-full max-w-2xl flex-row items-center gap-2.5 sm:gap-3">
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

              {/* Primary Action: 3-state button (Add to Cart / Added to Cart / Update cart) */}
              <button
                type="button"
                onClick={handlePrimaryCartAction}
                aria-live={buttonState === 'added' ? 'polite' : undefined}
                aria-label={
                  buttonState === 'added'
                    ? lang === 'ar'
                      ? 'تمت الإضافة إلى السلة'
                      : 'Added to cart'
                    : buttonState === 'update'
                      ? lang === 'ar'
                        ? `تحديث السلة إلى ${quantity} عناصر`
                        : `Update cart to ${quantity} ${quantity === 1 ? 'item' : 'items'}`
                      : undefined
                }
                className={`inline-flex h-[50px] min-h-[50px] sm:h-[52px] sm:min-h-[52px] flex-1 items-center justify-center whitespace-nowrap rounded-[var(--radius-pill)] px-4 sm:px-6 font-display-brand text-[15px] sm:text-base font-semibold transition-colors duration-200 ${
                  buttonState === 'added'
                    ? 'border border-[var(--lagoon)]/45 bg-[color-mix(in_srgb,var(--lagoon)_12%,var(--surface))] text-[var(--lagoon-text)] cursor-default'
                    : 'bg-[var(--lagoon)] text-[var(--on-lagoon)] hover:brightness-105 active:scale-[0.985] cursor-pointer'
                }`}
              >
                <span
                  key={buttonState}
                  className="animate-btn-label-in inline-flex items-center justify-center gap-2 sm:gap-2.5"
                >
                  {buttonState === 'added' ? (
                    <>
                      <CheckIcon size={18} className="shrink-0" />
                      <span>
                        {lang === 'ar' ? 'تمت الإضافة للسلة' : 'Added to Cart'}
                      </span>
                    </>
                  ) : (
                    <>
                      <CartIcon size={18} className="shrink-0" />
                      <span>
                        {buttonState === 'update'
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
                </span>
              </button>
            </div>
          </div>,
          document.body
        )}
    </main>
  );
};
