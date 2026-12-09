import React from 'react';
import { Dish, formatKD } from '../data/menuData';
import { DishImage } from './DishImage';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
} from './Icons';

interface DishCardProps {
  dish: Dish;
  lang: 'en' | 'ar';
  onOpenDetail: (dish: Dish) => void;
}

export const DishCard: React.FC<DishCardProps> = ({
  dish,
  lang,
  onOpenDetail,
}) => {
  const ArrowChevron = lang === 'ar' ? ChevronLeftIcon : ChevronRightIcon;

  return (
    <article
      onClick={() => onOpenDetail(dish)}
      className="group relative flex h-[156px] sm:h-[164px] w-full items-stretch overflow-hidden rounded-[var(--radius-lg)] border border-[var(--line)] bg-[var(--surface)] transition-all duration-200 hover:border-[var(--lagoon)]/50 hover:-translate-y-0.5 cursor-pointer"
      style={{ boxShadow: 'var(--shadow-card)' }}
    >
      {/* ~41% Image Area — vertical rounded portrait frame */}
      <div className="relative h-full w-[41%] shrink-0 overflow-hidden rounded-[18px]">
        <DishImage
          src={dish.image}
          alt={dish.name[lang]}
          className="h-full w-full"
          imgClassName="group-hover:scale-[1.05] transition-transform duration-500"
        />
      </div>

      {/* ~59% Text & Bottom-End Arrow Area */}
      <div className="relative flex min-w-0 flex-1 flex-col justify-center gap-2 py-3.5 ps-3.5 pe-7">
        <h3 className="line-clamp-3 font-display-brand text-[14px] font-semibold leading-[1.3] text-[var(--ink)] transition-colors group-hover:text-[var(--lagoon-text)]">
          {dish.name[lang]}
        </h3>

        <span className="font-display-brand text-[13.5px] font-bold text-[var(--lagoon-text)]">
          {formatKD(dish.priceKD, lang)}
        </span>

        {/* Bottom-End Corner: Bare Arrow Icon Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenDetail(dish);
          }}
          aria-label={
            lang === 'ar'
              ? `افتح صفحة ${dish.name.ar}`
              : `Open ${dish.name.en} details`
          }
          className="absolute bottom-2.5 end-2 inline-flex h-8 w-8 items-center justify-center rounded-[10px] text-[var(--ink)] transition-all group-hover:text-[var(--lagoon)] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 active:scale-92 cursor-pointer"
        >
          <ArrowChevron size={18} />
        </button>
      </div>
    </article>
  );
};
