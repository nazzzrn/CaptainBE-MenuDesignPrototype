import React from 'react';
import { formatShortAddress } from '../config/delivery.config';
import { RESTAURANT_CONFIG } from '../config/restaurant.config';
import { formatKD } from '../data/menuData';
import { PlacedOrderInfo } from './CheckoutScreen';

interface OrderConfirmationScreenProps {
  order: PlacedOrderInfo;
  lang: 'en' | 'ar';
  onBackToMenu: () => void;
}

export const OrderConfirmationScreen: React.FC<
  OrderConfirmationScreenProps
> = ({ order, lang, onBackToMenu }) => {
  return (
    <main className="animate-screen-in mx-auto w-full max-w-lg px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
      <div
        className="flex flex-col items-center rounded-[var(--radius-xl)] border border-[var(--line)] bg-[var(--surface)] px-6 py-9 text-center sm:px-9 sm:py-11"
        style={{ boxShadow: 'var(--shadow-lift)' }}
      >
        {/* Animated Check Icon */}
        <div
          aria-hidden="true"
          className="animate-success-pop relative inline-flex h-20 w-20 items-center justify-center rounded-[var(--radius-pill)] bg-[var(--lagoon)] text-[var(--on-lagoon)] shadow-md"
        >
          <svg
            width={38}
            height={38}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path className="animate-success-check" d="M20 6 9 17l-5-5" />
          </svg>
        </div>

        {/* Title */}
        <h1 className="mt-6 font-display-brand text-[26px] sm:text-[30px] font-semibold tracking-tight text-[var(--ink)]">
          {lang === 'ar' ? 'تم استلام طلبك!' : 'Order placed!'}
        </h1>

        <p className="mt-2 max-w-sm text-sm sm:text-[15px] leading-relaxed text-[var(--muted)]">
          {lang === 'ar'
            ? `وصل طلبك إلى مطبخ ${RESTAURANT_CONFIG.name.ar} وجاري تحضيره الآن.`
            : `Your order has been sent straight to the ${RESTAURANT_CONFIG.name.en} kitchen and is now being prepared.`}
        </p>

        {/* Order Number & Summary Tile (CaptainBE Soft Sand Stat Tile + Mono Order Number) */}
        <div className="mt-6 w-full rounded-[var(--radius-lg)] border border-[var(--line)] bg-[var(--sand)]/65 px-5 py-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[var(--muted)]">
              {lang === 'ar' ? 'رقم الطلب' : 'Order number'}
            </span>
            <span className="font-mono-brand text-sm font-semibold text-[var(--ink)]">
              {order.orderNumber}
            </span>
          </div>

          {order.deliveryDetails?.fullName && (
            <p className="mt-2 border-t border-[var(--line)]/80 pt-2 text-start text-xs font-medium text-[var(--muted)]">
              {lang === 'ar'
                ? `التوصيل إلى ${order.deliveryDetails.fullName}، ${formatShortAddress(order.deliveryDetails)}`
                : `Delivering to ${order.deliveryDetails.fullName}, ${formatShortAddress(order.deliveryDetails)}`}
            </p>
          )}

          <div className="my-2.5 border-t border-[var(--line)]" />

          <div className="flex items-center justify-between text-sm">
            <span className="text-[var(--muted)]">
              {lang === 'ar' ? 'طريقة الدفع' : 'Payment'}
            </span>
            <span className="font-medium text-[var(--ink)]">
              {order.paymentLabel[lang]}
            </span>
          </div>

          <div className="mt-2 flex items-baseline justify-between text-sm">
            <span className="text-[var(--muted)]">
              {lang === 'ar' ? 'الإجمالي' : 'Total'}
            </span>
            <span className="font-display-brand text-base font-bold text-[var(--lagoon-text)]">
              {formatKD(order.totalKD, lang)}
            </span>
          </div>
        </div>

        {/* Prominent "Back to menu" CTA */}
        <button
          type="button"
          onClick={onBackToMenu}
          className="mt-7 inline-flex h-[52px] w-full items-center justify-center rounded-[var(--radius-pill)] bg-[var(--lagoon)] px-6 font-display-brand text-[15.5px] sm:text-base font-semibold text-[var(--on-lagoon)] transition-all hover:brightness-105 active:scale-[0.985] cursor-pointer"
        >
          {lang === 'ar' ? 'العودة إلى القائمة' : 'Back to menu'}
        </button>
      </div>
    </main>
  );
};
