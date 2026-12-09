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
    ? 'bg-[var(--lagoon)] text-[var(--on-lagoon)] [box-shadow:var(--cart-btn-active-shadow)] hover:brightness-110'
    : 'bg-[var(--cart-btn-idle-bg)] border-[1.5px] border-[var(--cart-btn-idle-border)] text-[var(--cart-btn-idle-fg)] [box-shadow:var(--cart-btn-idle-shadow)] hover:bg-[var(--cart-btn-idle-bg-hover)]';

  return (
    <>
      {/* ================= MOBILE VERTICAL CARD (< 768px) ================= */}
      <article
        onClick={() => onOpenDetail(dish)}
        className="group relative flex md:hidden h-full w-full flex-col overflow-visible rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-[7px] transition-colors duration-200 active:scale-[0.99] cursor-pointer"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        {/* 44x44px invisible touch hit-area; visual 36px highlighted round badge with playful tilt */}
        <button
          type="button"
          onClick={(e) => handleCartTap(e, mobileCartCircleRef)}
          aria-label={cartAriaLabel}
          className="absolute -top-[10px] -end-[10px] z-20 flex h-11 w-11 items-start justify-end rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--lagoon)] cursor-pointer"
        >
          <span
            ref={mobileCartCircleRef}
            className={`relative flex h-[35px] w-[35px] items-center justify-center rounded-full ring-2 ring-[var(--bg)] transition-all duration-150 active:scale-90 ${cartCircleStateClass}`}
          >
            {showAddedCheck ? (
              <CheckIcon size={16} strokeWidth={2.4} className="animate-mobile-check" />
            ) : (
              <CartIcon
                size={17}
                strokeWidth={2.25}
                className="-rotate-12 rtl:rotate-12 transition-transform duration-200 group-hover:-rotate-6 rtl:group-hover:rotate-6"
              />
            )}

            {isInCart && (
              <span
                key={itemQtyInCart}
                aria-hidden="true"
                className="animate-badge-pop absolute -top-1.5 -start-1.5 inline-flex min-h-[16px] min-w-[16px] items-center justify-center rounded-full bg-[var(--deep)] px-1 font-display-brand text-[9.5px] font-bold leading-none text-[var(--on-deep)] ring-[1.5px] ring-[var(--bg)]"
              >
                {itemQtyInCart}
              </span>
            )}
          </span>
        </button>

        {/* Strict 1:1 Square Dish Image */}
        <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-[11px]">
          <div className="absolute inset-0">
            <DishImage
              src={dish.image}
              alt={dish.name[lang]}
              focalPoint={dish.focalPoint}
              className="h-full w-full"
            />
          </div>
        </div>

        {/* Compact Single Bottom Row: Fixed 2-line Name + Price on Start, Small Round Arrow Vertically Centered on End */}
        <div className="mt-2 flex flex-1 items-center justify-between gap-1 px-0.5">
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            <h3 className="line-clamp-2 min-h-[2.48em] font-display-brand text-[11.5px] font-semibold leading-[1.24] text-[var(--ink)]">
              {dish.name[lang]}
            </h3>
            <span className="mt-0.5 font-display-brand text-[11px] font-bold leading-tight text-[var(--lagoon-text)]">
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
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)]/75 text-[var(--ink)] transition-colors hover:border-[var(--lagoon)] hover:text-[var(--lagoon)] active:scale-90 cursor-pointer"
          >
            <ArrowChevron size={13} />
          </button>
        </div>
      </article>

      {/* ================= TABLET & DESKTOP HORIZONTAL CARD (>= 768px) ================= */}
      <article
        onClick={() => onOpenDetail(dish)}
        className="group relative hidden md:flex h-[164px] w-full items-stretch overflow-visible rounded-[var(--radius-lg)] border border-[var(--line)] bg-[var(--surface)] transition-all duration-200 hover:border-[var(--lagoon)]/50 hover:-translate-y-0.5 cursor-pointer"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        {/* Top-End Corner Cart Button on Desktop/Tablet (bigger, highlighted, playful tilt) */}
        <button
          type="button"
          onClick={(e) => handleCartTap(e, desktopCartCircleRef)}
          aria-label={cartAriaLabel}
          className="absolute -top-[10px] -end-[10px] z-20 flex h-11 w-11 items-start justify-end rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lagoon)] cursor-pointer"
        >
          <span
            ref={desktopCartCircleRef}
            className={`relative flex h-[38px] w-[38px] items-center justify-center rounded-full ring-2 ring-[var(--bg)] transition-all duration-150 hover:scale-105 active:scale-90 ${cartCircleStateClass}`}
          >
            {showAddedCheck ? (
              <CheckIcon size={17} strokeWidth={2.4} className="animate-mobile-check" />
            ) : (
              <CartIcon
                size={18}
                strokeWidth={2.25}
                className="-rotate-12 rtl:rotate-12 transition-transform duration-200 group-hover:-rotate-6 rtl:group-hover:rotate-6"
              />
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

        {/* Fixed ~44% Width & Full Height Rounded Dish Image */}
        <div
          className="relative h-full w-[44%] shrink-0 overflow-hidden rounded-[18px]"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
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

        {/* ~56% Text & Bottom-End Arrow Area */}
        <div className="relative flex min-w-0 flex-1 flex-col justify-center gap-2 py-3 ps-3.5 pe-7">
          <h3 className="line-clamp-2 min-h-[2.6em] font-display-brand text-[14.5px] font-semibold leading-[1.3] text-[var(--ink)] transition-colors group-hover:text-[var(--lagoon-text)]">
            {dish.name[lang]}
          </h3>

          <span className="font-display-brand text-[14px] font-bold text-[var(--lagoon-text)]">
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
            className="absolute bottom-2 end-1.5 inline-flex h-8 w-8 items-center justify-center rounded-[10px] text-[var(--ink)] transition-all group-hover:text-[var(--lagoon)] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 active:scale-92 cursor-pointer"
          >
            <ArrowChevron size={18} />
          </button>
        </div>
      </article>
    </>
  );
};
