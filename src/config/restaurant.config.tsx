import React from 'react';

export type ThemeVersion = 'v1' | 'v2';

/** Set to false to hide the V1 | V2 demo switcher everywhere */
export const SHOW_VERSION_SWITCHER = true;

export interface LocalizedText {
  en: string;
  ar: string;
}

export interface RestaurantLogoProps {
  className?: string;
}

export interface RestaurantConfig {
  /** Restaurant display name */
  name: LocalizedText;
  /** Optional location/branch shown after a dot in the cover pill if provided */
  location?: LocalizedText | null;
  /** Version 1 brand logo component */
  Logo: React.FC<RestaurantLogoProps>;
  /** Version 2 brand logo component (image file — swap public/brand/karak-city-v2-logo.svg anytime) */
  LogoV2: React.FC<RestaurantLogoProps>;
  /**
   * Optional CSS custom property overrides for theming the cover/app per restaurant
   * without hunting through component styles.
   */
  theme?: Record<string, string>;
}

/**
 * Placeholder inline-SVG brand lockup for "Karak City".
 * Designed to stay razor-sharp at any resolution on dark backgrounds
 * and easy to swap out once the restaurant provides its final vector file.
 */
export const KarakCityLogo: React.FC<RestaurantLogoProps> = ({
  className = 'h-8 sm:h-9 w-auto',
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 166 44"
    fill="none"
    style={{ direction: 'ltr' }}
    role="img"
    aria-label="Karak City"
    className={className}
  >
    <title>Karak City</title>

    {/* Rounded Emblem Tile */}
    <rect
      x="1.5"
      y="3"
      width="38"
      height="38"
      rx="11"
      fill="rgba(127, 224, 214, 0.12)"
      stroke="var(--lagoon-light)"
      strokeOpacity="0.55"
      strokeWidth="1.5"
    />

    {/* Rising Steam Wisps */}
    <path
      d="M17.5 14.5c0-1.8 1.8-2.4 1.8-4.2"
      stroke="var(--lagoon-light)"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <path
      d="M23 15c0-1.8 1.8-2.4 1.8-4.2"
      stroke="var(--lagoon-light)"
      strokeOpacity="0.8"
      strokeWidth="1.75"
      strokeLinecap="round"
    />

    {/* Traditional Karak Cup / Glass Silhouette */}
    <path
      d="M13 18.5h14l-1.7 11.2a3.2 3.2 0 0 1-3.16 2.8h-4.28a3.2 3.2 0 0 1-3.16-2.8L13 18.5Z"
      stroke="var(--on-deep)"
      strokeWidth="1.9"
      strokeLinejoin="round"
    />
    {/* Cup Handle */}
    <path
      d="M26.6 20.5h1.9a2.6 2.6 0 0 1 0 5.2h-2.5"
      stroke="var(--on-deep)"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    {/* Tea Level Accent Line */}
    <path
      d="M14.8 23.2h10.4"
      stroke="var(--lagoon-light)"
      strokeWidth="1.6"
      strokeLinecap="round"
    />

    {/* Brand Wordmark: "Karak" (bold white) + "City" (light lagoon accent) */}
    <text
      x="50"
      y="29.5"
      fill="var(--on-deep)"
      style={{
        fontFamily: 'var(--font-display)',
        fontSize: '22px',
        fontWeight: 700,
        letterSpacing: '-0.02em',
      }}
    >
      Karak
      <tspan
        dx="5"
        fill="var(--lagoon-light)"
        style={{ fontWeight: 600 }}
      >
        City
      </tspan>
    </text>
  </svg>
);

export const KarakCityLogoV2: React.FC<RestaurantLogoProps> = ({
  className = 'h-9 sm:h-10 w-auto',
}) => (
  <img
    src="/brand/karak-city-v2-logo.svg"
    alt="Karak City"
    className={`block object-contain select-none ${className}`}
  />
);

export const RESTAURANT_CONFIG: RestaurantConfig = {
  name: {
    en: 'Karak City',
    ar: 'كرك سيتي',
  },
  location: null,
  Logo: KarakCityLogo,
  LogoV2: KarakCityLogoV2,
};

export function getRestaurantPillText(
  config: RestaurantConfig,
  lang: 'en' | 'ar'
): string {
  const baseName = config.name[lang];
  const loc = config.location?.[lang]?.trim();
  return loc ? `${baseName} · ${loc}` : baseName;
}
