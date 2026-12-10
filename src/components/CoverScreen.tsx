import React, { useEffect, useRef } from 'react';
import {
  getRestaurantPillText,
  RESTAURANT_CONFIG,
  ThemeVersion,
} from '../config/restaurant.config';
import { ArrowLeftIcon, ArrowRightIcon } from './Icons';
import { VersionSwitcher } from './VersionSwitcher';

interface CoverScreenProps {
  lang: 'en' | 'ar';
  themeVersion: ThemeVersion;
  onChangeThemeVersion: (next: ThemeVersion) => void;
  isExiting: boolean;
  onToggleLang: () => void;
  onStartOrdering: () => void;
}

interface CoverSlide {
  id: string;
  src: string;
  alt: { en: string; ar: string };
}

/**
 * 12 distinct restaurant slides combining the 6 user-attached dishes
 * and 6 signature CaptainBE menu items for a seamless infinite 3D loop.
 */
const COVER_SLIDES: CoverSlide[] = [
  {
    id: 'pasta-alfredo',
    src: '/images/cover/cover-1-pasta.jpg',
    alt: { en: 'Crispy Chicken Fettuccine', ar: 'فيتوتشيني دجاج مقرمش' },
  },
  {
    id: 'charcoal-skewers',
    src: '/images/cover/cover-2-skewers.jpg',
    alt: { en: 'Charcoal Beef Skewers', ar: 'مشويات لحم على الفحم' },
  },
  {
    id: 'magic-burger',
    src: '/images/dishes/magic-burger.jpg',
    alt: { en: 'Magic Burger Samoon', ar: 'ماجيك برجر صمون' },
  },
  {
    id: 'wings-fries-slate',
    src: '/images/cover/cover-6-wings-fries.jpg',
    alt: { en: 'Loaded Tenders & Chili Fries', ar: 'تندرز وبطاط بالجبن' },
  },
  {
    id: 'steak-brunch',
    src: '/images/cover/cover-4-steak-latte.jpg',
    alt: { en: 'Steak Platter & Latte', ar: 'طبق ستيك ولاتيه' },
  },
  {
    id: 'mango-juice',
    src: '/images/dishes/mango-juice.jpg',
    alt: { en: 'Alphonso Mango Juice', ar: 'عصير مانجو ألفونسو' },
  },
  {
    id: 'curry-naan-feast',
    src: '/images/cover/cover-3-feast.jpg',
    alt: { en: 'Signature Curry & Naan', ar: 'أطباق كاري وخبز طازج' },
  },
  {
    id: 'halloumi-wrap',
    src: '/images/dishes/halloumi-wrap.jpg',
    alt: { en: 'Halloumi & Za’atar Wrap', ar: 'راب حلوم وزعتر' },
  },
  {
    id: 'grilled-chicken-bowl',
    src: '/images/cover/cover-5-chicken-bowl.jpg',
    alt: { en: 'Herb Grilled Chicken Bowl', ar: 'طبق دجاج مشوي بالأعشاب' },
  },
  {
    id: 'mint-mojito',
    src: '/images/dishes/mint-mojito.jpg',
    alt: { en: 'Lagoon Mint Lemon Mojito', ar: 'موهيتو ليمون ونعناع' },
  },
  {
    id: 'zinger-combo',
    src: '/images/dishes/zinger-combo.jpg',
    alt: { en: 'Zinger Combo Box', ar: 'بوكس زنجر كومبو' },
  },
  {
    id: 'karak-tea',
    src: '/images/dishes/karak-tea.jpg',
    alt: { en: 'Saffron & Cardamom Karak', ar: 'شاي كرك بالهيل والزعفران' },
  },
];

interface CylinderMetrics {
  radius: number;
  perspective: number;
  zBase: number;
  cardW: number;
  cardH: number;
  stepDeg: number;
  stageH: number;
}

function getCylinderMetrics(viewportWidth: number): CylinderMetrics {
  if (viewportWidth < 640) {
    return {
      radius: 360,
      perspective: 400,
      zBase: 90,
      cardW: 112,
      cardH: 150,
      stepDeg: 19.8,
      stageH: 228,
    };
  }
  if (viewportWidth < 1024) {
    return {
      radius: 610,
      perspective: 580,
      zBase: 145,
      cardW: 150,
      cardH: 196,
      stepDeg: 15.6,
      stageH: 288,
    };
  }
  return {
    radius: 880,
    perspective: 790,
    zBase: 215,
    cardW: 192,
    cardH: 242,
    stepDeg: 14.0,
    stageH: 352,
  };
}

