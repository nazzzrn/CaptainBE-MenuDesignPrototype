import React from 'react';
import { RESTAURANT_CONFIG } from '../config/restaurant.config';
import { useCart } from '../context/CartContext';
import { CartIcon } from './Icons';

interface HeaderProps {
  lang: 'en' | 'ar';
  onToggleLang: () => void;
  onLogoClick?: () => void;
  onOpenCart: () => void;
  inFlightCount?: number;
  landingBumpKey?: number;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  onToggleLang,
  onLogoClick,
  onOpenCart,
  inFlightCount = 0,
  landingBumpKey = 0,
}) => {
  const { totalItems } = useCart();
  const displayedItems = Math.max(0, totalItems - inFlightCount);

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--deep)] text-[var(--on-deep)] border-b border-white/10">
      {/* Single subtle decorative glow permitted by CaptainBE design system */}
      <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 end-10 h-36 w-64 rounded-full bg-[var(--glow)] opacity-25 blur-3xl"
        />

        <div className="relative mx-auto flex max-w-[1080px] items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Start: Restaurant Logo from shared config (clickable -> menu listing) */}
          <div className="flex items-center">
            <button
              type="button"
              onClick={onLogoClick}
              className="group flex items-center rounded-[var(--radius-sm)] py-0.5 focus-visible:outline-2 focus-visible:outline-[var(--lagoon-light)] cursor-pointer"
              aria-label={
                lang === 'ar'
                  ? `${RESTAURANT_CONFIG.name.ar} — العودة إلى القائمة`
                  : `${RESTAURANT_CONFIG.name.en} — Back to menu`
              }
            >
              <RESTAURANT_CONFIG.Logo className="h-8 sm:h-9 w-auto select-none transition-opacity group-hover:opacity-90" />
            </button>
          </div>

          {/* Right: Language Pill + Interactive Header Cart Button */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex min-h-[40px] items-center justify-center rounded-[var(--radius-pill)] border border-white/25 bg-white/5 px-4 text-sm font-medium text-[var(--on-deep)] transition-colors hover:bg-white/12 active:scale-[0.97] cursor-pointer"
              aria-label={
                lang === 'en'
                  ? 'Switch language to Arabic'
                  : 'تغيير اللغة إلى الإنجليزية'
              }
            >
              {lang === 'en' ? 'العربية' : 'English'}
            </button>

            <button
              type="button"
              data-header-cart-button="true"
              onClick={onOpenCart}
              aria-label={
                lang === 'ar'
                  ? `افتح السلة (${displayedItems} عناصر)`
                  : `Open cart (${displayedItems} ${displayedItems === 1 ? 'item' : 'items'})`
              }
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-pill)] border border-white/20 bg-white/10 text-[var(--on-deep)] transition-all hover:bg-white/18 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-[var(--lagoon-light)] cursor-pointer"
            >
              <span
                key={landingBumpKey}
                className={
                  landingBumpKey > 0
                    ? 'animate-cart-btn-bump inline-flex'
                    : 'inline-flex'
                }
              >
                <CartIcon size={20} />
              </span>
              <span
                key={`${displayedItems}-${landingBumpKey}`}
                aria-live="polite"
                className={`animate-badge-pop absolute -top-1 -end-1 inline-flex min-h-[20px] min-w-[20px] items-center justify-center rounded-[var(--radius-pill)] px-1.5 text-[11px] font-bold font-display-brand transition-colors ${
                  displayedItems > 0
                    ? 'bg-[var(--lagoon-light)] text-[var(--deep)] shadow-sm'
                    : 'bg-white/25 text-[var(--on-deep)]'
                }`}
              >
                {displayedItems}
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
