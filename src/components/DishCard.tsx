import React, { useEffect, useRef, useState } from 'react';
import { useCart } from '../context/CartContext';
import { Dish, formatKD } from '../data/menuData';
import { DishImage } from './DishImage';
import {
  CartIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from './Icons';

interface DishCardProps {
  dish: Dish;
  lang: 'en' | 'ar';
  onOpenDetail: (dish: Dish) => void;
  onMobileQuickAdd?: (dish: Dish, sourceRect: DOMRect) => void;
}

export const DishCard: React.FC<DishCardProps> = ({
  dish,
  lang,
  onOpenDetail,
  onMobileQuickAdd,
}) => {
  const { items } = useCart();
  const itemQtyInCart =
    items.find((entry) => entry.dish.id === dish.id)?.quantity ?? 0;

  const [showAddedCheck, setShowAddedCheck] = useState(false);
  const checkTimerRef = useRef<number | null>(null);
  const mobileCartCircleRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    return () => {
      if (checkTimerRef.current !== null) {
        window.clearTimeout(checkTimerRef.current);
      }
    };
  }, []);

  const ArrowChevron = lang === 'ar' ? ChevronLeftIcon : ChevronRightIcon;

  const handleCartTap = (
    e: React.MouseEvent<HTMLButtonElement>,
    circleRef: React.RefObject<HTMLSpanElement | null>
  ) => {
    e.stopPropagation();
    e.preventDefault();

    const rect =
      circleRef.current?.getBoundingClientRect() ??
      e.currentTarget.getBoundingClientRect();

    onMobileQuickAdd?.(dish, rect);

    setShowAddedCheck(true);
    if (checkTimerRef.current !== null) {
      window.clearTimeout(checkTimerRef.current);
    }
    checkTimerRef.current = window.setTimeout(() => {
      setShowAddedCheck(false);
      checkTimerRef.current = null;
    }, 1000);
  };

  const desktopCartCircleRef = useRef<HTMLSpanElement | null>(null);
  const isInCart = itemQtyInCart > 0;

  const cartAriaLabel = isInCart
    ? lang === 'ar'
      ? `في السلة: ${itemQtyInCart}. أضف واحداً آخر`
      : `In cart: ${itemQtyInCart}. Add one more`
    : lang === 'ar'
      ? 'أضف إلى السلة'
      : 'Add to cart';

  const cartCircleStateClass = isInCart
    ? 'bg-[var(--lagoon)] text-[var(--on-lagoon)] hover:brightness-110'
    : 'bg-[color-mix(in_srgb,var(--lagoon)_16%,var(--surface))] text-[var(--lagoon)] hover:bg-[color-mix(in_srgb,var(--lagoon)_26%,var(--surface))]';

  return (
    <>
      {/* ================= MOBILE VERTICAL CARD (< 768px) ================= */}
      <article
        onClick={() => onOpenDetail(dish)}
        className="group relative flex md:hidden h-full w-full flex-col overflow-visible rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-[var(--card-pad)] transition-colors duration-200 active:scale-[0.99] cursor-pointer"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        {/* 44x44px invisible touch hit-area; visual 31px round badge overlaps card & image top-end corner */}
        <button
          type="button"
          onClick={(e) => handleCartTap(e, mobileCartCircleRef)}
          aria-label={cartAriaLabel}
          className="absolute -top-[10px] -end-[10px] z-20 flex h-11 w-11 items-start justify-end rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--lagoon)] cursor-pointer"
        >
          <span
            ref={mobileCartCircleRef}
            className={`relative flex h-[31px] w-[31px] items-center justify-center rounded-full ring-[2.5px] ring-[var(--bg)] shadow-md transition-all duration-150 active:scale-90 ${cartCircleStateClass}`}
          >
            {showAddedCheck ? (
              <CheckIcon size={15} className="animate-mobile-check" />
            ) : (
              <CartIcon size={15} />
            )}

            {isInCart && (
              <span
                key={itemQtyInCart}
                aria-hidden="true"
                className="animate-badge-pop absolute -top-1.5 -start-1.5 inline-flex min-h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[var(--deep)] px-1 font-display-brand text-[10px] font-bold leading-none text-[var(--on-deep)] ring-[1.5px] ring-[var(--bg)]"
              >
                {itemQtyInCart}
              </span>
            )}
          </span>
        </button>

        {/* Strict 1:1 Square Dish Image */}
        <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-[14px]">
          <div className="absolute inset-0">
            <DishImage
              src={dish.image}
              alt={dish.name[lang]}
              focalPoint={dish.focalPoint}
              className="h-full w-full"
            />
          </div>
        </div>

        {/* Compact Single Bottom Row: Aligned flush with image edges (--card-pad), 9px top gap */}
        <div className="mt-[9px] flex flex-1 items-center justify-between gap-1.5">
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            <h3 className="line-clamp-2 min-h-[2.48em] font-display-brand text-[13px] font-semibold leading-[1.24] text-[var(--ink)]">
              {dish.name[lang]}
            </h3>
            <span className="mt-1 font-display-brand text-[12.5px] font-bold leading-tight text-[var(--lagoon-text)]">
              {formatKD(dish.priceKD, lang)}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetail(dish);
            }}
            aria-label={
              lang === 'ar'
                ? `افتح صفحة ${dish.name.ar}`
                : `Open ${dish.name.en} details`
            }
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] transition-colors hover:border-[var(--lagoon)] hover:text-[var(--lagoon)] active:scale-90 cursor-pointer"
          >
            <ArrowChevron size={15} />
          </button>
        </div>
      </article>

      {/* ================= TABLET & DESKTOP HORIZONTAL CARD (>= 768px) ================= */}
      <article
        onClick={() => onOpenDetail(dish)}
        className="group relative hidden md:flex h-[164px] w-full items-stretch overflow-visible rounded-[var(--radius-lg)] border border-[var(--line)] bg-[var(--surface)] transition-all duration-200 hover:border-[var(--lagoon)]/50 hover:-translate-y-0.5 cursor-pointer"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        {/* Top-End Corner Cart Button on Desktop/Tablet (half over card, half outside, cut-out ring) */}
        <button
          type="button"
          onClick={(e) => handleCartTap(e, desktopCartCircleRef)}
          aria-label={cartAriaLabel}
          className="absolute -top-[12px] -end-[12px] z-20 flex h-11 w-11 items-start justify-end rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lagoon)] cursor-pointer"
        >
          <span
            ref={desktopCartCircleRef}
            className={`relative flex h-[32px] w-[32px] items-center justify-center rounded-full ring-[2.5px] ring-[var(--bg)] shadow-md transition-all duration-150 hover:scale-105 active:scale-90 ${cartCircleStateClass}`}
          >
            {showAddedCheck ? (
              <CheckIcon size={15} className="animate-mobile-check" />
            ) : (
              <CartIcon size={15} />
            )}

            {isInCart && (
              <span
                key={itemQtyInCart}
                aria-hidden="true"
                className="animate-badge-pop absolute -top-1.5 -start-1.5 inline-flex min-h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[var(--deep)] px-1 font-display-brand text-[10px] font-bold leading-none text-[var(--on-deep)] ring-[1.5px] ring-[var(--bg)]"
              >
                {itemQtyInCart}
              </span>
            )}
          </span>
        </button>

        {/* Fixed ~41% Width & Full Card Height Image Area */}
        <div className="relative h-full w-[41%] shrink-0 overflow-hidden rounded-[18px]">
          <div className="absolute inset-0">
            <DishImage
              src={dish.image}
              alt={dish.name[lang]}
              focalPoint={dish.focalPoint}
              className="h-full w-full"
              imgClassName="group-hover:scale-[1.05] transition-transform duration-500"
            />
          </div>
        </div>

        {/* ~59% Text & Bottom-End Arrow Area */}
        <div className="relative flex min-w-0 flex-1 flex-col justify-center gap-2 py-3.5 ps-3.5 pe-7">
          <h3 className="line-clamp-2 min-h-[2.6em] font-display-brand text-[14px] font-semibold leading-[1.3] text-[var(--ink)] transition-colors group-hover:text-[var(--lagoon-text)]">
            {dish.name[lang]}
          </h3>

          <span className="font-display-brand text-[13.5px] font-bold text-[var(--lagoon-text)]">
            {formatKD(dish.priceKD, lang)}
          </span>

          {/* Bottom-End Corner: Bare Arrow Icon Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetail(dish);
            }}
            aria-label={
              lang === 'ar'
                ? `افتح صفحة ${dish.name.ar}`
                : `Open ${dish.name.en} details`
            }
            className="absolute bottom-2.5 end-2 inline-flex h-8 w-8 items-center justify-center rounded-[10px] text-[var(--ink)] transition-all group-hover:text-[var(--lagoon)] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 active:scale-92 cursor-pointer"
          >
            <ArrowChevron size={18} />
          </button>
        </div>
      </article>
    </>
  );
};
