import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ABOUT_STATEMENT,
  EFFICIENCY_CONTENT,
  FORCEFIELD_CONTENT,
  HERMANN_CONTENT,
  SUPERPRIME_CONTENT,
} from '../data/cinemaData';
import { isReducedMotion, MOTION_EASE, SMOOTH_SCRUB } from '../lib/motion';
import { ChevronButton } from './ChevronButton';

const FORCEFIELD_LOGO_PNG = '/assets/aistudio/ff_logo_4a4f6a76.png';
const SUPERPRIME_LOGO_PNG = '/assets/aistudio/superprime_2c59f3cf.png';

interface PointerTiltState {
  rect: DOMRect | null;
  xTo: gsap.QuickToFunc;
  yTo: gsap.QuickToFunc;
  rTo: gsap.QuickToFunc;
}

gsap.registerPlugin(ScrollTrigger);

export function CinemaSpreads() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerTiltMapRef = useRef<WeakMap<HTMLElement, PointerTiltState>>(
    new WeakMap(),
  );
  const [activeCapId, setActiveCapId] = useState<string>(
    FORCEFIELD_CONTENT.capabilities[0].id,
  );

  const activeCapability =
    FORCEFIELD_CONTENT.capabilities.find((cap) => cap.id === activeCapId) ??
    FORCEFIELD_CONTENT.capabilities[0];

  useEffect(() => {
    const container = containerRef.current;
    if (!container || isReducedMotion()) return;

    const ctx = gsap.context(() => {
      // Scroll-lit word-by-word illumination across the About manifesto statement
      const manifestoBlock = container.querySelector('[data-manifesto]');
      const manifestoWords = gsap.utils.toArray<HTMLElement>('[data-manifesto-word]');
      if (manifestoBlock && manifestoWords.length > 0) {
        gsap.fromTo(
          manifestoWords,
          { opacity: 0.16 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.055,
            scrollTrigger: {
              trigger: manifestoBlock,
              start: 'top 82%',
              end: 'bottom 42%',
              scrub: SMOOTH_SCRUB,
            },
          },
        );
      }

      // Smooth upward editorial copy reveals
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 36,
          opacity: 0,
          duration: 1.15,
          ease: MOTION_EASE.butter,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });

      // Vooban-style vertical curtain-mask reveals on monumental display headings
      gsap.utils.toArray<HTMLElement>('[data-vooban-title]').forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(0% 0% 100% 0%)', yPercent: 18 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            yPercent: 0,
            duration: 1.05,
            ease: MOTION_EASE.butter,
            clearProps: 'clipPath,transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          },
        );
      });

      // Vooban-style receding push-back depth on departing project spreads
      gsap.utils.toArray<HTMLElement>('[data-vooban-spread]').forEach((spread) => {
        const inner = spread.querySelector<HTMLElement>('[data-vooban-inner]');
        if (!inner) return;
        gsap.fromTo(
          inner,
          { scale: 1, yPercent: 0, opacity: 1 },
          {
            scale: 0.945,
            yPercent: -3,
            opacity: 0.72,
            ease: 'none',
            scrollTrigger: {
              trigger: spread,
              start: 'bottom 85%',
              end: 'bottom top',
              scrub: SMOOTH_SCRUB,
            },
          },
        );
      });

      // Full-bleed clip-path section morphs on Forcefield and superprime
      gsap.utils.toArray<HTMLElement>('[data-section-morph]').forEach((section) => {
        gsap.fromTo(
          section,
          { clipPath: 'inset(0% 5.5% 0% 5.5%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 92%',
              end: 'top 20%',
              scrub: SMOOTH_SCRUB,
            },
          },
        );
      });

      // Subtle parallax on real brand marks
      gsap.utils.toArray<HTMLElement>('[data-mark-parallax]').forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -10, scale: 0.94 },
          {
            yPercent: 10,
            scale: 1.04,
            ease: 'none',
            scrollTrigger: {
              trigger: el.closest('section'),
              start: 'top bottom',
              end: 'bottom top',
              scrub: SMOOTH_SCRUB,
            },
          },
        );
      });

      // Real silk ribbon parallax on Efficiency finale
      const effRibbon = container.querySelector('[data-eff-ribbon]');
      if (effRibbon) {
        gsap.fromTo(
          effRibbon,
          { yPercent: -9, scale: 1.1 },
          {
            yPercent: 9,
            scale: 1.1,
            ease: 'none',
            scrollTrigger: {
              trigger: effRibbon.closest('section'),
              start: 'top bottom',
              end: 'bottom top',
              scrub: SMOOTH_SCRUB,
            },
          },
        );
      }

      // Opposing kinetic display lines across Efficiency
      const effSection = container.querySelector('[data-efficiency-stage]');
      const lineOne = container.querySelector('[data-eff-line-one]');
      const lineTwo = container.querySelector('[data-eff-line-two]');
      if (effSection && lineOne && lineTwo) {
        gsap.fromTo(
          lineOne,
          { xPercent: -6 },
          {
            xPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: effSection,
              start: 'top bottom',
              end: 'bottom top',
              scrub: SMOOTH_SCRUB,
            },
          },
        );
        gsap.fromTo(
          lineTwo,
          { xPercent: 6 },
          {
            xPercent: -5,
            ease: 'none',
            scrollTrigger: {
              trigger: effSection,
              start: 'top bottom',
              end: 'bottom top',
              scrub: SMOOTH_SCRUB,
            },
          },
        );
      }

      // Monumental display title horizontal drift
      gsap.utils.toArray<HTMLElement>('[data-title-drift]').forEach((title) => {
        const direction = title.dataset.titleDrift === 'right' ? 5 : -5;
        gsap.fromTo(
          title,
          { xPercent: -direction },
          {
            xPercent: direction,
            ease: 'none',
            scrollTrigger: {
              trigger: title,
              start: 'top bottom',
              end: 'bottom top',
              scrub: SMOOTH_SCRUB,
            },
          },
        );
      });
    }, container);

    return () => ctx.revert();
  }, []);

  const getPointerTilt = (section: HTMLElement): PointerTiltState | null => {
    const existing = pointerTiltMapRef.current.get(section);
    if (existing) return existing;
    const mark = section.querySelector<HTMLElement>('[data-mark-float]');
    if (!mark) return null;
    const state: PointerTiltState = {
      rect: section.getBoundingClientRect(),
      xTo: gsap.quickTo(mark, 'x', { duration: 0.65, ease: MOTION_EASE.butter }),
      yTo: gsap.quickTo(mark, 'y', { duration: 0.65, ease: MOTION_EASE.butter }),
      rTo: gsap.quickTo(mark, 'rotation', {
        duration: 0.65,
        ease: MOTION_EASE.butter,
      }),
    };
    pointerTiltMapRef.current.set(section, state);
    return state;
  };

  const handleLogoPointerEnter = (event: React.PointerEvent<HTMLElement>) => {
    if (isReducedMotion()) return;
    const state = getPointerTilt(event.currentTarget);
    if (state) state.rect = event.currentTarget.getBoundingClientRect();
  };

  const handleLogoPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (isReducedMotion()) return;
    const state = getPointerTilt(event.currentTarget);
    if (!state) return;
    const rect = state.rect ?? event.currentTarget.getBoundingClientRect();
    state.rect = rect;
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    state.xTo(nx * 24);
    state.yTo(ny * 18);
    state.rTo(nx * 2.2);
  };

  const handleLogoPointerLeave = (event: React.PointerEvent<HTMLElement>) => {
    const state = pointerTiltMapRef.current.get(event.currentTarget);
    if (!state) return;
    state.rect = null;
    state.xTo(0);
    state.yTo(0);
    state.rTo(0);
  };

  return (
    <div ref={containerRef} className="relative z-20 w-full bg-white text-[#0F1220]">
      {/* About — rises cleanly up over the sticky pushed-back Hero with scroll-lit manifesto */}
      <section
        id="about"
        className="relative z-20 w-full bg-white px-5 py-32 shadow-[0_-36px_96px_-22px_rgba(15,18,32,0.22)] md:px-10 md:py-48 lg:py-56"
      >
        <div className="mx-auto max-w-[1440px]">
          <h2 className="sr-only">About Jehoshua M.</h2>
          <p
            data-manifesto
            className="max-w-[1220px] text-balance text-[clamp(1.85rem,4.25vw,3.9rem)] font-normal leading-[1.12] text-[#0F1220]"
          >
            {ABOUT_STATEMENT.lead.split(' ').map((word, idx, arr) => (
              <span key={`${word}-${idx}`} data-manifesto-word className="inline">
                {word}
                {idx < arr.length - 1 ? ' ' : ''}
              </span>
            ))}
          </p>

          <p
            data-reveal
            className="mt-14 max-w-[500px] text-[16px] leading-[1.65] text-[#4F5670] md:ml-auto md:mt-20 md:text-[18px]"
          >
            {ABOUT_STATEMENT.note}
          </p>
        </div>
      </section>

      {/* Hermann — Vooban-choreographed editorial spread */}
      <section
        id="hermann"
        data-vooban-spread
        className="relative z-[22] w-full overflow-x-clip border-t border-[#DFE2F0] bg-white py-24 md:py-36"
      >
        <div
          data-vooban-inner
          className="mx-auto max-w-[1440px] origin-top px-5 will-change-transform md:px-10"
        >
          <div data-vooban-title>
            <h2
              data-title-drift="left"
              className="cinema-display text-[clamp(2.65rem,11.8vw,11rem)] text-[#0F1220] will-change-transform"
            >
              {HERMANN_CONTENT.displayTitle}
            </h2>
          </div>

          <div
            data-reveal
            className="mt-12 flex flex-col justify-between gap-10 border-t border-[#DFE2F0] pt-10 lg:mt-16 lg:flex-row lg:items-end"
          >
            <div className="max-w-[680px]">
              <p className="text-[19px] leading-[1.54] text-[#0F1220] md:text-[24px]">
                {HERMANN_CONTENT.summary}
              </p>
              <p className="mt-5 text-[14.5px] leading-[1.55] text-[#4F5670]">
                {HERMANN_CONTENT.disclaimer}
              </p>
            </div>

            <div className="shrink-0">
              <ChevronButton
                label={HERMANN_CONTENT.ctaLabel}
                href={HERMANN_CONTENT.url}
                external
              />
            </div>
          </div>
        </div>
      </section>

      {/* Forcefield — full-bleed clip-path morph matching exact PNG background #280114 */}
      <section
        id="forcefield"
        data-section-morph
        data-vooban-spread
        onPointerEnter={handleLogoPointerEnter}
        onPointerMove={handleLogoPointerMove}
        onPointerLeave={handleLogoPointerLeave}
        className="relative z-[23] w-full overflow-x-clip bg-[#280114] text-white will-change-[clip-path]"
      >
        <div
          data-vooban-inner
          className="relative mx-auto flex min-h-[82svh] max-w-[1440px] origin-top flex-col justify-between px-5 py-24 will-change-transform md:px-10 md:py-32"
        >

          <div className="flex flex-col justify-between gap-12 lg:flex-row lg:items-center">
            <div data-reveal className="min-w-0 flex-1 max-w-[780px]">
              <h2
                data-vooban-title
                className="cinema-display text-[clamp(2.05rem,6.1vw,5.75rem)] text-white"
              >
                {FORCEFIELD_CONTENT.displayTitle}
              </h2>
              <p className="mt-7 max-w-[620px] text-[18px] leading-[1.58] text-white/90 md:text-[21px]">
                {FORCEFIELD_CONTENT.summary}
              </p>
            </div>

            <div
              data-mark-parallax
              className="w-[clamp(220px,28vw,380px)] shrink-0 will-change-transform lg:mr-2"
            >
              <div data-mark-float className="will-change-transform">
                <picture>
                  <source
                    type="image/webp"
                    srcSet="/assets/media/ff-logo-760.webp"
                  />
                  <img
                    src={FORCEFIELD_LOGO_PNG}
                    width={760}
                    height={380}
                    alt="Forcefield — local-first AI agent harness written in Go"
                    className="h-auto w-full object-contain"
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
              </div>
            </div>
          </div>

          <div data-reveal className="mt-16 pt-8 md:mt-24">
            <div
              role="tablist"
              aria-label="Forcefield runtime capabilities"
              className="flex flex-wrap gap-x-8 gap-y-4 border-b border-white/20 pb-4"
            >
              {FORCEFIELD_CONTENT.capabilities.map((cap) => {
                const isSelected = cap.id === activeCapId;
                return (
                  <button
                    key={cap.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCapId(cap.id)}
                    onMouseEnter={() => setActiveCapId(cap.id)}
                    className={`relative cursor-pointer rounded-none pb-2 text-[14.5px] font-medium transition-colors duration-300 md:text-[15.5px] ${
                      isSelected
                        ? 'text-white'
                        : 'text-white/58 hover:text-white/90'
                    }`}
                  >
                    {cap.label}
                    <span
                      className={`absolute -bottom-[17px] left-0 right-0 h-[2px] bg-[#FF0A3C] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isSelected ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
              <p
                key={activeCapability.id}
                className="max-w-[620px] text-[16px] leading-[1.62] text-white/88 md:text-[17.5px]"
              >
                {activeCapability.detail}
              </p>

              <div className="shrink-0">
                <ChevronButton
                  label={FORCEFIELD_CONTENT.ctaLabel}
                  href={FORCEFIELD_CONTENT.url}
                  variant="light"
                  external
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* superprime — full-bleed clip-path morph matching exact PNG background #09090D */}
      <section
        id="superprime"
        data-section-morph
        data-vooban-spread
        onPointerEnter={handleLogoPointerEnter}
        onPointerMove={handleLogoPointerMove}
        onPointerLeave={handleLogoPointerLeave}
        className="relative z-[24] w-full overflow-x-clip border-t border-white/10 bg-[#09090D] text-white will-change-[clip-path]"
      >
        <div
          data-vooban-inner
          className="mx-auto flex min-h-[68svh] max-w-[1440px] origin-top flex-col justify-between px-5 py-24 will-change-transform md:px-10 md:py-32"
        >
          <div className="flex flex-col-reverse items-start justify-between gap-12 lg:flex-row lg:items-center">
            <div
              data-mark-parallax
              className="w-[clamp(160px,20vw,260px)] shrink-0 will-change-transform lg:ml-2"
            >
              <div data-mark-float className="will-change-transform">
                <picture>
                  <source
                    type="image/webp"
                    srcSet="/assets/media/superprime-520.webp"
                  />
                  <img
                    src={SUPERPRIME_LOGO_PNG}
                    width={520}
                    height={520}
                    alt="superprime — independent engineering venture founded by Jehoshua M."
                    className="h-auto w-full object-contain"
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
              </div>
            </div>

            <div data-reveal className="min-w-0 flex-1 max-w-[820px] lg:text-right">
              <h2
                data-vooban-title
                className="cinema-display text-[clamp(1.95rem,5.9vw,5.5rem)] text-white"
              >
                {SUPERPRIME_CONTENT.displayTitle}
              </h2>
              <p className="mt-7 max-w-[600px] text-[18px] leading-[1.58] text-white/88 md:text-[21px] lg:ml-auto">
                {SUPERPRIME_CONTENT.summary}
              </p>
            </div>
          </div>

          <div
            data-reveal
            className="mt-16 flex flex-col items-start justify-between gap-8 border-t border-white/15 pt-8 lg:flex-row lg:items-center"
          >
            <span className="text-[14.5px] text-white/60">
              github.com/superprimehq
            </span>

            <ChevronButton
              label={SUPERPRIME_CONTENT.ctaLabel}
              href={SUPERPRIME_CONTENT.url}
              variant="light"
              external
            />
          </div>
        </div>
      </section>

      {/* Efficiency Is All You Need — opposing kinetic headlines framing silk ribbon with frosted blur for readability */}
      <section
        id="efficiency"
        data-efficiency-stage
        className="relative z-[25] w-full overflow-hidden bg-[#F7F6FF] py-24 md:py-36"
      >
        <picture className="pointer-events-none absolute inset-0 block h-full w-full">
          <source
            type="image/avif"
            srcSet="/assets/media/silk-ribbon-768.avif 768w, /assets/media/silk-ribbon-1376.avif 1376w"
            sizes="100vw"
          />
          <source
            type="image/webp"
            srcSet="/assets/media/silk-ribbon-768.webp 768w, /assets/media/silk-ribbon-1376.webp 1376w"
            sizes="100vw"
          />
          <img
            data-eff-ribbon
            src="/assets/media/silk-ribbon-1376.jpg"
            width={1376}
            height={768}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-[0.72] saturate-[0.9] will-change-transform"
          />
        </picture>

        {/* Gradient-masked frosted-glass blurs dissolving the silk ribbon smoothly behind top & bottom edges */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-40 bg-white/60 backdrop-blur-[20px] backdrop-saturate-[1.1] [mask-image:linear-gradient(to_bottom,black_0%,black_42%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_0%,black_42%,transparent_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[440px] bg-white/58 backdrop-blur-[26px] backdrop-saturate-[1.1] [mask-image:linear-gradient(to_top,black_0%,black_56%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_top,black_0%,black_56%,transparent_100%)]"
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 md:px-10">

          <div
            data-eff-line-one
            className="pointer-events-none select-none will-change-transform"
          >
            <h2 className="cinema-display text-[clamp(2.2rem,8.2vw,7.6rem)] text-[#0F1220]">
              {EFFICIENCY_CONTENT.displayLineOne}
              <span className="sr-only"> is all you need</span>
            </h2>
          </div>

          <div className="h-[clamp(110px,16vw,210px)] w-full" aria-hidden="true" />

          <div
            data-eff-line-two
            className="pointer-events-none select-none text-right will-change-transform"
          >
            <p className="cinema-display bg-gradient-to-r from-[#0F1220] via-[#1233B8] to-[#3B26C9] bg-clip-text text-[clamp(1.45rem,5.2vw,4.8rem)] text-transparent">
              {EFFICIENCY_CONTENT.displayLineTwo}
            </p>
          </div>

          <div
            data-reveal
            className="mt-10 flex flex-col justify-between gap-6 border border-[#0F1220]/12 bg-white/70 px-6 py-7 backdrop-blur-[22px] backdrop-saturate-[1.15] md:mt-14 md:flex-row md:items-end md:px-9 md:py-8"
          >
            <p className="max-w-[660px] text-[18px] leading-[1.58] text-[#0F1220] md:text-[20.5px]">
              {EFFICIENCY_CONTENT.summary}
            </p>
            <p className="shrink-0 text-[14.5px] font-medium text-[#2A3046]">
              {EFFICIENCY_CONTENT.note}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
