import React, { useEffect, useRef, useState } from 'react';
import {
  DELIVERY_FORM_CONFIG,
  DeliveryDetails,
} from '../config/delivery.config';
import { RESTAURANT_CONFIG } from '../config/restaurant.config';
import { useCart } from '../context/CartContext';
import { formatKD } from '../data/menuData';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CardIcon,
  CashIcon,
  KnetIcon,
  SpinnerIcon,
} from './Icons';

export type PaymentMethodId = 'knet' | 'cod' | 'card';

export interface PlacedOrderInfo {
  orderNumber: string;
  paymentMethodId: PaymentMethodId;
  paymentLabel: { en: string; ar: string };
  totalKD: number;
  itemCount: number;
  deliveryDetails: DeliveryDetails;
}

interface CheckoutScreenProps {
  lang: 'en' | 'ar';
  deliveryDetails: DeliveryDetails;
  onBackToDelivery: () => void;
  onOrderPlaced: (order: PlacedOrderInfo) => void;
}

interface PaymentOption {
  id: PaymentMethodId;
  title: { en: string; ar: string };
  subtitle: { en: string; ar: string };
  Icon: React.FC<{ size?: number; className?: string }>;
}

const PAYMENT_OPTIONS: PaymentOption[] = [
  {
    id: 'knet',
    title: { en: 'KNET', ar: 'كي نت (KNET)' },
    subtitle: {
      en: 'Fast local debit card payment',
      ar: 'الدفع الفوري ببطاقة السحب الآلي',
    },
    Icon: KnetIcon,
  },
  {
    id: 'cod',
    title: { en: 'Cash on Delivery', ar: 'الدفع نقداً عند الاستلام' },
    subtitle: {
      en: 'Pay in cash when your order arrives',
      ar: 'ادفع نقداً للمندوب عند وصول الطلب',
    },
    Icon: CashIcon,
  },
  {
    id: 'card',
    title: { en: 'Credit / Debit Card', ar: 'بطاقة ائتمان / خصم' },
    subtitle: {
      en: 'Online card payment',
      ar: 'الدفع الإلكتروني عبر البطاقة البنكية',
    },
    Icon: CardIcon,
  },
];

