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
  onQuickAdd?: (dish: Dish) => void;
}

export const DishCard: React.FC<DishCardProps> = ({
  dish,
  lang,
  onOpenDetail,
  onQuickAdd,
}) => {
  const { items } = useCart();
  const itemQtyInCart =
    items.find((entry) => entry.dish.id === dish.id)?.quantity ?? 0;

  const [showAddedCheck, setShowAddedCheck] = useState(false);
  const checkTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (checkTimerRef.current !== null) {
        window.clearTimeout(checkTimerRef.current);
      }
    };
  }, []);

  const ArrowChevron = lang === 'ar' ? ChevronLeftIcon : ChevronRightIcon;

  const handleCartTap = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();

    onQuickAdd?.(dish);

    setShowAddedCheck(true);
    if (checkTimerRef.current !== null) {
      window.clearTimeout(checkTimerRef.current);
    }
    checkTimerRef.current = window.setTimeout(() => {
      setShowAddedCheck(false);
      checkTimerRef.current = null;
    }, 1000);
  };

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
    <article
      onClick={() => onOpenDetail(dish)}
      className="group relative flex h-full w-full flex-col overflow-visible rounded-[16px] md:rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-[7px] md:p-[var(--card-pad)] transition-all duration-200 hover:border-[var(--lagoon)]/50 md:hover:-translate-y-0.5 active:scale-[0.99] cursor-pointer"
      style={{ boxShadow: 'var(--shadow-card)' }}
    >
      {/* 44x44px touch hit-area; highlighted round cart badge overlaps top-end corner */}
      <button
        type="button"
        onClick={handleCartTap}
        aria-label={cartAriaLabel}
        className="absolute -top-[10px] -end-[10px] z-20 flex h-11 w-11 items-start justify-end rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--lagoon)] cursor-pointer"
      >
        <span
          className={`relative flex h-[35px] w-[35px] md:h-[36px] md:w-[36px] items-center justify-center rounded-full ring-2 ring-[var(--bg)] transition-all duration-150 md:hover:scale-105 active:scale-90 ${cartCircleStateClass}`}
        >
          {showAddedCheck ? (
            <CheckIcon
              size={16}
              strokeWidth={2.4}
              className="animate-mobile-check md:w-[16px] md:h-[16px]"
            />
          ) : (
            <CartIcon
              size={17}
              strokeWidth={2.25}
              className="-rotate-12 rtl:rotate-12 transition-transform duration-200 group-hover:-rotate-6 rtl:group-hover:rotate-6 md:w-[17px] md:h-[17px]"
            />
          )}

          {isInCart && (
            <span
              key={itemQtyInCart}
              aria-hidden="true"
              className="animate-badge-pop absolute -top-1.5 -start-1.5 inline-flex min-h-[16px] min-w-[16px] md:min-h-[17px] md:min-w-[17px] items-center justify-center rounded-full bg-[var(--deep)] px-1 font-display-brand text-[9.5px] md:text-[10px] font-bold leading-none text-[var(--on-deep)] ring-[1.5px] ring-[var(--bg)]"
            >
              {itemQtyInCart}
            </span>
          )}
        </span>
      </button>

      {/* 1:1 Square on Mobile; 4:3 Landscape on Desktop/Laptop (>=768px) */}
      <div className="relative aspect-square md:aspect-[4/3] w-full shrink-0 overflow-hidden rounded-[11px] md:rounded-[14px]">
        <div className="absolute inset-0">
          <DishImage
            src={dish.image}
            alt={dish.name[lang]}
            focalPoint={dish.focalPoint}
            className="h-full w-full"
            imgClassName="md:group-hover:scale-[1.04] transition-transform duration-500"
          />
        </div>
      </div>

      {/* Compact Single Bottom Row: Fixed 2-line Name + Price directly below, Round Arrow Vertically Centered */}
      <div className="mt-2 md:mt-2.5 flex flex-1 items-center justify-between gap-1 md:gap-2 px-0.5 md:px-0 md:pb-0.5">
        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <h3 className="line-clamp-2 min-h-[2.48em] md:min-h-[2.6em] font-display-brand text-[11.5px] md:text-[15px] font-semibold md:font-medium leading-[1.24] md:leading-[1.3] text-[var(--ink)] transition-colors group-hover:text-[var(--lagoon-text)]">
            {dish.name[lang]}
          </h3>
          <span className="mt-0.5 md:mt-1.5 font-display-brand text-[11px] md:text-[14.5px] font-bold leading-tight text-[var(--lagoon-text)]">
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
          className="inline-flex h-6 w-6 md:h-8 md:w-8 shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)]/75 text-[var(--ink)] transition-colors hover:border-[var(--lagoon)] hover:text-[var(--lagoon)] active:scale-90 cursor-pointer"
        >
          <ArrowChevron size={13} className="md:w-[16px] md:h-[16px]" />
        </button>
      </div>
    </article>
  );
};
