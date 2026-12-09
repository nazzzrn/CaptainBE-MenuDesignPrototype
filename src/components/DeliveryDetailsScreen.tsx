import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  DELIVERY_FORM_CONFIG,
  DeliveryDetails,
  DeliveryFieldId,
  validateDeliveryField,
} from '../config/delivery.config';
import { useCart } from '../context/CartContext';
import { formatKD } from '../data/menuData';
import { ArrowLeftIcon, ArrowRightIcon } from './Icons';

interface DeliveryDetailsScreenProps {
  lang: 'en' | 'ar';
  details: DeliveryDetails;
  onChange: (next: DeliveryDetails) => void;
  onBackToCart: () => void;
  onContinueToPayment: () => void;
}

export const DeliveryDetailsScreen: React.FC<DeliveryDetailsScreenProps> = ({
  lang,
  details,
  onChange,
  onBackToCart,
  onContinueToPayment,
}) => {
  const { totalItems, itemsTotalKD, deliveryFeeKD, grandTotalKD } = useCart();
  const [errors, setErrors] = useState<
    Partial<Record<DeliveryFieldId, string>>
  >({});
  const [touched, setTouched] = useState<
    Partial<Record<DeliveryFieldId, boolean>>
  >({});

  const fieldRefs = useRef<
    Partial<Record<DeliveryFieldId, HTMLInputElement | HTMLTextAreaElement | null>>
  >({});

  const BackIcon = lang === 'ar' ? ArrowRightIcon : ArrowLeftIcon;

  const handleFieldChange = (id: DeliveryFieldId, rawValue: string) => {
    const nextValue =
      id === 'phone' || id === 'postalCode'
        ? rawValue.replace(/[^\d\s]/g, '')
        : rawValue;

    const updated = { ...details, [id]: nextValue };
    onChange(updated);

    if (touched[id] || errors[id]) {
      const err = validateDeliveryField(id, nextValue, lang);
      setErrors((prev) => ({ ...prev, [id]: err ?? undefined }));
    }
  };

  const handleFieldBlur = (id: DeliveryFieldId) => {
    setTouched((prev) => ({ ...prev, [id]: true }));
    const err = validateDeliveryField(id, details[id], lang);
    setErrors((prev) => ({ ...prev, [id]: err ?? undefined }));
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();

    const nextErrors: Partial<Record<DeliveryFieldId, string>> = {};
    const nextTouched: Partial<Record<DeliveryFieldId, boolean>> = {};
    let firstInvalidId: DeliveryFieldId | null = null;

    for (const field of DELIVERY_FORM_CONFIG.fields) {
      nextTouched[field.id] = true;
      const err = validateDeliveryField(field.id, details[field.id], lang);
      if (err) {
        nextErrors[field.id] = err;
        if (!firstInvalidId) firstInvalidId = field.id;
      }
    }

    setTouched(nextTouched);
    setErrors(nextErrors);

    if (firstInvalidId) {
      const el = fieldRefs.current[firstInvalidId];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus();
      }
      return;
    }

    onContinueToPayment();
  };

  return (
    <main className="animate-screen-in relative mx-auto w-full max-w-5xl px-3.5 pb-28 pt-4 sm:px-6 sm:pt-6">
      <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-6">
        {/* Main Delivery Form Card */}
        <div
          className="rounded-[var(--radius-xl)] border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-6 lg:col-span-7"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          {/* Header Row: Back Arrow + Title */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToCart}
              aria-label={lang === 'ar' ? 'العودة إلى السلة' : 'Back to cart'}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--bg)] text-[var(--ink)] transition-colors hover:bg-[var(--sand)] active:scale-95 cursor-pointer"
            >
              <BackIcon size={20} />
            </button>

            <div>
              <h1 className="font-display-brand text-[21px] sm:text-[24px] font-semibold leading-tight text-[var(--ink)]">
                {lang === 'ar' ? 'تفاصيل التوصيل' : 'Delivery details'}
              </h1>
              <p className="text-xs font-medium text-[var(--muted)]">
                {lang === 'ar'
                  ? 'أين نُوصل طلبك؟'
                  : 'Where should we deliver your order?'}
              </p>
            </div>
          </div>

          <div className="my-4 border-t border-[var(--line)]" />

          <form
            id="delivery-details-form"
            noValidate
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            {DELIVERY_FORM_CONFIG.fields.map((field) => {
              const isRequired =
                field.id === 'postalCode'
                  ? DELIVERY_FORM_CONFIG.postalCodeRequired
                  : field.required;
              const errorMsg = errors[field.id];
              const inputId = `delivery-${field.id}`;
              const errorId = `delivery-${field.id}-error`;

              return (
                <div key={field.id}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-2">
                    <label
                      htmlFor={inputId}
                      className="font-display-brand text-[14px] font-semibold text-[var(--ink)]"
                    >
                      {field.label[lang]}
                      {isRequired && (
                        <span
                          aria-hidden="true"
                          className="ms-1 text-[var(--danger)]"
                        >
                          *
                        </span>
                      )}
                    </label>
                    {!isRequired && (
                      <span className="text-xs font-medium text-[var(--muted)]">
                        {lang === 'ar' ? 'اختياري' : 'optional'}
                      </span>
                    )}
                  </div>

                  {field.id === 'phone' ? (
                    <div
                      dir="ltr"
                      className={`flex items-stretch overflow-hidden rounded-[var(--radius-md)] border bg-[var(--bg)]/60 transition-colors focus-within:bg-[var(--surface)] ${
                        errorMsg
                          ? 'border-[var(--danger)] ring-1 ring-[var(--danger)]/20'
                          : 'border-[var(--line)] focus-within:border-[var(--lagoon)]'
                      }`}
                    >
                      <span className="inline-flex shrink-0 items-center border-r border-[var(--line)] bg-[var(--sand)]/60 px-3.5 font-mono-brand text-[15px] font-semibold text-[var(--ink)] select-none">
                        {DELIVERY_FORM_CONFIG.countryCode}
                      </span>
                      <input
                        ref={(el) => {
                          fieldRefs.current[field.id] = el;
                        }}
                        id={inputId}
                        name={field.id}
                        type="tel"
                        inputMode="numeric"
                        autoComplete={field.autoComplete}
                        value={details[field.id]}
                        onChange={(e) =>
                          handleFieldChange(field.id, e.target.value)
                        }
                        onBlur={() => handleFieldBlur(field.id)}
                        placeholder={field.placeholder[lang]}
                        aria-required={isRequired}
                        aria-invalid={Boolean(errorMsg)}
                        aria-describedby={errorMsg ? errorId : undefined}
                        className="h-12 w-full bg-transparent px-3.5 text-[16px] font-mono-brand text-[var(--ink)] placeholder:text-[var(--muted)]/75 focus:outline-none"
                      />
                    </div>
                  ) : field.inputType === 'textarea' ? (
                    <textarea
                      ref={(el) => {
                        fieldRefs.current[field.id] = el;
                      }}
                      id={inputId}
                      name={field.id}
                      rows={3}
                      autoComplete={field.autoComplete}
                      value={details[field.id]}
                      onChange={(e) =>
                        handleFieldChange(field.id, e.target.value)
                      }
                      onBlur={() => handleFieldBlur(field.id)}
                      placeholder={field.placeholder[lang]}
                      aria-required={isRequired}
                      aria-invalid={Boolean(errorMsg)}
                      aria-describedby={errorMsg ? errorId : undefined}
                      className={`w-full resize-none rounded-[var(--radius-md)] border bg-[var(--bg)]/60 px-3.5 py-2.5 text-[16px] leading-snug text-[var(--ink)] placeholder:text-[var(--muted)]/75 transition-colors focus:bg-[var(--surface)] focus:outline-none ${
                        errorMsg
                          ? 'border-[var(--danger)] ring-1 ring-[var(--danger)]/20'
                          : 'border-[var(--line)] focus:border-[var(--lagoon)]'
                      }`}
                    />
                  ) : (
                    <input
                      ref={(el) => {
                        fieldRefs.current[field.id] = el;
                      }}
                      id={inputId}
                      name={field.id}
                      type={field.inputType}
                      inputMode={field.inputMode}
                      dir={field.id === 'postalCode' ? 'ltr' : undefined}
                      autoComplete={field.autoComplete}
                      value={details[field.id]}
                      onChange={(e) =>
                        handleFieldChange(field.id, e.target.value)
                      }
                      onBlur={() => handleFieldBlur(field.id)}
                      placeholder={field.placeholder[lang]}
                      aria-required={isRequired}
                      aria-invalid={Boolean(errorMsg)}
                      aria-describedby={errorMsg ? errorId : undefined}
                      className={`h-12 w-full rounded-[var(--radius-md)] border bg-[var(--bg)]/60 px-3.5 text-[16px] text-[var(--ink)] placeholder:text-[var(--muted)]/75 transition-colors focus:bg-[var(--surface)] focus:outline-none ${
                        field.id === 'postalCode' ? 'font-mono-brand' : ''
                      } ${
                        errorMsg
                          ? 'border-[var(--danger)] ring-1 ring-[var(--danger)]/20'
                          : 'border-[var(--line)] focus:border-[var(--lagoon)]'
                      }`}
                    />
                  )}

                  {errorMsg && (
                    <p
                      id={errorId}
                      role="alert"
                      className="mt-1.5 text-[13px] font-medium text-[var(--danger)]"
                    >
                      {errorMsg}
                    </p>
                  )}
                </div>
              );
            })}
          </form>
        </div>

        {/* Desktop Order Summary Card beside the form */}
        <aside
          aria-label={lang === 'ar' ? 'ملخص الطلب' : 'Order summary'}
          className="mt-5 hidden rounded-[var(--radius-xl)] border border-[var(--line)] bg-[var(--surface)] p-6 lg:sticky lg:top-[84px] lg:col-span-5 lg:mt-0 lg:block"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <h2 className="font-display-brand text-base font-semibold text-[var(--ink)]">
            {lang === 'ar' ? 'ملخص الطلب' : 'Order Summary'}
          </h2>
          <p className="mt-0.5 text-xs font-medium text-[var(--muted)]">
            {lang === 'ar'
              ? `${totalItems} عناصر`
              : `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`}
          </p>

          <div className="mt-4 space-y-2.5 text-sm">
            <div className="flex items-center justify-between text-[var(--muted)]">
              <span>{lang === 'ar' ? 'مجموع الأصناف' : 'Items total'}</span>
              <span
                dir="ltr"
                className="font-mono-brand font-medium text-[var(--ink)]"
              >
                {formatKD(itemsTotalKD, lang)}
              </span>
            </div>

            <div className="flex items-center justify-between text-[var(--muted)]">
              <span>{lang === 'ar' ? 'رسوم التوصيل' : 'Delivery fee'}</span>
              <span
                dir="ltr"
                className="font-mono-brand font-medium text-[var(--ink)]"
              >
                {formatKD(deliveryFeeKD, lang)}
              </span>
            </div>

            <div className="my-2 border-t border-[var(--line)]" />

            <div className="flex items-baseline justify-between pt-0.5">
              <span className="font-display-brand text-base font-semibold text-[var(--ink)]">
                {lang === 'ar' ? 'الإجمالي' : 'Total'}
              </span>
              <span
                dir="ltr"
                className="font-display-brand text-[21px] font-bold text-[var(--lagoon-text)]"
              >
                {formatKD(grandTotalKD, lang)}
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* ================= PINNED BOTTOM BAR (portaled to body so it stays pinned to viewport bottom) ================= */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line)] bg-[var(--surface)] px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] sm:px-6"
            style={{ boxShadow: '0 -6px 20px rgba(23, 48, 46, 0.08)' }}
          >
            <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 sm:gap-5">
              <div className="flex shrink-0 flex-col">
                <span className="text-[11.5px] font-medium text-[var(--muted)]">
                  {lang === 'ar' ? 'الإجمالي' : 'Total'}
                </span>
                <span
                  dir="ltr"
                  className="font-display-brand text-[18px] sm:text-[20px] font-bold leading-tight text-[var(--ink)]"
                >
                  {formatKD(grandTotalKD, lang)}
                </span>
              </div>

              <button
                type="submit"
                form="delivery-details-form"
                className="inline-flex h-[50px] sm:h-[52px] flex-1 sm:flex-none sm:min-w-[260px] items-center justify-center rounded-[var(--radius-pill)] bg-[var(--lagoon)] px-6 font-display-brand text-[15px] sm:text-base font-semibold text-[var(--on-lagoon)] transition-all hover:brightness-105 active:scale-[0.985] cursor-pointer"
              >
                {lang === 'ar' ? 'المتابعة للدفع' : 'Continue to payment'}
              </button>
            </div>
          </div>,
          document.body
        )}
    </main>
  );
};
