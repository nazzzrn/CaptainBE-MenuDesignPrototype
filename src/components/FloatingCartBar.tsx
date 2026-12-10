import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useCart } from '../context/CartContext';
import { formatKD } from '../data/menuData';
import { CartIcon, ChevronLeftIcon, ChevronRightIcon } from './Icons';

interface FloatingCartBarProps {
  lang: 'en' | 'ar';
  visible: boolean;
  stackedAboveDetailBar?: boolean;
  onOpenCart: () => void;
}

export const FloatingCartBar: React.FC<FloatingCartBarProps> = ({
  lang,
  visible,
  stackedAboveDetailBar = false,
  onOpenCart,
}) => {
  const { totalItems, itemsTotalKD, cartBumpKey } = useCart();
  const shouldShow = visible && totalItems > 0;

  const [mounted, setMounted] = useState(shouldShow);
  const [isLeaving, setIsLeaving] = useState(false);
  const leaveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (shouldShow) {
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
        leaveTimerRef.current = null;
      }
      setIsLeaving(false);
      setMounted(true);
    } else if (mounted) {
      setIsLeaving(true);
      leaveTimerRef.current = window.setTimeout(() => {
        setMounted(false);
        setIsLeaving(false);
        leaveTimerRef.current = null;
      }, 210);
    }

    return () => {
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
      }
    };
  }, [shouldShow, mounted]);

  if (!mounted || typeof document === 'undefined') return null;

  const Chevron = lang === 'ar' ? ChevronLeftIcon : ChevronRightIcon;

  const countLabel =
    lang === 'ar'
      ? totalItems === 1
        ? 'تمت إضافة صنف واحد'
        : `تمت إضافة ${totalItems} أصناف`
      : totalItems === 1
        ? '1 item added'
        : `${totalItems} items added`;

  const bottomClass = stackedAboveDetailBar
    ? 'bottom-[calc(82px+env(safe-area-inset-bottom))] sm:bottom-[calc(86px+env(safe-area-inset-bottom))]'
    : 'bottom-[calc(12px+env(safe-area-inset-bottom))] sm:bottom-[calc(16px+env(safe-area-inset-bottom))]';

  return createPortal(
    <div
      role="region"
      aria-label={lang === 'ar' ? 'ملخص السلة' : 'Cart summary'}
      className={`pointer-events-none fixed inset-x-3 z-30 flex justify-center sm:inset-x-6 ${bottomClass}`}
    >
      <button
        type="button"
        onClick={onOpenCart}
        className={`pointer-events-auto flex w-full max-w-[560px] items-center justify-between gap-3 rounded-[var(--radius-pill)] bg-[var(--lagoon)] text-[var(--on-lagoon)] transition-all hover:brightness-105 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lagoon-light)] cursor-pointer ${
          stackedAboveDetailBar
            ? 'px-4 py-2.5 sm:px-5'
            : 'px-4 py-3 sm:px-5 sm:py-3.5'
        } ${
          isLeaving
            ? 'animate-floating-bar-out'
            : 'animate-floating-bar-in'
        }`}
        style={{ boxShadow: '0 12px 32px rgba(0, 0, 0, 0.24)' }}
      >
        {/* Start: Cart icon + count + total */}
        <div
          key={cartBumpKey}
          aria-live="polite"
          className="animate-badge-pop flex min-w-0 items-center gap-2.5"
        >
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15">
            <CartIcon size={17} />
          </span>
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5 text-start">
            <span className="font-display-brand text-[14px] sm:text-[15px] font-semibold leading-tight">
              {countLabel}
            </span>
            <span aria-hidden="true" className="opacity-60">
              ·
            </span>
            <span
              dir="ltr"
              className="font-mono-brand text-[13.5px] sm:text-[14.5px] font-semibold leading-tight"
            >
              {formatKD(itemsTotalKD, lang)}
            </span>
          </div>
        </div>

        {/* End: View Cart + Chevron */}
        <span className="inline-flex shrink-0 items-center gap-1 font-display-brand text-[14px] sm:text-[15px] font-semibold">
          <span>{lang === 'ar' ? 'عرض السلة' : 'View Cart'}</span>
          <Chevron size={18} />
        </span>
      </button>
    </div>,
    document.body
  );
};
