import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CATEGORIES, CategoryId, Dish } from '../data/menuData';
import { CategoryDoodle } from './CategoryIcons';
import { DishCard } from './DishCard';
import { ClearIcon, SearchIcon } from './Icons';

interface MenuListingScreenProps {
  dishes: Dish[];
  lang: 'en' | 'ar';
  selectedCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  isSearchOpen: boolean;
  onCloseSearch: () => void;
  onOpenDetail: (dish: Dish) => void;
  onMobileQuickAdd?: (dish: Dish, sourceRect: DOMRect) => void;
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const MenuListingScreen: React.FC<MenuListingScreenProps> = ({
  dishes,
  lang,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  isSearchOpen,
  onCloseSearch,
  onOpenDetail,
  onMobileQuickAdd,
}) => {
  const activeCategoryObj =
    CATEGORIES.find((c) => c.id === selectedCategory) ?? CATEGORIES[0];

  const inputRef = useRef<HTMLInputElement | null>(null);
  const searchPanelRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [headerOffset, setHeaderOffset] = useState<number>(58);
  const [isSearchClosing, setIsSearchClosing] = useState<boolean>(false);
  const searchCloseTimerRef = useRef<number | null>(null);

  const requestCloseSearch = () => {
    if (isSearchClosing) return;
    setIsSearchClosing(true);
    searchCloseTimerRef.current = window.setTimeout(() => {
      setIsSearchClosing(false);
      onCloseSearch();
      searchCloseTimerRef.current = null;
    }, 180);
  };

  // Auto-focus search input & trap focus / handle Esc when floating search panel is open
  useEffect(() => {
    if (!isSearchOpen) return;
    setIsSearchClosing(false);

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        requestCloseSearch();
        return;
      }

      if (e.key === 'Tab' && searchPanelRef.current) {
        const focusables = Array.from(
          searchPanelRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (e.shiftKey) {
          if (active === first || !searchPanelRef.current.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (active === last || !searchPanelRef.current.contains(active)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      if (searchCloseTimerRef.current !== null) {
        window.clearTimeout(searchCloseTimerRef.current);
      }
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSearchOpen]);

  // Measure the sticky app header so the category bar sits right under it
  useEffect(() => {
    const measure = () => {
      const header = document.querySelector('header');
      if (header) setHeaderOffset(header.getBoundingClientRect().height);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Keep the active category in view inside the horizontal bar
  useEffect(() => {
    const idx = CATEGORIES.findIndex((c) => c.id === selectedCategory);
    const el = tabRefs.current[idx];
    if (el) {
      el.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [selectedCategory]);

  // Scroll the page so the results start just below the sticky bars
  const scrollToResults = () => {
    const target = resultsRef.current;
    if (!target) return;
    const barH = barRef.current?.getBoundingClientRect().height ?? 0;
    const top =
      target.getBoundingClientRect().top +
      window.scrollY -
      headerOffset -
      barH -
      12;
    if (window.scrollY > top || top - window.scrollY > 40) {
      window.scrollTo({
        top: Math.max(0, top),
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    inputRef.current?.blur();
    requestCloseSearch();
    scrollToResults();
  };

  const handleSelectCategory = (id: CategoryId) => {
    onSelectCategory(id);
    // Only pull the page back up if the user has scrolled past the results top
    window.requestAnimationFrame(() => {
      const target = resultsRef.current;
      if (!target) return;
      const barH = barRef.current?.getBoundingClientRect().height ?? 0;
      const top =
        target.getBoundingClientRect().top +
        window.scrollY -
        headerOffset -
        barH -
        12;
      if (window.scrollY > top) {
        window.scrollTo({
          top: Math.max(0, top),
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        });
      }
    });
  };

  // Arrow keys move focus between tabs (mirrored in RTL); Enter/Space selects
  const handleTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    const last = CATEGORIES.length - 1;
    let next: number | null = null;
    const forward = lang === 'ar' ? 'ArrowLeft' : 'ArrowRight';
    const backward = lang === 'ar' ? 'ArrowRight' : 'ArrowLeft';

    if (e.key === forward) next = index === last ? 0 : index + 1;
    else if (e.key === backward) next = index === 0 ? last : index - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = last;

    if (next !== null) {
      e.preventDefault();
      const el = tabRefs.current[next];
      el?.focus();
      el?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'nearest',
        inline: 'nearest',
      });
    }
  };

  const hasQuery = searchQuery.trim().length > 0;

  return (
    <main className="animate-screen-in w-full pb-16">
      {/* ================= FLOATING SEARCH BAR (detached above dimmed overlay; no panel or title) ================= */}
      {isSearchOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[60] flex flex-col items-center px-3.5 pt-3.5 sm:px-6 sm:pt-4"
            role="presentation"
          >
            {/* Dimmed overlay covering the entire screen including the header */}
            <div
              aria-hidden="true"
              onClick={requestCloseSearch}
              style={{ backgroundColor: 'var(--overlay-bg)' }}
              className={`fixed inset-0 backdrop-blur-[2px] ${
                isSearchClosing
                  ? 'animate-cart-backdrop-out'
                  : 'animate-cart-backdrop-in'
              }`}
            />

            {/* Detached Floating Search Bar + Round Cancel (×) Button */}
            <div
              ref={searchPanelRef}
              role="dialog"
              aria-modal="true"
              aria-label={lang === 'ar' ? 'البحث في القائمة' : 'Search the menu'}
              className={`relative z-10 flex w-full md:max-w-[680px] items-center gap-2 ${
                isSearchClosing
                  ? 'animate-search-panel-out'
                  : 'animate-search-panel-in'
              }`}
            >
              <form
                role="search"
                onSubmit={handleSearchSubmit}
                className="flex min-w-0 flex-1 items-stretch gap-2"
              >
                {/* White pill input: fully rounded start, softer end */}
                <div className="relative min-w-0 flex-1">
                  <span className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-4 text-[var(--lagoon-text)]">
                    <SearchIcon size={19} />
                  </span>
                  <input
                    ref={inputRef}
                    type="search"
                    enterKeyHint="search"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder={
                      lang === 'ar' ? 'ابحث في القائمة' : 'Search the menu'
                    }
                    aria-label={
                      lang === 'ar' ? 'ابحث في القائمة' : 'Search the menu'
                    }
                    className="h-12 w-full rounded-s-full rounded-e-[12px] border border-[var(--line)] bg-[var(--surface)] ps-11 pe-10 text-[16px] text-[var(--ink)] placeholder:text-[var(--muted)] transition-[border-color,box-shadow] focus:border-[var(--lagoon)] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lagoon)] [&::-webkit-search-cancel-button]:appearance-none"
                    style={{ boxShadow: 'var(--shadow-lift)' }}
                  />
                  {hasQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        onSearchChange('');
                        inputRef.current?.focus();
                      }}
                      aria-label={lang === 'ar' ? 'مسح البحث' : 'Clear search'}
                      className="absolute inset-y-0 end-1.5 my-auto inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--sand)] hover:text-[var(--ink)] cursor-pointer"
                    >
                      <ClearIcon size={16} />
                    </button>
                  )}
                </div>

                {/* Green "Search" button: shrinks to magnifier icon on narrow screens (<380px) */}
                <button
                  type="submit"
                  aria-label={lang === 'ar' ? 'بحث' : 'Search'}
                  className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-s-[12px] rounded-e-full bg-[var(--lagoon)] px-5 sm:px-6 font-display-brand text-[15px] font-semibold text-[var(--on-lagoon)] transition-all duration-200 hover:brightness-110 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lagoon)] cursor-pointer max-[379px]:w-12 max-[379px]:rounded-full max-[379px]:px-0"
                  style={{ boxShadow: 'var(--shadow-lift)' }}
                >
                  <SearchIcon size={18} className="hidden max-[379px]:block" />
                  <span className="max-[379px]:hidden">
                    {lang === 'ar' ? 'بحث' : 'Search'}
                  </span>
                </button>
              </form>

              {/* Round 44px Cancel (×) button sitting right beside the Search button (mirrored in RTL) */}
              <button
                type="button"
                onClick={requestCloseSearch}
                aria-label={lang === 'ar' ? 'إلغاء البحث' : 'Cancel search'}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/40 bg-[var(--surface)]/95 text-[var(--ink)] transition-all hover:bg-[var(--surface)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lagoon-light)] cursor-pointer"
                style={{ boxShadow: 'var(--shadow-lift)' }}
              >
                <ClearIcon size={19} />
              </button>
            </div>
          </div>,
          document.body
        )}

      {/* ================= COMPACT STICKY CATEGORY BAR (~68px mobile, ~74px desktop) ================= */}
      <div
        ref={barRef}
        className="sticky z-30 w-full bg-[var(--deep-block)] text-[var(--on-deep)]"
        style={{ top: headerOffset, boxShadow: '0 6px 18px rgba(20, 16, 13, 0.14)' }}
      >
        <div className="mx-auto w-full max-w-[1080px] sm:px-4 lg:px-6">
          <div
            role="tablist"
            aria-label={lang === 'ar' ? 'تصنيفات القائمة' : 'Menu categories'}
            className="cat-scroller no-scrollbar flex overflow-x-auto px-2 py-1 sm:px-3 md:py-1.5"
          >
            <div className="flex w-max min-w-full items-stretch lg:justify-center">
              {CATEGORIES.map((category, index) => {
                const isActive = category.id === selectedCategory;
                return (
                  <button
                    key={category.id}
                    ref={(el) => {
                      tabRefs.current[index] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={category.label[lang]}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => handleSelectCategory(category.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, index)}
                    className={`cat-tab ${
                      isActive ? 'cat-tab-active' : ''
                    } group relative flex min-h-[58px] md:min-h-[62px] w-[calc((100vw-16px)/4.5)] sm:w-[86px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[var(--radius-md)] px-1 pb-1.5 pt-1 transition-colors duration-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--lagoon-light)] cursor-pointer ${
                      isActive
                        ? 'text-[var(--on-deep)]'
                        : 'text-[var(--on-deep)]/55 hover:text-[var(--on-deep)]/85'
                    }`}
                  >
                    <span
                      key={isActive ? `${category.id}-on` : `${category.id}-off`}
                      className="cat-icon inline-flex"
                    >
                      <CategoryDoodle id={category.id} size={22} />
                    </span>
                    <span
                      className={`max-w-full truncate text-[11.5px] sm:text-[12px] leading-tight ${
                        isActive ? 'font-semibold' : 'font-medium'
                      }`}
                    >
                      {category.label[lang]}
                    </span>

                    {/* Thin active indicator under selected category */}
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-0.5 left-1/2 h-[2.5px] -translate-x-1/2 rounded-full bg-[var(--lagoon-light)] transition-all duration-300 ${
                        isActive ? 'w-5 opacity-100' : 'w-0 opacity-0'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ================= RESULTS ================= */}
      <div
        ref={resultsRef}
        className="mx-auto w-full max-w-[1080px] px-[10px] pt-3.5 md:px-6 md:pt-5 lg:px-8"
      >
        {/* Removable Active Search Chip (shown below category bar when search is active) */}
        {hasQuery && (
          <div className="mb-3 flex items-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--lagoon)]/35 bg-[var(--surface)] py-1 ps-3 pe-1.5 text-xs sm:text-sm font-medium text-[var(--ink)] shadow-xs">
              <span>
                {lang === 'ar'
                  ? `نتائج "${searchQuery.trim()}"`
                  : `Results for "${searchQuery.trim()}"`}
              </span>
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label={lang === 'ar' ? 'مسح البحث' : 'Clear search'}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--sand)] hover:text-[var(--ink)] cursor-pointer"
              >
                <ClearIcon size={14} />
              </button>
            </span>
          </div>
        )}
        <div className="mb-3.5 flex items-baseline justify-between gap-4 md:mb-5">
          <h1 className="font-display-brand text-[21px] sm:text-[26px] font-semibold tracking-tight text-[var(--ink)]">
            {hasQuery
              ? lang === 'ar'
                ? `نتائج "${searchQuery.trim()}"`
                : `Results for "${searchQuery.trim()}"`
              : activeCategoryObj.label[lang]}
          </h1>
          <span className="shrink-0 font-mono-brand text-xs font-medium text-[var(--muted)]">
            {lang === 'ar'
              ? `${dishes.length} أصناف`
              : `${dishes.length} ${dishes.length === 1 ? 'dish' : 'dishes'}`}
          </span>
        </div>

        {/* Responsive Dish Grid: --menu-columns-mobile (mobile <768px) -> 3 col side-by-side (tablet md) -> 4 col side-by-side (desktop lg+) */}
        {dishes.length > 0 ? (
          <div className="grid grid-cols-[repeat(var(--menu-columns-mobile),minmax(0,1fr))] items-stretch gap-x-2 gap-y-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4 lg:gap-6">
            {dishes.map((dish) => (
              <DishCard
                key={dish.id}
                dish={dish}
                lang={lang}
                onOpenDetail={onOpenDetail}
                onMobileQuickAdd={onMobileQuickAdd}
              />
            ))}
          </div>
        ) : (
          <div
            className="flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-[var(--line)] bg-[var(--surface)] px-6 py-14 text-center"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[var(--sand)] text-[var(--lagoon-text)]">
              <SearchIcon size={24} />
            </span>
            <p className="mt-4 font-display-brand text-lg font-semibold text-[var(--ink)]">
              {lang === 'ar' ? 'لم يتم العثور على أطباق' : 'No dishes found'}
            </p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {lang === 'ar'
                ? 'جرّب كلمة بحث أخرى أو تصنيفاً مختلفاً.'
                : 'Try a different word or another category.'}
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onSelectCategory('all');
              }}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--lagoon)] px-6 font-display-brand text-sm font-semibold text-[var(--on-lagoon)] transition-all hover:brightness-110 active:scale-95 cursor-pointer"
            >
              {lang === 'ar' ? 'مسح البحث' : 'Clear search'}
            </button>
          </div>
        )}
      </div>
    </main>
  );
};