export const CoverScreen: React.FC<CoverScreenProps> = ({
  lang,
  themeVersion,
  onChangeThemeVersion,
  isExiting,
  onToggleLang,
  onStartOrdering,
}) => {
  const CtaArrow = lang === 'ar' ? ArrowLeftIcon : ArrowRightIcon;
  const RestaurantLogo =
    themeVersion === 'v2' ? RESTAURANT_CONFIG.LogoV2 : RESTAURANT_CONFIG.Logo;
  const pillText = getRestaurantPillText(RESTAURANT_CONFIG, lang);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const textBlockRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const isHoveredRef = useRef<boolean>(false);
  const phaseRef = useRef<number>(0);

  useEffect(() => {
    const count = COVER_SLIDES.length;
    const reducedMotionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    let metrics = getCylinderMetrics(window.innerWidth);

    const applyStageMetrics = () => {
      const base = getCylinderMetrics(window.innerWidth);
      // Fit the carousel into the vertical space left between the text block and footer
      const mainH = mainRef.current?.clientHeight ?? window.innerHeight;
      const textH = textBlockRef.current?.offsetHeight ?? 0;
      const availH = mainH - textH - 12;
      const scale = Math.max(0.4, Math.min(1, availH / base.stageH));
      metrics = {
        radius: base.radius * scale,
        perspective: base.perspective * scale,
        zBase: base.zBase * scale,
        cardW: base.cardW * scale,
        cardH: base.cardH * scale,
        stepDeg: base.stepDeg,
        stageH: base.stageH * scale,
      };
      if (stageRef.current) {
        stageRef.current.style.perspective = `${metrics.perspective}px`;
        stageRef.current.style.height = `${metrics.stageH}px`;
      }
      cardRefs.current.forEach((el) => {
        if (!el) return;
        el.style.width = `${metrics.cardW}px`;
        el.style.height = `${metrics.cardH}px`;
        el.style.marginLeft = `${-metrics.cardW / 2}px`;
        el.style.marginTop = `${-metrics.cardH / 2}px`;
      });
    };

    const renderFrame = (phase: number) => {
      const { radius, zBase, stepDeg } = metrics;
      const degToRad = Math.PI / 180;

      for (let i = 0; i < count; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        let rel = (((i - phase) % count) + count) % count;
        if (rel >= count / 2) {
          rel -= count;
        }

        const alphaDeg = rel * stepDeg;
        const absDeg = Math.abs(alphaDeg);

        if (absDeg > 70) {
          el.style.visibility = 'hidden';
          continue;
        }

        const alphaRad = alphaDeg * degToRad;
        const x = radius * Math.sin(alphaRad);
        const z = radius * (1 - Math.cos(alphaRad)) - zBase;
        const rotY = -alphaDeg;

        el.style.visibility = 'visible';
        el.style.zIndex = `${Math.round(100 + absDeg)}`;
        el.style.transform = `translate3d(${x.toFixed(2)}px, 0px, ${z.toFixed(
          2
        )}px) rotateY(${rotY.toFixed(2)}deg)`;
      }
    };

    applyStageMetrics();
    renderFrame(phaseRef.current);

    const handleResize = () => {
      applyStageMetrics();
      renderFrame(phaseRef.current);
    };
    window.addEventListener('resize', handleResize);

    let rafId: number | null = null;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!reducedMotionQuery.matches) {
        const baseSpeed = isHoveredRef.current ? 0.14 : 0.42;
        const dir = lang === 'ar' ? -1 : 1;
        phaseRef.current =
          (((phaseRef.current + dir * baseSpeed * dt) % count) + count) % count;
        renderFrame(phaseRef.current);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    if (!reducedMotionQuery.matches) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [lang]);

  const coverThemeStyles: React.CSSProperties = {
    ...(RESTAURANT_CONFIG.theme as React.CSSProperties),
    background:
      themeVersion === 'v2'
        ? 'radial-gradient(ellipse 80% 55% at 50% 78%, var(--cover-radial-center) 0%, transparent 72%), linear-gradient(180deg, var(--cover-grad-start) 0%, var(--cover-grad-start) 22%, var(--cover-grad-mid1) 42%, var(--cover-grad-mid2) 76%, var(--cover-grad-end) 100%)'
        : lang === 'ar'
          ? 'radial-gradient(ellipse 75% 65% at 50% 62%, var(--cover-radial-center) 0%, transparent 70%), radial-gradient(ellipse 60% 55% at 85% 15%, var(--cover-radial-corner) 0%, transparent 65%), linear-gradient(225deg, var(--cover-grad-start) 0%, var(--cover-grad-mid1) 42%, var(--cover-grad-mid2) 82%, var(--cover-grad-end) 100%)'
          : 'radial-gradient(ellipse 75% 65% at 50% 62%, var(--cover-radial-center) 0%, transparent 70%), radial-gradient(ellipse 60% 55% at 15% 15%, var(--cover-radial-corner) 0%, transparent 65%), linear-gradient(135deg, var(--cover-grad-start) 0%, var(--cover-grad-mid1) 42%, var(--cover-grad-mid2) 82%, var(--cover-grad-end) 100%)',
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex h-[100dvh] max-h-[100dvh] w-full flex-col justify-between overflow-hidden text-[var(--on-deep)] select-none ${
        isExiting ? 'animate-cover-exit' : ''
      }`}
      style={coverThemeStyles}
    >
      {/* Subtle luminous highlight & faint dot texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute left-1/2 top-[60%] h-[380px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-[115px]"
          style={{
            background:
              'radial-gradient(circle, var(--lagoon-light) 0%, var(--glow) 48%, transparent 75%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255, 255, 255, 0.9) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
          }}
        />
      </div>

      {/* Top Bar: Restaurant Brand Logo (from config) + V1|V2 Switcher + Arabic/English Toggle (No Cart Icon) */}
      <header className="relative z-20 mx-auto flex w-full max-w-[1180px] shrink-0 items-center justify-between px-5 pt-4 sm:px-8 sm:pt-6">
        <div
          className="animate-cover-stagger flex flex-col items-start"
          style={{ animationDelay: '40ms' }}
        >
          <RestaurantLogo
            className={
              themeVersion === 'v2'
                ? 'h-10 sm:h-12 w-auto'
                : 'h-8 sm:h-9 w-auto'
            }
          />
          <span className="mt-1 text-[10px] sm:text-[11px] font-medium leading-none tracking-wide text-white/65">
            {lang === 'ar' ? 'بدعم من ' : 'Powered by '}
            <span className="font-semibold text-white/90">CaptainBE</span>
          </span>
        </div>

        <div
          className="animate-cover-stagger flex items-center gap-2"
          style={{ animationDelay: '90ms' }}
        >
          <VersionSwitcher
            version={themeVersion}
            onChange={onChangeThemeVersion}
            lang={lang}
          />
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={
              lang === 'en'
                ? 'Switch language to Arabic'
                : 'تغيير اللغة إلى الإنجليزية'
            }
            className="inline-flex min-h-[40px] sm:min-h-[42px] items-center justify-center rounded-[var(--radius-pill)] border border-white/25 bg-white/8 px-4 sm:px-5 text-sm font-medium text-[var(--on-deep)] backdrop-blur-sm transition-colors hover:bg-white/16 focus-visible:outline-2 focus-visible:outline-[var(--lagoon-light)] active:scale-95 cursor-pointer"
          >
            {lang === 'en' ? 'العربية' : 'English'}
          </button>
        </div>
      </header>

      {/* Center Stage: Eyebrow + Headline + CTA Above Full-Width 3D Curved Auto-Scrolling Ribbon */}
      <main
        ref={mainRef}
        className="relative z-10 flex min-h-0 w-full flex-1 flex-col items-center justify-center overflow-hidden"
      >
        {/* Centered Hero Text & CTA Block */}
        <div
          ref={textBlockRef}
          className="relative z-30 mx-auto flex max-w-[680px] shrink-0 flex-col items-center px-5 text-center"
        >
          {/* Restaurant Name Eyebrow (driven by restaurant.config.tsx) */}
          <p
            className="animate-cover-stagger inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-white/18 bg-white/8 px-3.5 py-1 text-xs sm:text-[13px] font-semibold tracking-wide text-[var(--lagoon-light)] backdrop-blur-xs"
            style={{ animationDelay: '110ms' }}
          >
            <span>{pillText}</span>
          </p>

          {/* Large Display Headline */}
          <h1
            className="animate-cover-stagger mt-3 sm:mt-4 font-display-brand text-[26px] leading-[1.16] sm:text-[38px] sm:leading-[1.14] lg:text-[46px] xl:text-[50px] font-semibold tracking-[-0.02em] text-[var(--on-deep)]"
            style={{ animationDelay: '180ms' }}
          >
            {lang === 'ar' ? (
              <>
                طازج من مطبخنا،{' '}
                <span className="text-[var(--lagoon-light)]">
                  إلى طاولتك مباشرة.
                </span>
              </>
            ) : (
              <>
                Fresh from our kitchen,{' '}
                <span className="text-[var(--lagoon-light)]">
                  straight to your table.
                </span>
              </>
            )}
          </h1>

          {/* Big Primary "Start Ordering" CTA Button */}
          <div
            className="animate-cover-stagger mt-5 sm:mt-6"
            style={{ animationDelay: '260ms' }}
          >
            <button
              type="button"
              onClick={onStartOrdering}
              className="cover-cta-button group inline-flex h-[48px] sm:h-[52px] items-center justify-center gap-3 rounded-[var(--radius-pill)] bg-[var(--lagoon)] border border-[var(--lagoon-light)]/30 px-7 sm:px-9 font-display-brand text-[15px] sm:text-[16px] font-semibold text-[var(--on-lagoon)] transition-all hover:brightness-110 hover:scale-[1.02] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--lagoon-light)] active:scale-[0.98] cursor-pointer"
            >
              <span>{lang === 'ar' ? 'ابدأ الطلب' : 'Start Ordering'}</span>
              <CtaArrow
                size={19}
                className="transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
              />
            </button>
          </div>
        </div>

        {/* Full-Bleed 3D Curved Panoramic Auto-Scrolling Food Carousel */}
        <div
          aria-hidden="true"
          onMouseEnter={() => {
            isHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveredRef.current = false;
          }}
          className="animate-cover-stagger relative mt-1 sm:mt-0 lg:-mt-4 w-full overflow-x-clip overflow-y-visible"
          style={{ animationDelay: '320ms' }}
        >
          <div
            ref={stageRef}
            className="relative mx-auto w-full"
            style={{
              transformStyle: 'preserve-3d',
              perspectiveOrigin: '50% 50%',
            }}
          >
            {COVER_SLIDES.map((slide, idx) => (
              <div
                key={slide.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className="absolute left-1/2 top-1/2 overflow-hidden rounded-[20px] sm:rounded-[24px] border border-[var(--lagoon-light)]/35 bg-[var(--deep)]"
                style={{
                  willChange: 'transform',
                  backfaceVisibility: 'hidden',
                  boxShadow: '0 20px 44px rgba(4, 14, 13, 0.48)',
                }}
              >
                <img
                  src={slide.src}
                  alt=""
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Bottom Two-Line Footer: Service Modes + Noticeable "Powered by CaptainBE" Credit */}
      <footer
        className="animate-cover-stagger relative z-20 mx-auto flex w-full max-w-[1180px] shrink-0 flex-col items-center justify-center gap-2 px-5 pb-3.5 sm:px-8 sm:pb-5 text-center"
        style={{ animationDelay: '400ms' }}
      >
        <p className="text-xs sm:text-[13px] font-medium tracking-wide text-white/72">
          {lang === 'ar'
            ? 'محلي · سفري · توصيل'
            : 'Dine-in · Takeaway · Delivery'}
        </p>

        <div className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-white/15 bg-white/[0.07] px-3.5 py-1.5 backdrop-blur-xs">
          <span className="text-xs sm:text-[12.5px] font-light tracking-wide text-white/80">
            {lang === 'ar' ? 'مشغّل بواسطة' : 'Powered by'}
          </span>
          <img
            src="/brand/captainbe-logo-reverse.svg"
            alt="CaptainBE"
            className="h-[15px] sm:h-[17px] w-auto opacity-95"
          />
        </div>
      </footer>
    </div>
  );
};
