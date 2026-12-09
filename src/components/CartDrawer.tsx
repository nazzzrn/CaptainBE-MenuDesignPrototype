import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useCart } from '../context/CartContext';
import { Dish, formatKD } from '../data/menuData';
import { DishImage } from './DishImage';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ClearIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
} from './Icons';

interface CartDrawerProps {
  isOpen: boolean;
  lang: 'en' | 'ar';
  onClose: () => void;
  onBrowseMenu: () => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  lang,
  onClose,
  onBrowseMenu,
  onProceedToCheckout,
}) => {
  const {
    items,
    totalItems,
    itemsTotalKD,
    deliveryFeeKD,
    grandTotalKD,
    updateQuantity,
    removeItem,
  } = useCart();

  const [isClosing, setIsClosing] = useState(false);
  const [pendingRemoveDish, setPendingRemoveDish] = useState<Dish | null>(null);
  const [isConfirmClosing, setIsConfirmClosing] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const confirmSheetRef = useRef<HTMLDivElement | null>(null);
  const confirmNoBtnRef = useRef<HTMLButtonElement | null>(null);
  const confirmTriggerRef = useRef<HTMLElement | null>(null);
  const confirmCloseTimerRef = useRef<number | null>(null);

  const openRemoveConfirm = (
    dish: Dish,
    triggerEl: HTMLElement | null
  ) => {
    if (confirmCloseTimerRef.current !== null) {
      window.clearTimeout(confirmCloseTimerRef.current);
      confirmCloseTimerRef.current = null;
    }
    confirmTriggerRef.current = triggerEl;
    setIsConfirmClosing(false);
    setPendingRemoveDish(dish);
  };

  const closeRemoveConfirm = useCallback(
    (restoreFocus = true) => {
      if (!pendingRemoveDish || isConfirmClosing) return;
      setIsConfirmClosing(true);
      confirmCloseTimerRef.current = window.setTimeout(() => {
        setIsConfirmClosing(false);
        setPendingRemoveDish(null);
        confirmCloseTimerRef.current = null;
        if (restoreFocus) {
          confirmTriggerRef.current?.focus?.();
        }
      }, 190);
    },
    [pendingRemoveDish, isConfirmClosing]
  );

  const handleConfirmRemove = () => {
    if (!pendingRemoveDish) return;
    const idToRemove = pendingRemoveDish.id;
    setIsConfirmClosing(true);
    confirmCloseTimerRef.current = window.setTimeout(() => {
      removeItem(idToRemove);
      setIsConfirmClosing(false);
      setPendingRemoveDish(null);
      confirmCloseTimerRef.current = null;
      closeBtnRef.current?.focus();
    }, 170);
  };

  // Focus "No" (safe choice) when the in-cart confirmation sheet opens
  useEffect(() => {
    if (!pendingRemoveDish) return;
    const t = window.setTimeout(() => {
      confirmNoBtnRef.current?.focus();
    }, 30);
    return () => window.clearTimeout(t);
  }, [pendingRemoveDish]);

  useEffect(() => {
    if (!isOpen) return;
    setIsClosing(false);
    setPendingRemoveDish(null);
    setIsConfirmClosing(false);
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 40);

    return () => {
      window.clearTimeout(focusTimer);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      if (confirmCloseTimerRef.current !== null) {
        window.clearTimeout(confirmCloseTimerRef.current);
      }
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen]);

  const requestClose = useCallback(
    (afterClose?: () => void) => {
      if (isClosing) return;
      setPendingRemoveDish(null);
      setIsConfirmClosing(false);
      setIsClosing(true);
      closeTimerRef.current = window.setTimeout(() => {
        setIsClosing(false);
        onClose();
        afterClose?.();
      }, 210);
    },
    [isClosing, onClose]
  );

  // Escape dismissal & focus trap (confirmation sheet takes priority when open)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (pendingRemoveDish) {
          closeRemoveConfirm(true);
        } else {
          requestClose();
        }
        return;
      }

      const activeContainer = pendingRemoveDish
        ? confirmSheetRef.current
        : panelRef.current;

      if (e.key === 'Tab' && activeContainer) {
        const focusables = Array.from(
          activeContainer.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (e.shiftKey) {
          if (active === first || !activeContainer.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (active === last || !activeContainer.contains(active)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, pendingRemoveDish, closeRemoveConfirm, requestClose]);

  if (!isOpen) return null;

  const BackIcon = lang === 'ar' ? ArrowRightIcon : ArrowLeftIcon;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="presentation"
    >
      {/* Desktop dimmed overlay (hidden on mobile where panel is full-screen) */}
      <div
        aria-hidden="true"
        onClick={() => requestClose()}
        className={`fixed inset-0 hidden md:block bg-[var(--deep)]/55 backdrop-blur-[2px] ${
          isClosing ? 'animate-cart-backdrop-out' : 'animate-cart-backdrop-in'
        }`}
      />

      {/* Responsive Container: Full-screen page on mobile, right-sliding side panel on desktop */}
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="your-cart-heading"
        className={`relative z-10 flex h-full w-full flex-col bg-[var(--bg)] text-[var(--ink)] md:w-[460px] lg:w-[490px] md:border-s md:border-[var(--line)] ${
          isClosing ? 'animate-cart-panel-out' : 'animate-cart-panel-in'
        }`}
        style={{ boxShadow: 'var(--shadow-lift)' }}
      >
        {/* Top Bar: Back Arrow (Mobile) / Close Button (Desktop) + "Your Cart" Title */}
        <div className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--surface)] px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => requestClose()}
              aria-label={
                lang === 'ar' ? 'العودة من السلة' : 'Back from cart'
              }
              className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] text-[var(--ink)] transition-colors hover:bg-[var(--sand)] active:scale-95 cursor-pointer"
            >
              <BackIcon size={21} />
            </button>

            <div>
              <h2
                id="your-cart-heading"
                className="font-display-brand text-[20px] sm:text-[22px] font-semibold leading-tight text-[var(--ink)]"
              >
                {lang === 'ar' ? 'سلة طلباتك' : 'Your Cart'}
              </h2>
              {totalItems > 0 && (
                <p className="text-xs font-medium text-[var(--muted)]">
                  {lang === 'ar'
                    ? `${totalItems} عناصر في السلة`
                    : `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`}
                </p>
              )}
            </div>
          </div>

          {/* Desktop corner close X button for familiarity */}
          <button
            type="button"
            onClick={() => requestClose()}
            aria-label={lang === 'ar' ? 'إغلاق السلة' : 'Close cart'}
            className="hidden md:inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-pill)] text-[var(--muted)] transition-colors hover:bg-[var(--sand)] hover:text-[var(--ink)] active:scale-95 cursor-pointer"
          >
            <ClearIcon size={19} />
          </button>
        </div>

        {/* Cart Body: Scrollable Item Rows or Empty State */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {items.length === 0 ? (
            /* Empty Cart State */
            <div className="flex h-full min-h-[320px] flex-col items-center justify-center px-4 text-center">
              <div className="inline-flex h-18 w-18 items-center justify-center rounded-[var(--radius-pill)] bg-[var(--sand)] text-[var(--lagoon-text)]">
                <ShoppingBagIcon size={32} />
              </div>

              <h3 className="mt-5 font-display-brand text-[20px] font-semibold text-[var(--ink)]">
                {lang === 'ar' ? 'سلتك فارغة' : 'Your cart is empty'}
              </h3>
              <p className="mt-1.5 max-w-[260px] text-sm text-[var(--muted)]">
                {lang === 'ar'
                  ? 'اختر أطباقك المفضلة من القائمة وأضفها إلى السلة.'
                  : 'Explore the menu and add your favourite dishes to get started.'}
              </p>

              <button
                type="button"
                onClick={() => requestClose(onBrowseMenu)}
                className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-[var(--radius-pill)] bg-[var(--lagoon)] px-7 font-display-brand text-[15px] font-semibold text-[var(--on-lagoon)] transition-all hover:brightness-105 active:scale-95 cursor-pointer"
              >
                {lang === 'ar' ? 'تصفح القائمة' : 'Browse menu'}
              </button>
            </div>
          ) : (
            /* Cart Item List */
            <ul className="space-y-3" aria-label={lang === 'ar' ? 'عناصر السلة' : 'Cart items'}>
              {items.map(({ dish, quantity }) => {
                const lineTotal = dish.priceKD * quantity;
                return (
                  <li
                    key={dish.id}
                    className="relative flex items-center gap-3.5 rounded-[var(--radius-lg)] border border-[var(--line)] bg-[var(--surface)] p-3 sm:p-3.5"
                    style={{ boxShadow: 'var(--shadow-card)' }}
                  >
                    {/* Dish Thumbnail */}
                    <DishImage
                      src={dish.image}
                      alt={dish.name[lang]}
                      className="h-20 w-20 shrink-0 rounded-[14px]"
                    />

                    {/* Name, Unit Price, Quantity Stepper, and Line Total */}
                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate font-display-brand text-[15px] font-semibold leading-snug text-[var(--ink)]">
                            {dish.name[lang]}
                          </h3>
                          <p className="mt-0.5 text-xs font-medium text-[var(--muted)]">
                            {formatKD(dish.priceKD, lang)}{' '}
                            {lang === 'ar' ? 'للقطعة' : 'each'}
                          </p>
                        </div>

                        {/* Remove (X) Button — asks for confirmation before removing */}
                        <button
                          type="button"
                          onClick={(e) =>
                            openRemoveConfirm(dish, e.currentTarget)
                          }
                          aria-label={
                            lang === 'ar'
                              ? `حذف ${dish.name.ar} من السلة`
                              : `Remove ${dish.name.en} from cart`
                          }
                          className="-mt-1 -me-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-pill)] text-[var(--muted)] transition-colors hover:bg-[var(--sand)] hover:text-[var(--danger)] active:scale-95 cursor-pointer"
                        >
                          <ClearIcon size={16} />
                        </button>
                      </div>

                      {/* Bottom Row: [ − 1 + ] Stepper & Line Total */}
                      <div className="flex items-center justify-between gap-2">
                        <div
                          role="group"
                          aria-label={
                            lang === 'ar'
                              ? `كمية ${dish.name.ar}`
                              : `Quantity for ${dish.name.en}`
                          }
                          className="inline-flex h-9 items-center rounded-[var(--radius-pill)] border border-[var(--line)] bg-[var(--bg)] px-1"
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              if (quantity <= 1) {
                                openRemoveConfirm(dish, e.currentTarget);
                              } else {
                                updateQuantity(dish.id, quantity - 1);
                              }
                            }}
                            aria-label={
                              lang === 'ar'
                                ? `إنقاص كمية ${dish.name.ar}`
                                : `Decrease ${dish.name.en} quantity`
                            }
                            className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-pill)] text-[var(--ink)] transition-colors hover:bg-[var(--sand)] active:scale-92 cursor-pointer"
                          >
                            <MinusIcon size={14} />
                          </button>

                          <span
                            aria-live="polite"
                            className="min-w-[28px] text-center font-display-brand text-sm font-semibold text-[var(--ink)] select-none"
                          >
                            {quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(dish.id, quantity + 1)
                            }
                            aria-label={
                              lang === 'ar'
                                ? `زيادة كمية ${dish.name.ar}`
                                : `Increase ${dish.name.en} quantity`
                            }
                            className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-pill)] text-[var(--ink)] transition-colors hover:bg-[var(--sand)] active:scale-92 cursor-pointer"
                          >
                            <PlusIcon size={14} />
                          </button>
                        </div>

                        <span className="font-display-brand text-[15px] font-bold text-[var(--lagoon-text)]">
                          {formatKD(lineTotal, lang)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Summary & "Proceed to Checkout" Footer (shown only when cart has items) */}
        {items.length > 0 && (
          <div className="border-t border-[var(--line)] bg-[var(--surface)] px-4 py-4 sm:px-6 sm:py-5">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-[var(--muted)]">
                <span>{lang === 'ar' ? 'مجموع الأصناف' : 'Items total'}</span>
                <span className="font-mono-brand font-medium text-[var(--ink)]">
                  {formatKD(itemsTotalKD, lang)}
                </span>
              </div>

              <div className="flex items-center justify-between text-[var(--muted)]">
                <span>{lang === 'ar' ? 'رسوم التوصيل' : 'Delivery fee'}</span>
                <span className="font-mono-brand font-medium text-[var(--ink)]">
                  {formatKD(deliveryFeeKD, lang)}
                </span>
              </div>

              <div className="my-2.5 border-t border-[var(--line)]" />

              <div className="flex items-baseline justify-between pt-0.5">
                <span className="font-display-brand text-base font-semibold text-[var(--ink)]">
                  {lang === 'ar' ? 'الإجمالي' : 'Total'}
                </span>
                <span className="font-display-brand text-[20px] font-bold text-[var(--ink)]">
                  {formatKD(grandTotalKD, lang)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onProceedToCheckout();
              }}
              className="mt-4 inline-flex h-[52px] w-full items-center justify-center rounded-[var(--radius-pill)] bg-[var(--lagoon)] px-6 font-display-brand text-[15px] sm:text-base font-semibold text-[var(--on-lagoon)] transition-all hover:brightness-105 active:scale-[0.985] cursor-pointer"
            >
              {lang === 'ar' ? 'إضافة تفاصيل التوصيل' : 'Add delivery details'}
            </button>
          </div>
        )}

        {/* In-Cart Bottom Confirmation Sheet (lives strictly inside the cart screen/panel) */}
        {pendingRemoveDish && (
          <div
            className="absolute inset-0 z-30 flex flex-col justify-end overflow-hidden"
            role="presentation"
          >
            {/* Light dim over the rest of the cart (tapping outside cancels without removing) */}
            <div
              aria-hidden="true"
              onClick={() => closeRemoveConfirm(true)}
              className={`absolute inset-0 bg-[var(--deep)]/35 backdrop-blur-[1px] ${
                isConfirmClosing
                  ? 'animate-cart-backdrop-out'
                  : 'animate-cart-backdrop-in'
              }`}
            />

            <div
              ref={confirmSheetRef}
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="remove-confirm-title"
              aria-describedby="remove-confirm-dish"
              className={`relative z-10 rounded-t-[24px] border-t border-[var(--line)] bg-[var(--surface)] px-5 pt-5 pb-[calc(20px+env(safe-area-inset-bottom))] ${
                isConfirmClosing
                  ? 'animate-confirm-sheet-out'
                  : 'animate-confirm-sheet-in'
              }`}
              style={{ boxShadow: '0 -12px 32px rgba(23, 48, 46, 0.18)' }}
            >
              <div className="flex items-center gap-3.5">
                <DishImage
                  src={pendingRemoveDish.image}
                  alt={pendingRemoveDish.name[lang]}
                  className="h-14 w-14 shrink-0 rounded-[12px]"
                />
                <div className="min-w-0 flex-1">
                  <h3
                    id="remove-confirm-title"
                    className="font-display-brand text-[17px] font-semibold leading-snug text-[var(--ink)]"
                  >
                    {lang === 'ar' ? 'إزالة من السلة؟' : 'Remove from cart?'}
                  </h3>
                  <p
                    id="remove-confirm-dish"
                    className="mt-0.5 truncate text-sm font-medium text-[var(--muted)]"
                  >
                    {pendingRemoveDish.name[lang]}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <button
                  ref={confirmNoBtnRef}
                  type="button"
                  onClick={() => closeRemoveConfirm(true)}
                  className="inline-flex h-12 flex-1 items-center justify-center rounded-[var(--radius-pill)] border border-[var(--line)] bg-[var(--bg)] px-5 font-display-brand text-[15px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--sand)] active:scale-[0.98] cursor-pointer"
                >
                  {lang === 'ar' ? 'لا' : 'No'}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmRemove}
                  className="inline-flex h-12 flex-1 items-center justify-center rounded-[var(--radius-pill)] bg-[var(--danger)] px-5 font-display-brand text-[15px] font-semibold text-white transition-all hover:brightness-105 active:scale-[0.98] cursor-pointer"
                >
                  {lang === 'ar' ? 'نعم، إزالة' : 'Yes, remove'}
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
