import React from 'react';

/**
 * CaptainBE Brand Icon Guidelines (Section 05 · Foundations):
 * "Rounded line icons, 2 px stroke on a 24 px grid, round caps and joins.
 *  Ink or muted by default; lagoon when active. No filled or emoji-style icons."
 */

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

const baseProps = (size = 20): React.SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
});

export const CartIcon: React.FC<IconProps> = ({ size = 20, ...props }) => (
  <svg {...baseProps(size)} {...props}>
    <circle cx="9" cy="20" r="1.5" />
    <circle cx="17" cy="20" r="1.5" />
    <path d="M3 4h2.5l2.2 10.4a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 1.9-1.4L21 7H6.2" />
  </svg>
);

export const SearchIcon: React.FC<IconProps> = ({ size = 20, ...props }) => (
  <svg {...baseProps(size)} {...props}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

export const ClearIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size)} {...props}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

export const ChevronRightIcon: React.FC<IconProps> = ({ size = 20, ...props }) => (
  <svg {...baseProps(size)} {...props}>
    <path d="m9 6 6 6-6 6" />
  </svg>
);

export const ChevronLeftIcon: React.FC<IconProps> = ({ size = 20, ...props }) => (
  <svg {...baseProps(size)} {...props}>
    <path d="m15 18-6-6 6-6" />
  </svg>
);

export const TallChevronLeftIcon: React.FC<React.SVGProps<SVGSVGElement>> = (
  props
) => (
  <svg
    width={22}
    height={48}
    viewBox="0 0 20 44"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.3}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M15 4 5 22l10 18" />
  </svg>
);

export const TallChevronRightIcon: React.FC<React.SVGProps<SVGSVGElement>> = (
  props
) => (
  <svg
    width={22}
    height={48}
    viewBox="0 0 20 44"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.3}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="m5 4 10 18L5 40" />
  </svg>
);

export const ArrowLeftIcon: React.FC<IconProps> = ({ size = 20, ...props }) => (
  <svg {...baseProps(size)} {...props}>
    <path d="m15 18-6-6 6-6" />
    <path d="M9 12h11" />
  </svg>
);

export const ArrowRightIcon: React.FC<IconProps> = ({ size = 20, ...props }) => (
  <svg {...baseProps(size)} {...props}>
    <path d="m9 18 6-6-6-6" />
    <path d="M15 12H4" />
  </svg>
);

export const PlusIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size)} {...props}>
    <path d="M12 5v14" />
    <path d="M5 12h14" />
  </svg>
);

export const MinusIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size)} {...props}>
    <path d="M5 12h14" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size)} {...props}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

/**
 * 5-point rating star (rounded line icon, distinct from Noor's 4-point star).
 */
export const StarRatingIcon: React.FC<IconProps> = ({ size = 18, ...props }) => (
  <svg {...baseProps(size)} {...props}>
    <polygon points="12 2.5 14.9 8.4 21.4 9.3 16.7 13.9 17.8 20.4 12 17.3 6.2 20.4 7.3 13.9 2.6 9.3 9.1 8.4 12 2.5" />
  </svg>
);

export const ProteinIcon: React.FC<IconProps> = ({ size = 20, ...props }) => (
  <svg {...baseProps(size)} {...props}>
    <path d="M6.5 6.5v11" />
    <path d="M3.5 8.5v7" />
    <path d="M17.5 6.5v11" />
    <path d="M20.5 8.5v7" />
    <path d="M6.5 12h11" />
  </svg>
);

export const CarbsIcon: React.FC<IconProps> = ({ size = 20, ...props }) => (
  <svg {...baseProps(size)} {...props}>
    <path d="M4 20 19 5" />
    <path d="M10 14c-1.5-2.5-.5-5 2-6 1 2.5 0 5-2 6Z" />
    <path d="M14 10c-1.5-2.5-.5-5 2-6 1 2.5 0 5-2 6Z" />
    <path d="M14 14c2.5 1.5 5 .5 6-2-2.5-1-5 0-6 2Z" />
    <path d="M10 18c2.5 1.5 5 .5 6-2-2.5-1-5 0-6 2Z" />
  </svg>
);

export const FatsIcon: React.FC<IconProps> = ({ size = 20, ...props }) => (
  <svg {...baseProps(size)} {...props}>
    <path d="M12 3.5C8.5 8.2 6 11.4 6 14.5a6 6 0 0 0 12 0c0-3.1-2.5-6.3-6-11Z" />
    <path d="M9.5 15.5a2.5 2.5 0 0 0 2.5 2" />
  </svg>
);

export const CashIcon: React.FC<IconProps> = ({ size = 22, ...props }) => (
  <svg {...baseProps(size)} {...props}>
    <rect x="3" y="6" width="18" height="12" rx="2.5" />
    <circle cx="12" cy="12" r="2.5" />
    <path d="M6.5 12h.01" />
    <path d="M17.5 12h.01" />
  </svg>
);

export const KnetIcon: React.FC<IconProps> = ({ size = 22, ...props }) => (
  <svg {...baseProps(size)} {...props}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="M3 9.5h18" />
    <path d="M7 14.5h4" />
    <path d="M15 14.5h2" />
  </svg>
);

export const CardIcon: React.FC<IconProps> = ({ size = 22, ...props }) => (
  <svg {...baseProps(size)} {...props}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="M3 10h18" />
    <rect x="6.5" y="13.5" width="3.5" height="2.5" rx="0.5" />
  </svg>
);

export const ShoppingBagIcon: React.FC<IconProps> = ({ size = 28, ...props }) => (
  <svg {...baseProps(size)} {...props}>
    <path d="M6 7h12l1 13H5L6 7Z" />
    <path d="M9 7V5.5a3 3 0 0 1 6 0V7" />
  </svg>
);

export const SpinnerIcon: React.FC<IconProps> = ({ size = 20, ...props }) => (
  <svg {...baseProps(size)} {...props}>
    <path d="M12 3a9 9 0 1 0 9 9" />
  </svg>
);