export const CheckoutScreen: React.FC<CheckoutScreenProps> = ({
  lang,
  deliveryDetails,
  onBackToDelivery,
  onOrderPlaced,
}) => {
  const { totalItems, itemsTotalKD, deliveryFeeKD, grandTotalKD } = useCart();
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodId>('knet');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handlePlaceOrder = () => {
    if (isProcessing || totalItems === 0) return;
    setIsProcessing(true);

    const chosen =
      PAYMENT_OPTIONS.find((o) => o.id === selectedMethod) ??
      PAYMENT_OPTIONS[0];

    const snapshotTotal = grandTotalKD;
    const snapshotCount = totalItems;
    const randomNum = Math.floor(1080 + Math.random() * 890);

    timerRef.current = window.setTimeout(() => {
      setIsProcessing(false);
      onOrderPlaced({
        orderNumber: `#SAL-${randomNum}`,
        paymentMethodId: chosen.id,
        paymentLabel: chosen.title,
        totalKD: snapshotTotal,
        itemCount: snapshotCount,
        deliveryDetails,
      });
    }, 1500);
  };

  const BackIcon = lang === 'ar' ? ArrowRightIcon : ArrowLeftIcon;

  return (
    <main className="animate-screen-in mx-auto w-full max-w-xl px-4 pb-16 pt-5 sm:px-6 sm:pt-8">
      <div
        className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-7"
        style={{ boxShadow: 'var(--shadow-lift)' }}
      >
        {/* Top Row: Back Arrow to Cart + Screen Heading */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToDelivery}
            disabled={isProcessing}
            aria-label={
              lang === 'ar'
                ? 'العودة إلى تفاصيل التوصيل'
                : 'Back to delivery details'
            }
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--bg)] text-[var(--ink)] transition-colors hover:bg-[var(--sand)] disabled:opacity-45 active:scale-95 cursor-pointer disabled:cursor-not-allowed"
          >
            <BackIcon size={20} />
          </button>

          <div>
            <h1 className="font-display-brand text-[22px] sm:text-[24px] font-semibold leading-tight text-[var(--ink)]">
              {lang === 'ar' ? 'الدفع وتأكيد الطلب' : 'Checkout'}
            </h1>
            <p className="text-xs font-medium text-[var(--muted)]">
              {lang === 'ar'
                ? `${totalItems} عناصر · ${RESTAURANT_CONFIG.name.ar}`
                : `${totalItems} ${totalItems === 1 ? 'item' : 'items'} · ${RESTAURANT_CONFIG.name.en}`}
            </p>
          </div>
        </div>

        {/* Deliver To Summary Card with Edit Link */}
        {deliveryDetails.fullName.trim() && (
          <div className="mt-4 rounded-[var(--radius-lg)] border border-[var(--line)] bg-[var(--bg)]/75 px-4 py-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-[11.5px] font-semibold uppercase tracking-wide text-[var(--muted)]">
                  {lang === 'ar' ? 'التوصيل إلى' : 'Deliver to'}
                </p>
                <p className="mt-0.5 font-display-brand text-[15px] font-semibold text-[var(--ink)]">
                  {deliveryDetails.fullName}
                </p>
                <p
                  dir="ltr"
                  className="mt-0.5 font-mono-brand text-xs font-medium text-[var(--muted)] text-start"
                >
                  {DELIVERY_FORM_CONFIG.countryCode} {deliveryDetails.phone}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                  {deliveryDetails.address}
                  {deliveryDetails.landmark.trim()
                    ? ` · ${deliveryDetails.landmark.trim()}`
                    : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={onBackToDelivery}
                disabled={isProcessing}
                className="shrink-0 rounded-[var(--radius-sm)] px-2.5 py-1.5 font-display-brand text-xs font-semibold text-[var(--lagoon-text)] transition-colors hover:bg-[var(--sand)] disabled:opacity-45 cursor-pointer"
              >
                {lang === 'ar' ? 'تعديل' : 'Edit'}
              </button>
            </div>
          </div>
        )}

        <div className="my-5 border-t border-[var(--line)]" />

        {/* Payment Method Section */}
        <section aria-labelledby="payment-method-heading">
          <h2
            id="payment-method-heading"
            className="font-display-brand text-[16px] font-semibold text-[var(--ink)]"
          >
            {lang === 'ar' ? 'طريقة الدفع' : 'Payment Method'}
          </h2>

          <div
            role="radiogroup"
            aria-labelledby="payment-method-heading"
            className="mt-3.5 space-y-3"
          >
            {PAYMENT_OPTIONS.map(({ id, title, subtitle, Icon }) => {
              const isSelected = selectedMethod === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={isProcessing}
                  onClick={() => setSelectedMethod(id)}
                  className={`flex w-full items-center justify-between gap-3.5 rounded-[var(--radius-lg)] border-2 p-4 text-start transition-all cursor-pointer disabled:cursor-not-allowed ${
                    isSelected
                      ? 'border-[var(--lagoon)] bg-[var(--lagoon)]/[0.05]'
                      : 'border-[var(--line)] bg-[var(--surface)] hover:border-[var(--ink)]/30 hover:bg-[var(--bg)]/60'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] transition-colors ${
                        isSelected
                          ? 'bg-[var(--lagoon)] text-[var(--on-lagoon)]'
                          : 'bg-[var(--sand)]/80 text-[var(--ink)]'
                      }`}
                    >
                      <Icon size={21} />
                    </span>

                    <div className="min-w-0">
                      <p className="font-display-brand text-[15px] font-semibold text-[var(--ink)]">
                        {title[lang]}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--muted)]">
                        {subtitle[lang]}
                      </p>
                    </div>
                  </div>

                  {/* Custom Accessible Radio Indicator */}
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[var(--radius-pill)] border-2 transition-colors ${
                      isSelected
                        ? 'border-[var(--lagoon)]'
                        : 'border-[var(--muted)]/55'
                    }`}
                  >
                    {isSelected && (
                      <span className="h-2.5 w-2.5 rounded-[var(--radius-pill)] bg-[var(--lagoon)]" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Payment Summary Block */}
        <section
          aria-labelledby="payment-summary-heading"
          className="mt-6 rounded-[var(--radius-lg)] border border-[var(--line)] bg-[var(--bg)] p-4 sm:p-5"
        >
          <h2
            id="payment-summary-heading"
            className="font-display-brand text-[15px] font-semibold text-[var(--ink)]"
          >
            {lang === 'ar' ? 'ملخص الدفع' : 'Payment Summary'}
          </h2>

          <div className="mt-3.5 space-y-2 text-sm">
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
                {lang === 'ar' ? 'الإجمالي المستحق' : 'Total'}
              </span>
              <span className="font-display-brand text-[21px] font-bold text-[var(--lagoon-text)]">
                {formatKD(grandTotalKD, lang)}
              </span>
            </div>
          </div>
        </section>

        {/* Prominent "Place Order · X.XXX KD" CTA with 1.5s Fake Processing */}
        <button
          type="button"
          onClick={handlePlaceOrder}
          disabled={isProcessing || totalItems === 0}
          className="mt-6 inline-flex h-[54px] w-full items-center justify-center gap-2.5 rounded-[var(--radius-pill)] bg-[var(--lagoon)] px-6 font-display-brand text-[15.5px] sm:text-base font-semibold text-[var(--on-lagoon)] transition-all hover:brightness-105 disabled:opacity-85 active:scale-[0.985] cursor-pointer disabled:cursor-wait"
        >
          {isProcessing ? (
            <>
              <SpinnerIcon size={20} className="animate-spin" />
              <span>
                {lang === 'ar' ? 'جاري تأكيد الطلب...' : 'Processing order...'}
              </span>
            </>
          ) : (
            <>
              <span>{lang === 'ar' ? 'تأكيد الطلب' : 'Place Order'}</span>
              <span aria-hidden="true" className="opacity-55">
                ·
              </span>
              <span className="font-mono-brand text-sm font-medium">
                {formatKD(grandTotalKD, lang)}
              </span>
            </>
          )}
        </button>
      </div>
    </main>
  );
};
