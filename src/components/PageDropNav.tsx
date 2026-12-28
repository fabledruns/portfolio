import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { X } from 'lucide-react';
import { CHAPTER_SLABS, SITE_META } from '../data/cinemaData';
import { isReducedMotion, MOTION_EASE } from '../lib/motion';

const FORCEFIELD_LOGO_PNG = '/assets/aistudio/ff_logo_4a4f6a76.png';
const SUPERPRIME_LOGO_PNG = '/assets/aistudio/superprime_2c59f3cf.png';

interface PageDropNavProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (href: string) => void;
  returnFocusTo: HTMLElement | null;
  pageStageRef: React.RefObject<HTMLDivElement | null>;
}

export function PageDropNav({
  open,
  onClose,
  onNavigate,
  returnFocusTo,
  pageStageRef,
}: PageDropNavProps) {
  const [rendered, setRendered] = useState(open);
  const overlayRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open) setRendered(true);
  }, [open]);

  useEffect(() => {
    const overlay = overlayRef.current;
    const stage = pageStageRef.current;
    if (!rendered || !overlay || !stage) return;

    timelineRef.current?.kill();

    const slabs = overlay.querySelectorAll<HTMLElement>('[data-slab]');
    const topBar = overlay.querySelector<HTMLElement>('[data-nav-topbar]');

    if (open) {
      wasOpenRef.current = true;
      const anchorY = window.scrollY;
      const isDesktop = window.innerWidth >= 1024;
      const dropY = isDesktop ? window.innerHeight * 0.77 : window.innerHeight * 1.04;
      const targetScale = isDesktop ? 0.44 : 0.92;

      if (isReducedMotion()) {
        gsap.set(overlay, { opacity: 1 });
        gsap.set(slabs, { yPercent: 0, opacity: 1 });
        if (topBar) gsap.set(topBar, { opacity: 1, y: 0 });
        gsap.set(stage, {
          transformOrigin: `50% ${anchorY}px`,
          y: dropY,
          scale: targetScale,
          boxShadow: '0 -24px 64px -24px rgba(15,18,32,0.28)',
        });
        closeBtnRef.current?.focus({ preventScroll: true });
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          closeBtnRef.current?.focus({ preventScroll: true });
        },
      });
      timelineRef.current = tl;

      tl.fromTo(
        overlay,
        { opacity: 0 },
        { opacity: 1, duration: 0.35, ease: 'power2.out' },
        0,
      )
        .to(
          stage,
          {
            transformOrigin: `50% ${anchorY}px`,
            y: dropY,
            scale: targetScale,
            boxShadow: '0 -28px 72px -22px rgba(15,18,32,0.32)',
            duration: 0.88,
            ease: MOTION_EASE.butter,
          },
          0,
        )
        .fromTo(
          slabs,
          { yPercent: -112, opacity: 0.9 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.86,
            stagger: { each: 0.065, from: 'start' },
            ease: MOTION_EASE.butter,
            clearProps: 'transform',
          },
          0.08,
        )
        .fromTo(
          topBar,
          { y: -14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.48, ease: MOTION_EASE.settle },
          0.1,
        );
      return;
    }

    // Silky butter lift-back exit restoring the real page seamlessly
    if (wasOpenRef.current) {
      wasOpenRef.current = false;

      if (isReducedMotion()) {
        gsap.set(stage, { clearProps: 'transform,transformOrigin,boxShadow' });
        setRendered(false);
        returnFocusTo?.focus({ preventScroll: true });
        return;
      }

      const exitTl = gsap.timeline({
        onComplete: () => {
          gsap.set(stage, { clearProps: 'transform,transformOrigin,boxShadow' });
          setRendered(false);
          returnFocusTo?.focus({ preventScroll: true });
        },
      });
      timelineRef.current = exitTl;

      exitTl
        .to(
          slabs,
          {
            yPercent: -110,
            opacity: 0.3,
            duration: 0.46,
            stagger: { each: 0.04, from: 'end' },
            ease: MOTION_EASE.exit,
          },
          0,
        )
        .to(
          stage,
          {
            y: 0,
            scale: 1,
            boxShadow: '0 0 0 0 rgba(15,18,32,0)',
            duration: 0.62,
            ease: MOTION_EASE.butter,
          },
          0.08,
        )
        .to(
          overlay,
          { opacity: 0, duration: 0.4, ease: 'power2.inOut' },
          0.22,
        );
    }

    return () => {
      timelineRef.current?.kill();
    };
  }, [open, rendered, returnFocusTo, pageStageRef]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !overlayRef.current) return;
      const focusables = overlayRef.current.querySelectorAll<HTMLElement>(
        'button, a[href], [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!rendered) return null;

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="Chapter navigation"
      data-lenis-prevent
      className="pointer-events-none fixed inset-0 z-30 flex flex-col bg-[#ECEAF8] text-[#0F1220] lg:bg-transparent"
    >
      {/* Top quiet utility bar */}
      <div
        data-nav-topbar
        className="pointer-events-auto flex shrink-0 items-center justify-between px-5 pb-3 pt-4 md:px-10 md:pt-6"
      >
        <span className="whitespace-nowrap text-[13px] font-semibold text-[#0F1220]">
          {SITE_META.wordmark}
        </span>

        <div className="flex items-center gap-4 sm:gap-6">
          <button
            type="button"
            onClick={() => onNavigate('#about')}
            className="cinema-link cursor-pointer whitespace-nowrap text-[13.5px] font-medium text-[#0F1220]/85 hover:text-[#155BFF]"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onNavigate('#contact')}
            className="cinema-link cursor-pointer whitespace-nowrap text-[13.5px] font-medium text-[#0F1220]/85 hover:text-[#155BFF]"
          >
            Contact
          </button>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-none bg-[#0F1220] text-white transition-colors duration-300 hover:bg-[#155BFF]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* Horizontal readable chapter cards on mobile/tablet; 4 staggered vertical slabs on desktop */}
      <div className="pointer-events-auto relative mx-auto flex min-h-0 w-full max-w-[1440px] flex-1 flex-col overflow-y-auto overscroll-contain px-5 pb-6 pt-2 md:px-10 lg:overflow-visible lg:pb-[24vh] lg:pt-0">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:min-h-0 lg:flex-1 lg:grid-cols-4 lg:items-start lg:gap-5">
          {CHAPTER_SLABS.map((slab) => (
            <button
              key={slab.id}
              data-slab
              type="button"
              onClick={() => onNavigate(slab.href)}
              style={{ backgroundColor: slab.slabBg, color: slab.textColor }}
              className={`group relative flex min-h-[126px] cursor-pointer flex-row items-stretch justify-between overflow-hidden rounded-none text-left transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 sm:min-h-[172px] sm:flex-col lg:h-[min(60vh,520px)] lg:hover:-translate-y-2 ${slab.staggerClass}`}
            >
              {/* Mobile/tablet horizontal typography (readable, zero clipping) */}
              <div className="flex min-w-0 flex-1 flex-col justify-between p-5 lg:hidden">
                <span className="cinema-display block text-[clamp(1.05rem,4.6vw,1.35rem)] leading-[1.05] text-white">
                  {slab.displayTitle}
                </span>
                <p className="mt-3 max-w-[220px] text-[13px] leading-[1.42] text-white/82">
                  {slab.caption}
                </p>
              </div>

              {/* Desktop vertical slab typography */}
              <div className="relative hidden min-h-0 flex-1 justify-between p-6 lg:flex">
                <div className="flex flex-col justify-between pr-6">
                  <span className="text-[11px] font-semibold text-white/65">
                    JM
                  </span>
                  <p className="mt-4 max-w-[180px] text-[13.5px] leading-[1.45] text-white/88">
                    {slab.caption}
                  </p>
                </div>

                <span className="cinema-vertical-title self-end text-[clamp(1.3rem,2vw,1.95rem)] text-white transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1.5">
                  {slab.displayTitle}
                </span>
              </div>

              {/* Real brand assets or real silk ribbon strip — zero fake SVG art */}
              {slab.id === 'forcefield' && (
                <div className="relative flex w-[104px] shrink-0 items-center justify-center overflow-hidden border-l border-white/10 bg-[#280114] px-2 sm:h-[78px] sm:w-full sm:border-l-0 sm:border-t lg:h-[30%] lg:px-0">
                  <picture className="flex h-full w-full items-center justify-center">
                    <source
                      type="image/webp"
                      srcSet="/assets/media/ff-logo-280.webp 280w, /assets/media/ff-logo-760.webp 760w"
                      sizes="(min-width: 1024px) 320px, 140px"
                    />
                    <img
                      src={FORCEFIELD_LOGO_PNG}
                      width={280}
                      height={140}
                      alt="Forcefield logo"
                      decoding="async"
                      className="h-auto w-full object-contain transition-transform duration-700 group-hover:scale-105 lg:h-full lg:object-cover"
                    />
                  </picture>
                </div>
              )}

              {slab.id === 'superprime' && (
                <div className="relative flex w-[104px] shrink-0 items-center justify-center overflow-hidden border-l border-white/10 bg-[#09090D] p-3 sm:h-[78px] sm:w-full sm:border-l-0 sm:border-t sm:p-2 lg:h-[30%]">
                  <picture className="flex h-full w-full items-center justify-center">
                    <source
                      type="image/webp"
                      srcSet="/assets/media/superprime-200.webp 200w, /assets/media/superprime-520.webp 520w"
                      sizes="(min-width: 1024px) 180px, 100px"
                    />
                    <img
                      src={SUPERPRIME_LOGO_PNG}
                      width={200}
                      height={200}
                      alt="superprime logo"
                      decoding="async"
                      className="h-full max-h-[72px] w-auto object-contain transition-transform duration-700 group-hover:scale-105 lg:max-h-none lg:py-2"
                    />
                  </picture>
                </div>
              )}

              {slab.id === 'efficiency' && (
                <div className="relative w-[104px] shrink-0 overflow-hidden sm:h-[68px] sm:w-full lg:h-[28%]">
                  <picture className="block h-full w-full">
                    <source
                      type="image/avif"
                      srcSet="/assets/media/silk-ribbon-768.avif"
                    />
                    <source
                      type="image/webp"
                      srcSet="/assets/media/silk-ribbon-768.webp"
                    />
                    <img
                      src="/assets/media/silk-ribbon-1376.jpg"
                      width={768}
                      height={429}
                      alt=""
                      decoding="async"
                      className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    />
                  </picture>
                </div>
              )}

              {slab.id === 'hermann' && (
                <div className="w-[4px] shrink-0 bg-[#155BFF] sm:h-[3px] sm:w-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Clickable region over the real dropped page at the bottom center (desktop) */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Return to page"
        className="pointer-events-auto absolute bottom-0 left-1/2 hidden h-[23vh] w-[44vw] -translate-x-1/2 cursor-pointer bg-transparent lg:block"
      />
    </div>
  );
}
