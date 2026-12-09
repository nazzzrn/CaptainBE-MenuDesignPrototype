import React from 'react';
import { CATEGORIES, CategoryId, Dish } from '../data/menuData';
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
}

export const MenuListingScreen: React.FC<MenuListingScreenProps> = ({
  dishes,
  lang,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onOpenDetail,
}) => {
  const activeCategoryObj =
    CATEGORIES.find((c) => c.id === selectedCategory) ?? CATEGORIES[0];

  return (
    <main className="animate-screen-in mx-auto w-full max-w-[1080px] px-4 pb-16 pt-5 sm:px-6 sm:pt-7 lg:px-8">
      {/* Top Controls Band: Search Bar & Horizontal Category Chips */}
      <section
        aria-label={lang === 'ar' ? 'البحث والتصنيفات' : 'Menu filters'}
        className="space-y-4"
      >
        {/* Search Input */}
        <div className="relative max-w-2xl">
          <span className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-4 text-[var(--muted)]">
            <SearchIcon size={19} />
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={
              lang === 'ar' ? 'ابحث في القائمة...' : 'Search the menu'
            }
            aria-label={lang === 'ar' ? 'ابحث في القائمة' : 'Search the menu'}
            className="h-12 w-full rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--surface)] ps-11 pe-11 text-[15px] text-[var(--ink)] placeholder:text-[var(--muted)] transition-colors focus:border-[var(--lagoon)] focus:outline-none"
            style={{ boxShadow: '0 1px 2px rgba(23, 48, 46, 0.04)' }}
          />
          {searchQuery.trim().length > 0 && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label={lang === 'ar' ? 'مسح البحث' : 'Clear search'}
              className="absolute inset-y-0 end-1.5 my-auto inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] text-[var(--muted)] hover:bg-[var(--sand)] hover:text-[var(--ink)] cursor-pointer"
            >
              <ClearIcon size={17} />
            </button>
          )}
        </div>

        {/* Horizontal Scrollable Category Chips */}
        <div
          role="tablist"
          aria-label={lang === 'ar' ? 'تصنيفات القائمة' : 'Menu categories'}
          className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
        >
          {CATEGORIES.map((category) => {
            const isActive = category.id === selectedCategory;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectCategory(category.id)}
                className={`inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-[var(--radius-pill)] border px-5 text-sm font-semibold transition-all active:scale-[0.97] cursor-pointer ${
                  isActive
                    ? 'border-[var(--deep)] bg-[var(--deep)] text-[var(--on-deep)] shadow-sm'
                    : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)]/35 hover:bg-[var(--sand)]/55'
                }`}
              >
                {category.label[lang]}
              </button>
            );
          })}
        </div>
      </section>

      {/* Hairline Divider & Active Category Heading */}
      <div className="mt-5 border-t border-[var(--line)] pt-5 sm:mt-6 sm:pt-6">
        <div className="mb-4 flex items-baseline justify-between gap-4 sm:mb-5">
          <h1 className="font-display-brand text-[22px] sm:text-[26px] font-semibold tracking-tight text-[var(--ink)]">
            {activeCategoryObj.label[lang]}
          </h1>
          <span className="font-mono-brand text-xs font-medium text-[var(--muted)]">
            {lang === 'ar'
              ? `${dishes.length} أصناف`
              : `${dishes.length} ${dishes.length === 1 ? 'dish' : 'dishes'}`}
          </span>
        </div>

        {/* Responsive Dish Grid: 1 col (small mobile) -> 2 col (sm) -> 3 col (tablet md) -> 4 col (desktop lg+) */}
        {dishes.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
            {dishes.map((dish) => (
              <DishCard
                key={dish.id}
                dish={dish}
                lang={lang}
                onOpenDetail={onOpenDetail}
              />
            ))}
          </div>
        ) : (
          <div
            className="flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-[var(--line)] bg-[var(--surface)] px-6 py-14 text-center"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            <p className="font-display-brand text-lg font-semibold text-[var(--ink)]">
              {lang === 'ar'
                ? 'لا توجد أطباق مطابقة لبحثك'
                : 'No dishes match your search'}
            </p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {lang === 'ar'
                ? 'جرّب كلمة بحث أخرى أو استعرض كل القائمة.'
                : 'Try a different keyword or browse all menu categories.'}
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onSelectCategory('all');
              }}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-md)] bg-[var(--lagoon)] px-5 font-display-brand text-sm font-semibold text-[var(--on-lagoon)] transition-all hover:brightness-105 active:scale-95 cursor-pointer"
            >
              {lang === 'ar' ? 'عرض كل القائمة' : 'Reset filters'}
            </button>
          </div>
        )}
      </div>
    </main>
  );
};
