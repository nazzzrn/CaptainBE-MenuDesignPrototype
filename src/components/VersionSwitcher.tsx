import React from 'react';
import {
  SHOW_VERSION_SWITCHER,
  ThemeVersion,
} from '../config/restaurant.config';

interface VersionSwitcherProps {
  version: ThemeVersion;
  onChange: (next: ThemeVersion) => void;
  lang: 'en' | 'ar';
}

export const VersionSwitcher: React.FC<VersionSwitcherProps> = ({
  version,
  onChange,
  lang,
}) => {
  if (!SHOW_VERSION_SWITCHER) return null;

  return (
    <div
      role="group"
      aria-label={lang === 'ar' ? 'تبديل تصميم النسخة' : 'Design version'}
      className="inline-flex h-9 items-center rounded-[var(--radius-pill)] border border-white/25 bg-white/8 p-0.5 text-[11.5px] sm:text-xs font-display-brand font-semibold text-[var(--on-deep)]"
    >
      <button
        type="button"
        onClick={() => onChange('v1')}
        aria-pressed={version === 'v1'}
        className={`inline-flex h-full items-center justify-center rounded-[var(--radius-pill)] px-2 sm:px-2.5 transition-colors cursor-pointer ${
          version === 'v1'
            ? 'bg-white text-[var(--deep)] shadow-xs'
            : 'text-[var(--on-deep)]/75 hover:text-[var(--on-deep)]'
        }`}
      >
        V1
      </button>
      <button
        type="button"
        onClick={() => onChange('v2')}
        aria-pressed={version === 'v2'}
        className={`inline-flex h-full items-center justify-center rounded-[var(--radius-pill)] px-2 sm:px-2.5 transition-colors cursor-pointer ${
          version === 'v2'
            ? 'bg-white text-[var(--deep)] shadow-xs'
            : 'text-[var(--on-deep)]/75 hover:text-[var(--on-deep)]'
        }`}
      >
        V2
      </button>
    </div>
  );
};
