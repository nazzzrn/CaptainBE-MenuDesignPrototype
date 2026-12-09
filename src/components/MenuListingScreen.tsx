import React, { useEffect, useRef, useState } from 'react';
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
  onOpenDetail,
  onMobileQuickAdd,
}) => {
  const activeCategoryObj =
    CATEGORIES.find((c) => c.id === selectedCategory) ?? CATEGORIES[0];

  const inputRef = useRef<HTMLInputElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [headerOffset, setHeaderOffset] = useState<number>(73);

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
      {/* ================= SEARCH BAR (pill input + separate Search button) ================= */}
      <section
        aria-label={lang === 'ar' ? 'البحث في القائمة' : 'Search the menu'}
        className="mx-auto w-full max-w-[1080px] px-3 pt-5 sm:px-6 sm:pt-7 lg:px-8"
      >
        <form
          role="search"
          onSubmit={handleSearchSubmit}
          className="flex w-full max-w-2xl items-stretch gap-2"
        >
          {/* Input: fully rounded start, softer end */}
          <div className="relative min-w-0 flex-1">
            <span className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-4 sm:ps-5 text-[var(--lagoon-text)]">
              <SearchIcon size={20} />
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
              aria-label={lang === 'ar' ? 'ابحث في القائمة' : 'Search the menu'}
              className="h-12 sm:h-[52px] w-full rounded-s-full rounded-e-[12px] border border-[var(--line)] bg-[var(--surface)] ps-11 sm:ps-12 pe-11 text-[15px] text-[var(--ink)] placeholder:text-[var(--muted)] transition-[border-color,box-shadow] focus:border-[var(--lagoon)] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lagoon)] [&::-webkit-search-cancel-button]:appearance-none"
              style={{ boxShadow: 'var(--shadow-card)' }}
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
                <ClearIcon size={17} />
              </button>
            )}
          </div>

          {/* Button: softer start, fully rounded end (mirrors in RTL via logical radii) */}
          <button
            type="submit"
            aria-label={lang === 'ar' ? 'بحث' : 'Search'}
            className="inline-flex h-12 sm:h-[52px] shrink-0 items-center justify-center gap-2 rounded-s-[12px] rounded-e-full bg-[var(--lagoon)] px-5 sm:px-7 font-display-brand text-[15px] font-semibold text-[var(--on-lagoon)] transition-all duration-200 hover:brightness-110 hover:-translate-y-px active:translate-y-0 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lagoon)] cursor-pointer max-[359px]:px-3.5"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            <SearchIcon size={18} className="hidden max-[359px]:block" />
            <span className="max-[359px]:hidden">
              {lang === 'ar' ? 'بحث' : 'Search'}
            </span>
          </button>
        </form>
      </section>

      {/* ================= CATEGORY BAR (sticky band with doodle icons) ================= */}
      <div
        ref={barRef}
        className="sticky z-30 mt-4 sm:mt-5 w-full bg-[var(--deep)] text-[var(--on-deep)]"
        style={{ top: headerOffset, boxShadow: '0 6px 18px rgba(23, 48, 46, 0.12)' }}
      >
        <div className="mx-auto w-full max-w-[1080px] sm:px-4 lg:px-6">
          <div
            role="tablist"
            aria-label={lang === 'ar' ? 'تصنيفات القائمة' : 'Menu categories'}
            className="cat-scroller no-scrollbar flex overflow-x-auto px-2 py-1.5 sm:px-3"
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
                    } group relative flex min-h-[64px] w-[calc((100vw-16px)/4.5)] sm:w-[88px] shrink-0 flex-col items-center justify-center gap-1 rounded-[var(--radius-md)] px-1 pb-2 pt-1.5 transition-colors duration-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--lagoon-light)] cursor-pointer ${
                      isActive
                        ? 'text-[var(--on-deep)]'
                        : 'text-[var(--on-deep)]/55 hover:text-[var(--on-deep)]/85'
                    }`}
                  >
                    <span
                      key={isActive ? `${category.id}-on` : `${category.id}-off`}
                      className="cat-icon inline-flex"
                    >
                      <CategoryDoodle id={category.id} size={28} />
                    </span>
                    <span
                      className={`max-w-full truncate text-[11.5px] sm:text-xs leading-tight ${
                        isActive ? 'font-semibold' : 'font-medium'
                      }`}
                    >
                      {category.label[lang]}
                    </span>

                    {/* Active indicator: short underline */}
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-0.5 left-1/2 h-[3px] -translate-x-1/2 rounded-full bg-[var(--lagoon-light)] transition-all duration-300 ${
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
        className="mx-auto w-full max-w-[1080px] px-[10px] pt-4 md:px-6 md:pt-6 lg:px-8"
      >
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

        {/* Responsive Dish Grid: 2 col vertical (mobile <768px) -> 3 col side-by-side (tablet md) -> 4 col side-by-side (desktop lg+) */}
        {dishes.length > 0 ? (
          <div className="grid grid-cols-2 items-stretch gap-[9px] md:grid-cols-3 md:gap-5 lg:grid-cols-4 lg:gap-5">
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
