import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export const MOTION_EASE = {
  editorial: 'power3.out',
  settle: 'power3.out',
  smooth: 'power2.inOut',
  butter: 'expo.out',
  exit: 'power3.inOut',
} as const;

export const MOTION_DURATION = {
  hover: 0.25,
  navIn: 0.72,
  navOut: 0.45,
  reveal: 0.78,
  heroLine: 0.85,
  section: 0.72,
} as const;

// Tight, crisp scrub so scroll-linked parallax & frost feel welded to the wheel
export const SMOOTH_SCRUB = 0.35;

export interface ScrollState {
  scrollY: number;
  progress: number;
  velocity: number;
}

export function isReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface LenisController {
  lenis: Lenis | null;
  scrollToTarget: (
    target: string | number,
    options?: { offset?: number; duration?: number },
  ) => void;
  stop: () => void;
  start: () => void;
  destroy: () => void;
}

/**
 * Coordinated Lenis + GSAP ticker + ScrollTrigger integration.
 * Tuned to feel crisp and responsive rather than overly soft or floaty.
 */
export function initSmoothScroll(
  onScroll?: (state: ScrollState) => void,
): LenisController {
  const computeProgress = (y: number) => {
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    return Math.min(1, Math.max(0, y / maxScroll));
  };

  if (isReducedMotion()) {
    const handleNativeScroll = () => {
      const y = window.scrollY;
      onScroll?.({
        scrollY: y,
        progress: computeProgress(y),
        velocity: 0,
      });
    };
    window.addEventListener('scroll', handleNativeScroll, { passive: true });
    handleNativeScroll();

    return {
      lenis: null,
      scrollToTarget: (target, options) => {
        if (typeof target === 'number') {
          window.scrollTo({ top: Math.max(0, target), behavior: 'auto' });
          return;
        }
        const el = document.querySelector(target) as HTMLElement | null;
        if (!el) return;
        const offset = options?.offset ?? 0;
        const top = Math.max(
          0,
          el.getBoundingClientRect().top + window.scrollY + offset,
        );
        window.scrollTo({ top, behavior: 'auto' });
      },
      stop: () => {},
      start: () => {},
      destroy: () => window.removeEventListener('scroll', handleNativeScroll),
    };
  }

  const lenis = new Lenis({
    duration: 0.78,
    lerp: 0.16,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    wheelMultiplier: 1.05,
    smoothWheel: true,
    syncTouch: false,
    touchMultiplier: 1.0,
  });

  const handleLenisScroll = (instance: Lenis) => {
    onScroll?.({
      scrollY: instance.scroll,
      progress: computeProgress(instance.scroll),
      velocity: instance.velocity,
    });
    ScrollTrigger.update();
  };

  lenis.on('scroll', handleLenisScroll);

  const tick = (time: number) => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  let disposed = false;
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (!disposed) {
        ScrollTrigger.refresh();
      }
    });
  }

  return {
    lenis,
    scrollToTarget: (target, options) => {
      if (typeof target === 'number') {
        lenis.scrollTo(Math.max(0, target), {
          duration: options?.duration ?? 0.85,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        });
        return;
      }
      const el = document.querySelector(target) as HTMLElement | null;
      if (!el) return;
      lenis.scrollTo(el, {
        offset: options?.offset ?? 0,
        duration: options?.duration ?? 0.85,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
    },
    stop: () => lenis.stop(),
    start: () => lenis.start(),
    destroy: () => {
      disposed = true;
      lenis.off('scroll', handleLenisScroll);
      gsap.ticker.remove(tick);
      lenis.destroy();
    },
  };
}
