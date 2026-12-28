import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight } from 'lucide-react';
import { SITE_META } from '../data/cinemaData';
import { isReducedMotion, MOTION_EASE } from '../lib/motion';
import { SparseComputeCanvas, type ComputeMode } from './SparseComputeCanvas';

gsap.registerPlugin(ScrollTrigger);

interface CinemaHeroProps {
  onNavigate: (href: string) => void;
  onOpenMenu: (trigger: HTMLElement | null) => void;
}

interface ModeOption {
  id: ComputeMode;
  index: string;
  label: string;
  caption: string;
}

const MODE_OPTIONS: ModeOption[] = [
  {
    id: 'cognition',
    index: '01',
    label: 'Cognition',
    caption: 'Non-neural structure',
  },
  {
    id: 'infra',
    index: '02',
    label: 'Infra',
    caption: 'Deterministic boundaries',
  },
  {
    id: 'efficiency',
    index: '03',
    label: 'Efficiency',
    caption: 'Minimal traversal',
  },
];

export function CinemaHero({ onNavigate, onOpenMenu }: CinemaHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const identityRef = useRef<HTMLDivElement>(null);
  const headlineLineRef = useRef<HTMLSpanElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const wakeCanvasRef = useRef<(() => void) | null>(null);

  const [activeMode, setActiveMode] = useState<ComputeMode>('cognition');

  useEffect(() => {
    const section = sectionRef.current;
    const sheet = sheetRef.current;
    const scrim = scrimRef.current;
    const identity = identityRef.current;
    const headlineLine = headlineLineRef.current;
    const rail = railRef.current;
    const aboutTrigger = document.getElementById('about') ?? section;

    if (!section || !sheet || !scrim || !identity || !headlineLine || !rail) {
      return;
    }

    if (isReducedMotion()) {
      return;
    }

    const ctx = gsap.context(() => {
      const metaItems = section.querySelectorAll<HTMLElement>('[data-hero-reveal]');

      // Fast, restrained choreographed arrival (content immediately legible, settles completely still)
      const intro = gsap.timeline({
        defaults: { ease: MOTION_EASE.butter },
      });

      intro
        .fromTo(
          headlineLine,
          { yPercent: 108 },
          { yPercent: 0, duration: 0.78, clearProps: 'transform' },
          0.04,
        )
        .fromTo(
          metaItems,
          { y: 12, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.58,
            stagger: 0.045,
            clearProps: 'transform,opacity',
          },
          0.16,
        );

      // Permanently promote the hero sheet to its 3D compositor layer so Chrome
      // never flips between 2D and 3D layers when crossing scrollY === 0.
      gsap.set(sheet, {
        transformPerspective: 2200,
        transformOrigin: '50% 0%',
        rotateX: 0,
        scale: 1,
        yPercent: 0,
        force3D: true,
      });

      // Single unified ScrollTrigger timeline synced 1:1 to Lenis's already smooth wheel physics.
      // sine.inOut has zero derivative at both start (0) and end (1) so entering and returning never snap.
      if (aboutTrigger) {
        const proxy = { p: 0 };

        const scrollTl = gsap.timeline({
          defaults: { ease: 'sine.inOut' },
          scrollTrigger: {
            trigger: aboutTrigger,
            start: 'top bottom',
            end: 'top top',
            scrub: true,
            invalidateOnRefresh: true,
          },
          onUpdate: () => {
            scrollProgressRef.current = proxy.p;
            wakeCanvasRef.current?.();
          },
        });

        scrollTl
          .to(proxy, { p: 1, duration: 1 }, 0)
          .to(
            sheet,
            {
              rotateX: -4.8,
              scale: 0.978,
              yPercent: -1.1,
              duration: 1,
            },
            0,
          )
          .to(scrim, { opacity: 0.08, duration: 1 }, 0)
          .to(identity, { y: -18, opacity: 0.58, duration: 1 }, 0)
          .to(rail, { opacity: 0.45, duration: 1 }, 0);
      }
    }, section);

    return () => {
      scrollProgressRef.current = 0;
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="sticky top-0 z-10 min-h-[100svh] w-full overflow-hidden bg-[#ECEFF6] select-none"
    >
      <div
        ref={sheetRef}
        className="relative flex min-h-[100svh] w-full origin-top flex-col justify-between overflow-hidden bg-white will-change-transform"
      >
        {/* Full-viewport procedural adaptive quadtree computation canvas */}
        <SparseComputeCanvas
          mode={activeMode}
          scrollProgressRef={scrollProgressRef}
          externalWakeRef={wakeCanvasRef}
        />

        {/* Soft mobile-only archival fade behind the upper copy band so every mode stays razor legible */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[54%] bg-gradient-to-b from-white via-white/90 to-transparent md:hidden"
        />

        {/* Quiet top editorial chrome */}
        <header className="relative z-20 flex w-full items-center justify-between px-5 pt-5 md:px-10 md:pt-7">
          <a
            data-hero-reveal
            href="#top"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('#top');
            }}
            className="whitespace-nowrap py-2 text-[13px] font-semibold text-[#0A0D18] transition-colors duration-300 hover:text-[#155BFF] cursor-pointer"
          >
            {SITE_META.wordmark}
          </a>

          <nav aria-label="Primary navigation" className="flex items-center gap-5 md:gap-8">
            <button
              data-hero-reveal
              type="button"
              onClick={() => onNavigate('#about')}
              className="cinema-link cursor-pointer whitespace-nowrap py-2 text-[13px] font-medium text-[#0A0D18] hover:text-[#155BFF]"
            >
              About
            </button>
            <button
              data-hero-reveal
              type="button"
              onClick={() => onNavigate('#hermann')}
              className="cinema-link cursor-pointer whitespace-nowrap py-2 text-[13px] font-medium text-[#0A0D18] hover:text-[#155BFF]"
            >
              Work
            </button>
            <button
              data-hero-reveal
              type="button"
              onClick={() => onNavigate('#contact')}
              className="cinema-link cursor-pointer whitespace-nowrap py-2 text-[13px] font-medium text-[#0A0D18] hover:text-[#155BFF]"
            >
              Contact
            </button>
            <button
              data-hero-reveal
              type="button"
              onClick={(event) => onOpenMenu(event.currentTarget)}
              className="cinema-link hidden cursor-pointer whitespace-nowrap py-2 text-[13px] font-medium text-[#4F5670] hover:text-[#155BFF] sm:inline-block"
            >
              Chapters
            </button>
          </nav>
        </header>

        {/* Identity anchored inside the calm open aperture of the live computation field */}
        <div
          ref={identityRef}
          className="relative z-20 mt-8 mb-auto w-full max-w-[960px] px-5 pt-4 pb-6 md:my-auto md:px-10 md:py-10 lg:pb-16 will-change-transform pointer-events-none"
        >
          <h1 className="cinema-display overflow-hidden pb-[0.06em]">
            <span
              ref={headlineLineRef}
              className="inline-block whitespace-nowrap text-[clamp(1.78rem,8.6vw,6.8rem)] leading-[0.92] sm:text-[clamp(2.8rem,7.8vw,6.8rem)] will-change-transform"
            >
              <span className="text-[#0A0D18]">{SITE_META.heroDisplayLineOne}</span>{' '}
              <span className="text-[#155BFF]">{SITE_META.heroDisplayLineTwo}</span>
            </span>
          </h1>

          <p
            data-hero-reveal
            className="mt-4 max-w-[430px] text-[15.5px] leading-[1.6] text-[#2A3046] md:mt-6 md:text-[17px]"
          >
            {SITE_META.heroCaption}
          </p>

          <div data-hero-reveal className="mt-6 md:mt-8 pointer-events-auto">
            <button
              type="button"
              onClick={() => onNavigate('#hermann')}
              className="group inline-flex min-h-[44px] cursor-pointer items-center gap-3 rounded-none border-b border-[#0A0D18] bg-transparent px-0 py-2 pr-2 text-[14px] font-medium text-[#0A0D18] transition-colors duration-300 hover:border-[#155BFF] hover:text-[#155BFF] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#155BFF]"
            >
              <span>Selected work</span>
              <ArrowDownRight
                className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                strokeWidth={1.75}
              />
            </button>
          </div>
        </div>

        {/* Bottom architectural control rail: switches the live mathematical rule of the canvas */}
        <div
          ref={railRef}
          className="relative z-20 flex w-full flex-col justify-between border-t border-[#0A0D18]/12 bg-white md:flex-row md:items-stretch will-change-[opacity]"
        >
          <div
            role="group"
            aria-label="Computational field mode"
            className="grid w-full grid-cols-3 md:flex md:w-auto"
          >
            {MODE_OPTIONS.map((option) => {
              const isActive = activeMode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveMode(option.id)}
                  className="group relative flex min-h-[60px] cursor-pointer flex-col items-start justify-center border-r border-[#0A0D18]/10 px-4 py-3 text-left transition-colors duration-300 last:border-r-0 hover:bg-[#155BFF]/[0.03] focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#155BFF] md:min-w-[196px] md:px-6 md:py-4 md:last:border-r"
                >
                  {/* Animated electric-blue hairline rail indicating active mathematical system */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-px left-0 right-0 h-[2px] origin-left bg-[#155BFF] transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />

                  <span className="flex items-baseline gap-2">
                    <span
                      className={`text-[11px] font-medium tabular-nums transition-colors duration-300 ${
                        isActive ? 'text-[#155BFF]' : 'text-[#4F5670]/70'
                      }`}
                    >
                      {option.index}
                    </span>
                    <span
                      className={`text-[13px] font-semibold transition-colors duration-300 md:text-[13.5px] ${
                        isActive
                          ? 'text-[#155BFF]'
                          : 'text-[#0A0D18] group-hover:text-[#155BFF]'
                      }`}
                    >
                      {option.label}
                    </span>
                  </span>

                  <span className="mt-0.5 hidden text-[12px] leading-[1.3] text-[#4F5670] sm:inline">
                    {option.caption}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="hidden items-center justify-end px-6 py-4 text-[12.5px] text-[#4F5670] md:flex md:px-10">
            Move or click field
          </div>
        </div>

        {/* Subtle receding shadow wash deeper toward the bottom as it pulls inward */}
        <div
          ref={scrimRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 bg-gradient-to-b from-[#0A0D18]/15 via-[#0A0D18]/45 to-[#0A0D18] opacity-0 will-change-[opacity]"
        />
      </div>
    </section>
  );
}
