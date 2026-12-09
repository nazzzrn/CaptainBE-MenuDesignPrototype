import React from 'react';
import { CategoryId } from '../data/menuData';

/**
 * Hand-drawn style category doodles.
 * One consistent set: 32px grid, single colour (currentColor), 1.75px stroke,
 * round caps and joins. Shapes marked "doodle-fill" get a soft tint when the
 * category is active (see .cat-tab-active in index.css).
 */

const svgProps: React.SVGProps<SVGSVGElement> = {
  viewBox: '0 0 32 32',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

const AllMenuDoodle = () => (
  <>
    <path className="doodle-fill" d="M16.2 8.4c4.8-.1 8.6 3.8 8.4 8.6-.1 4.6-3.9 8.3-8.5 8.3-4.8.1-8.6-3.8-8.5-8.6.1-4.6 3.9-8.2 8.6-8.3z" />
    <path d="M16 12.2c2.7-.1 4.9 2.1 4.8 4.8 0 2.6-2.2 4.7-4.8 4.7-2.7 0-4.8-2.2-4.7-4.9.1-2.5 2.1-4.6 4.7-4.6z" />
    <path d="M3.2 6.8v3.6c0 1.2.6 2 1.4 2s1.5-.8 1.5-2V6.8M4.6 6.9v5.5M4.6 12.4V26.8" />
    <path d="M27.6 26.8V6.9c-1.9.7-2.9 3.1-2.9 6.3 0 1.8 1 2.9 2.9 2.9" />
  </>
);

const BurgerDoodle = () => (
  <>
    <path className="doodle-fill" d="M5.8 14.6c.1-4.7 4.6-7.9 10.2-7.9 5.5.1 10.1 3.2 10.2 7.8z" />
    <path d="M11.8 10.6l.7-.4M15.9 9.3l.7.2M19.9 10.9l.5-.5" />
    <path d="M4.9 18.3c2.1-1 3.4.9 5.6 0 2-.9 3.5.9 5.5 0s3.4.9 5.6 0c2-.9 3.4.9 5.5-.1" />
    <path d="M6.4 21.6h19.2" />
    <path d="M6.5 22.6c.1 2.3 1.6 3.5 4 3.5h11c2.4 0 4-1.2 4-3.6" />
  </>
);

const ClubDoodle = () => (
  <>
    <path className="doodle-fill" d="M3.8 25.6 13.4 7.2l2.1 18.3z" />
    <path d="M5.7 21.8h9.5M7.6 18.1h7.4M13.4 7.2V4.1" />
    <path className="doodle-fill" d="M17.4 25.6 27 7.4l1.6 18.1z" />
    <path d="M19.3 21.8h9M21.2 18.1h7.1M27 7.4V4.3" />
  </>
);

const WrapDoodle = () => (
  <>
    <path className="doodle-fill" d="M10 10.6 13.1 27h5.9l3-16.4" />
    <path d="M10.3 9.6c1-2.2 2.2-.6 3.2-2.4s2.4-.4 3.4-1.8 2.4.6 3.3 1.6 2.1 1 2 2.7" />
    <path d="M9.9 10.6h12.2M11.4 17.6l9.1-4.6M12.4 23.1l8.7-4.1" />
  </>
);

const ChapatiDoodle = () => (
  <>
    <path className="doodle-fill" d="M16.1 4.8c6.3 0 11.3 4.9 11.1 11.3-.2 6.1-5 11-11.2 11.1-6.3.1-11.3-4.9-11.2-11.2.2-6.3 5-11.2 11.3-11.2z" />
    <path d="M10.9 11.5c.8-.5 1.7-.2 2.1.5M18.4 9.7c.9-.2 1.6.3 1.9 1M20.8 17.4c.8.1 1.3.8 1.2 1.7M12.4 19c.7.3 1.1 1 .9 1.8M16.4 14.7h.01" />
  </>
);

const ComboDoodle = () => (
  <>
    <path className="doodle-fill" d="M3.4 18.1c.1-3.3 2.9-5.5 6.3-5.5s6.1 2.2 6.2 5.5z" />
    <path d="M3.4 20.6h12.4M4 23c0 1.6 1.1 2.5 2.8 2.5h5.8c1.7 0 2.8-.9 2.8-2.5" />
    <path className="doodle-fill" d="M18.5 13h9.6l-1.6 13h-6.5z" />
    <path d="M20 13l-.8-6.4M22.5 13V5.1M25 13l.8-6.7M27 13l1.2-4.4" />
  </>
);

const PlateItemsDoodle = () => (
  <>
    <path className="doodle-fill" d="M5.6 22.5c-.1-6 4.6-10.6 10.4-10.6 5.9 0 10.6 4.6 10.5 10.6z" />
    <path d="M3.4 22.5h25.2M6.2 26h19.6" />
    <path d="M14.6 11.9c0-1 .6-1.8 1.4-1.8s1.4.8 1.4 1.8" />
    <path d="M10 17.6c1-1.4 2.3-2.4 3.8-2.9" />
  </>
);

const JuicesDoodle = () => (
  <>
    <path className="doodle-fill" d="M8.4 10.5h13.1l-1.8 16a1.8 1.8 0 0 1-1.8 1.5h-5.8a1.8 1.8 0 0 1-1.8-1.5z" />
    <path d="M9.3 15.6h11.3M17.4 10.5 19.9 3.6l3.1.8" />
    <path d="M22.5 7c2.3 0 4.1 1.8 4.1 4s-1.8 4-4.1 4-4-1.8-4-4 1.8-4 4-4zM22.5 7.2v7.6M18.7 11h7.7" />
  </>
);

const MilkshakesDoodle = () => (
  <>
    <path className="doodle-fill" d="M9.4 14h13.2l-1.7 13a1.6 1.6 0 0 1-1.6 1.4h-6.6a1.6 1.6 0 0 1-1.6-1.4z" />
    <path d="M8.4 14h15.2M10 14c0-3.4 2.7-5.8 6-5.8s6 2.4 6 5.8M17 8.3l2.5-5.5 2.6.7M11.5 19.1h9" />
  </>
);

const MojitosDoodle = () => (
  <>
    <path className="doodle-fill" d="M7.4 9h17.2l-2 16.5a2.2 2.2 0 0 1-2.2 2H11.6a2.2 2.2 0 0 1-2.2-2z" />
    <rect x="11" y="16" width="4.5" height="4.5" rx="1" transform="rotate(-8 13.2 18.2)" />
    <rect x="16.6" y="19.2" width="4.5" height="4.5" rx="1" transform="rotate(10 18.8 21.4)" />
    <path d="M16 9c-.4-2.6 1-4.6 3.8-5.2.3 2.6-1.1 4.6-3.8 5.2zM16 9c-1.6-1.8-3.8-2-5.6-.8 1.5 1.8 3.7 2 5.6.8z" />
  </>
);

const SoftDrinksDoodle = () => (
  <>
    <path className="doodle-fill" d="M10.5 9.5h11V26a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2z" />
    <path d="M11.5 9.5l1-3h7l1 3M14.5 5h3M10.5 14h11M10.5 22.5h11" />
    <path d="M25.5 5.8a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4zM27 11.2a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6zM5.8 9.6a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8z" />
  </>
);

const TeaDoodle = () => (
  <>
    <path className="doodle-fill" d="M7 14h15v4.5a6.5 6.5 0 0 1-6.5 6.5h-2A6.5 6.5 0 0 1 7 18.5z" />
    <path d="M22 15.5h1.6a2.8 2.8 0 0 1 0 5.6h-2.2M4 27.5c3.6 1 18 1 22.5 0" />
    <path d="M11.5 10.5c-1-1.3-.2-2.3.5-3.2s.9-1.8 0-3M16.2 10.5c-1-1.3-.2-2.3.5-3.2s.9-1.8 0-3" />
  </>
);

const DOODLES: Record<CategoryId, React.FC> = {
  all: AllMenuDoodle,
  burger: BurgerDoodle,
  club: ClubDoodle,
  wrap: WrapDoodle,
  chapati: ChapatiDoodle,
  combo: ComboDoodle,
  'plate-items': PlateItemsDoodle,
  juices: JuicesDoodle,
  milkshakes: MilkshakesDoodle,
  mojitos: MojitosDoodle,
  'soft-drinks': SoftDrinksDoodle,
  tea: TeaDoodle,
};

export const CategoryDoodle: React.FC<{
  id: CategoryId;
  size?: number;
  className?: string;
}> = ({ id, size = 28, className }) => {
  const Shapes = DOODLES[id];
  return (
    <svg width={size} height={size} className={className} {...svgProps}>
      <Shapes />
    </svg>
  );
};
