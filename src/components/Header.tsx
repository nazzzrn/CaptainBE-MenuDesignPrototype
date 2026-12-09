import React from 'react';
import {
  RESTAURANT_CONFIG,
  ThemeVersion,
} from '../config/restaurant.config';
import { useCart } from '../context/CartContext';
import { CartIcon, SearchIcon } from './Icons';
import { VersionSwitcher } from './VersionSwitcher';

interface HeaderProps {
  lang: 'en' | 'ar';
  themeVersion: ThemeVersion;
  onChangeThemeVersion: (next: ThemeVersion) => void;
  onToggleLang: () => void;
  onLogoClick?: () => void;
  onOpenCart: () => void;
  showSearchButton?: boolean;
  hasActiveSearch?: boolean;
  onOpenSearch?: () => void;
  searchButtonRef?: React.RefObject<HTMLButtonElement | null>;
  inFlightCount?: number;
  landingBumpKey?: number;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  themeVersion,
  onChangeThemeVersion,
  onToggleLang,
  onLogoClick,
  onOpenCart,
  showSearchButton = false,
  hasActiveSearch = false,
  onOpenSearch,
  searchButtonRef,
  inFlightCount = 0,
  landingBumpKey = 0,
}) => {
  const { totalItems } = useCart();
  const displayedItems = Math.max(0, totalItems - inFlightCount);
  const ActiveLogo =
    themeVersion === 'v2' ? RESTAURANT_CONFIG.LogoV2 : RESTAURANT_CONFIG.Logo;

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--deep)] text-[var(--on-deep)] border-b border-white/10">
      {/* Single subtle decorative glow permitted by CaptainBE design system */}
      <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 end-10 h-32 w-56 rounded-full bg-[var(--glow)] opacity-25 blur-3xl"
        />

        <div className="relative mx-auto flex h-[58px] md:h-[64px] max-w-[1080px] items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
          {/* Start: Restaurant Logo from shared config (clickable -> menu listing) */}
          <div className="flex min-w-0 items-center">
            <button
              type="button"
              onClick={onLogoClick}
              className="group flex min-h-[44px] max-w-full items-center rounded-[var(--radius-sm)] focus-visible:outline-2 focus-visible:outline-[var(--lagoon-light)] cursor-pointer"
              aria-label={
                lang === 'ar'
                  ? `${RESTAURANT_CONFIG.name.ar} — العودة إلى القائمة`
                  : `${RESTAURANT_CONFIG.name.en} — Back to menu`
              }
            >
              <ActiveLogo
                className={
                  themeVersion === 'v2'
                    ? 'h-[34px] sm:h-[40px] max-w-[136px] sm:max-w-none w-auto select-none transition-opacity group-hover:opacity-90'
                    : 'h-[30px] sm:h-[34px] w-auto select-none transition-opacity group-hover:opacity-90'
                }
              />
            </button>
          </div>

          {/* End: [Search icon (listing only)] + V1|V2 Switcher + Language Toggle + Cart Icon */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {showSearchButton && onOpenSearch && (
              <button
                ref={searchButtonRef}
                type="button"
                onClick={onOpenSearch}
                aria-label={
                  lang === 'ar' ? 'ابحث في القائمة' : 'Search the menu'
                }
                className="relative inline-flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[var(--lagoon-light)] cursor-pointer"
              >
                <span
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all active:scale-95 ${
                    hasActiveSearch
                      ? 'border-[var(--lagoon-light)]/70 bg-[var(--lagoon)]/35 text-[var(--lagoon-light)]'
                      : 'border-white/20 bg-white/10 text-[var(--on-deep)] hover:bg-white/18'
                  }`}
                >
                  <SearchIcon size={17} />
                </span>
                {hasActiveSearch && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 end-1.5 h-2 w-2 rounded-full bg-[var(--lagoon-light)] ring-2 ring-[var(--deep)]"
                  />
                )}
              </button>
            )}

            <VersionSwitcher
              version={themeVersion}
              onChange={onChangeThemeVersion}
              lang={lang}
            />

            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex h-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[var(--lagoon-light)] cursor-pointer"
              aria-label={
                lang === 'en'
                  ? 'Switch language to Arabic'
                  : 'تغيير اللغة إلى الإنجليزية'
              }
            >
              <span className="inline-flex h-9 items-center justify-center rounded-[var(--radius-pill)] border border-white/25 bg-white/5 px-3 sm:px-3.5 text-[13px] sm:text-sm font-medium text-[var(--on-deep)] transition-colors hover:bg-white/12 active:scale-[0.97]">
                {lang === 'en' ? 'العربية' : 'English'}
              </span>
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
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[var(--lagoon-light)] cursor-pointer"
            >
              <span className="relative inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[var(--on-deep)] transition-all hover:bg-white/18 hover:scale-105 active:scale-95">
                <span
                  key={landingBumpKey}
                  className={
                    landingBumpKey > 0
                      ? 'animate-cart-btn-bump inline-flex'
                      : 'inline-flex'
                  }
                >
                  <CartIcon size={18} />
                </span>
                <span
                  key={`${displayedItems}-${landingBumpKey}`}
                  aria-live="polite"
                  className={`animate-badge-pop absolute -top-1 -end-1 inline-flex min-h-[18px] min-w-[18px] items-center justify-center rounded-[var(--radius-pill)] px-1 text-[10.5px] font-bold font-display-brand transition-colors ${
                    displayedItems > 0
                      ? 'bg-[var(--lagoon-light)] text-[var(--deep)] shadow-sm'
                      : 'bg-white/25 text-[var(--on-deep)]'
                  }`}
                >
                  {displayedItems}
                </span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
