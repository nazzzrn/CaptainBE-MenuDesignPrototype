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
  onOpenCart: () => void;
}

export const DishDetailScreen: React.FC<DishDetailScreenProps> = ({
  dishes,
  currentIndex,
  lang,
  onBack,
  onNavigateIndex,
  transitionDir,
  onAddToCart,
  onOpenCart,
}) => {
  const { totalItems, cartBumpKey } = useCart();
  const total = dishes.length;
  const dish = dishes[currentIndex];

  const [quantity, setQuantity] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] = useState<number | null>(null);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  // Reset quantity and feedback whenever the active dish changes
  useEffect(() => {
    setQuantity(1);
    setAddedFeedback(null);
  }, [dish.id]);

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

  const handleAdd = () => {
    const qty = quantity;
    onAddToCart(dish, qty);
    setAddedFeedback(qty);
    window.setTimeout(() => {
      setAddedFeedback((curr) => (curr === qty ? null : curr));
    }, 1500);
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
    <main className="animate-screen-in relative mx-auto w-full max-w-2xl px-4 pb-14 pt-4 sm:px-6 sm:pt-7">
      {/* Main Elevated Detail Card (Reference Image 2 structure + CaptainBE tokens) */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--line)] bg-[var(--surface)] p-3.5 sm:p-5"
        style={{ boxShadow: 'var(--shadow-lift)' }}
      >
        {/* Top Hero Image Stage with Fixed Controls + Animated Dish Photo */}
        <div className="relative">
          {/* Top Overlay Bar: Back Button (start) & Cart Badge (end) */}
          <div className="pointer-events-none absolute inset-x-3 top-3 z-30 flex items-center justify-between sm:inset-x-4 sm:top-4">
            <button
              type="button"
              onClick={onBack}
              aria-label={
                lang === 'ar' ? 'العودة إلى القائمة' : 'Back to menu listing'
              }
              className="pointer-events-auto inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-[var(--radius-sm)] text-[var(--on-deep)] [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.75))_drop-shadow(0_2px_8px_rgba(0,0,0,0.45))] transition-all hover:text-[var(--lagoon-light)] hover:scale-110 active:scale-95 cursor-pointer"
            >
              <BackIcon size={24} strokeWidth={2.35} />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={
                lang === 'ar'
                  ? `افتح السلة (${totalItems} عناصر)`
                  : `Open cart (${totalItems} ${totalItems === 1 ? 'item' : 'items'})`
              }
              className="pointer-events-auto relative inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-[var(--radius-pill)] border border-[var(--line)]/80 bg-[var(--surface)]/92 text-[var(--ink)] backdrop-blur-md transition-all hover:bg-[var(--surface)] hover:scale-105 active:scale-95 cursor-pointer"
              style={{ boxShadow: 'var(--shadow-card)' }}
            >
              <CartIcon size={20} />
              <span
                key={cartBumpKey}
                aria-live="polite"
                className="animate-badge-pop absolute -top-1 -end-1 inline-flex min-h-[21px] min-w-[21px] items-center justify-center rounded-[var(--radius-pill)] bg-[var(--lagoon)] px-1.5 font-display-brand text-[11px] font-bold text-[var(--on-lagoon)] shadow-sm"
              >
                {totalItems}
              </span>
            </button>
          </div>

          {/* BIG PREVIOUS & NEXT DISH ARROWS on Left & Right Sides of Hero Image */}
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

          {/* Animated Hero Photo (transitions in sync with content below) */}
          <div key={`hero-${dish.id}`} className={contentAnimClass}>
            <DishImage
              src={dish.image}
              alt={dish.name[lang]}
              priority
              className="h-[280px] w-full rounded-[22px] sm:h-[360px]"
            />
          </div>
        </div>

        {/* Animated Dish Content Below Hero (transitions in sync with hero image) */}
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

          {/* Dish Name & Price in KD */}
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-3">
            <h1 className="font-display-brand text-[24px] sm:text-[28px] font-semibold leading-tight tracking-tight text-[var(--ink)]">
              {dish.name[lang]}
            </h1>
            <span className="font-display-brand text-[22px] sm:text-[26px] font-bold text-[var(--lagoon-text)]">
              {formatKD(dish.priceKD, lang)}
            </span>
          </div>

          {/* Star Rating & Prep Metadata */}
          <div className="mt-2 flex items-center gap-2 text-sm">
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

          {/* Nutrition Stat Tile (CaptainBE Soft Sand Tile Style) */}
          <div
            aria-label={
              lang === 'ar' ? 'القيمة الغذائية التقريبية' : 'Nutrition facts'
            }
            className="grid grid-cols-3 rounded-[var(--radius-lg)] bg-[var(--sand)]/75 px-2 py-3.5 border border-[var(--line)]/70"
          >
            <div className="flex items-center justify-center gap-2.5 px-2">
              <span className="hidden xs:inline-flex sm:inline-flex text-[var(--lagoon-text)]">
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

            <div className="flex items-center justify-center gap-2.5 border-x border-[var(--line)] px-2">
              <span className="hidden xs:inline-flex sm:inline-flex text-[var(--lagoon-text)]">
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

            <div className="flex items-center justify-center gap-2.5 px-2">
              <span className="hidden xs:inline-flex sm:inline-flex text-[var(--lagoon-text)]">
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

          {/* Dish Description */}
          <p className="mt-4 text-[15px] sm:text-[16px] leading-[25px] text-[var(--muted)]">
            {dish.fullDescription[lang]}
          </p>

          {/* Bottom Quantity Stepper [ − 1 + ] & Prominent Lagoon "Add to Cart" CTA — Always Side by Side */}
          <div className="mt-6 flex flex-row items-center gap-2.5 sm:gap-3">
            {/* Quantity Stepper */}
            <div
              role="group"
              aria-label={lang === 'ar' ? 'الكمية' : 'Quantity'}
              className="inline-flex h-[52px] min-w-[118px] sm:min-w-[152px] shrink-0 items-center justify-between rounded-[var(--radius-pill)] border border-[var(--line)] bg-[var(--bg)] px-1.5 sm:px-2"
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
                className="min-w-[28px] sm:min-w-[36px] text-center font-display-brand text-base font-semibold text-[var(--ink)] select-none"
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

            {/* Lagoon Primary Action: Add to Cart */}
            <button
              type="button"
              onClick={handleAdd}
              className={`inline-flex h-[52px] min-h-[52px] flex-1 items-center justify-center gap-2 sm:gap-2.5 whitespace-nowrap rounded-[var(--radius-pill)] px-4 sm:px-6 font-display-brand text-[15px] sm:text-base font-semibold transition-all active:scale-[0.985] cursor-pointer ${
                addedFeedback !== null
                  ? 'bg-[var(--deep)] text-[var(--on-deep)]'
                  : 'bg-[var(--lagoon)] text-[var(--on-lagoon)] hover:brightness-105'
              }`}
            >
              {addedFeedback !== null ? (
                <>
                  <CheckIcon size={19} className="shrink-0" />
                  <span>
                    {lang === 'ar'
                      ? `تمت الإضافة (${addedFeedback})`
                      : `Added (${addedFeedback})`}
                  </span>
                </>
              ) : (
                <>
                  <CartIcon size={19} className="shrink-0" />
                  <span>
                    {lang === 'ar' ? 'أضف إلى السلة' : 'Add to Cart'}
                  </span>
                  <span
                    aria-hidden="true"
                    className="hidden sm:inline opacity-55"
                  >
                    ·
                  </span>
                  <span className="hidden sm:inline font-mono-brand text-sm font-medium">
                    {formatKD(lineTotalKD, lang)}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
