import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Menu } from 'lucide-react';
import { CinemaClosing } from './components/CinemaClosing';
import { CinemaHero } from './components/CinemaHero';
import { CinemaSpreads } from './components/CinemaSpreads';
import { initSmoothScroll, type LenisController } from './lib/motion';

const loadPageDropNav = () =>
  import('./components/PageDropNav').then((mod) => ({
    default: mod.PageDropNav,
  }));

const PageDropNav = lazy(loadPageDropNav);

export default function App() {
  const controllerRef = useRef<LenisController | null>(null);
  const pageStageRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const scrolledPastHeroRef = useRef(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hasOpenedMenu, setHasOpenedMenu] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const [menuTrigger, setMenuTrigger] = useState<HTMLElement | null>(null);

  useEffect(() => {
    let maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    let heroThreshold = window.innerHeight * 0.65;

    const measure = () => {
      maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      heroThreshold = window.innerHeight * 0.65;
    };

    const resizeObserver =
      'ResizeObserver' in window ? new ResizeObserver(measure) : null;
    resizeObserver?.observe(document.documentElement);
    window.addEventListener('resize', measure, { passive: true });

    const controller = initSmoothScroll(({ scrollY }) => {
      const nextPastHero = scrollY > heroThreshold;
      if (nextPastHero !== scrolledPastHeroRef.current) {
        scrolledPastHeroRef.current = nextPastHero;
        setScrolledPastHero(nextPastHero);
      }
      if (progressBarRef.current) {
        const progress =
          maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }
    });
    controllerRef.current = controller;

    const footerEl = document.querySelector('#contact');
    const observer =
      footerEl && 'IntersectionObserver' in window
        ? new IntersectionObserver(
            ([entry]) => setFooterVisible(entry.isIntersecting),
            { threshold: 0.12 },
          )
        : null;
    if (footerEl && observer) observer.observe(footerEl);

    // Prefetch navigation overlay chunk once main thread is idle
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const idleId = win.requestIdleCallback
      ? win.requestIdleCallback(() => void loadPageDropNav(), { timeout: 2500 })
      : window.setTimeout(() => void loadPageDropNav(), 1500);

    return () => {
      if (win.cancelIdleCallback) {
        win.cancelIdleCallback(idleId);
      } else {
        window.clearTimeout(idleId);
      }
      resizeObserver?.disconnect();
      window.removeEventListener('resize', measure);
      observer?.disconnect();
      controller.destroy();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (menuOpen) {
      controllerRef.current?.stop();
    } else {
      controllerRef.current?.start();
    }
  }, [menuOpen]);

  const handleOpenMenu = useCallback((trigger: HTMLElement | null) => {
    setHasOpenedMenu(true);
    setMenuTrigger(trigger);
    setMenuOpen(true);
  }, []);

  const handleCloseMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  const handleNavigate = useCallback((href: string) => {
    setMenuOpen(false);

    window.setTimeout(() => {
      if (href === '#top') {
        controllerRef.current?.scrollToTarget(0, { duration: 1.45 });
        return;
      }
      controllerRef.current?.scrollToTarget(href, {
        offset: 0,
        duration: 1.45,
      });
    }, 320);
  }, []);

  const handleBackToTop = useCallback(() => {
    controllerRef.current?.scrollToTarget(0, { duration: 1.5 });
  }, []);

  const showFloatingMenu = scrolledPastHero && !footerVisible && !menuOpen;

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#ECEAF8] text-[#0F1220]">
      {/* Razor-sharp compositor-only scroll progress rail */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] transition-opacity duration-300 ${
          menuOpen ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div
          ref={progressBarRef}
          style={{ transform: 'scaleX(0)' }}
          className="h-full w-full origin-left bg-gradient-to-r from-[#0F1220] via-[#155BFF] to-[#3B26C9] will-change-transform"
        />
      </div>

      {/* Real live page stage that physically drops down when Page Drop Nav opens */}
      <div
        ref={pageStageRef}
        data-page-stage
        className={`relative z-20 min-h-screen w-full bg-white will-change-transform ${
          menuOpen ? 'pointer-events-none' : ''
        }`}
      >
        <main className="relative">
          <CinemaHero onNavigate={handleNavigate} onOpenMenu={handleOpenMenu} />
          <CinemaSpreads />
        </main>

        <CinemaClosing onBackToTop={handleBackToTop} />
      </div>

      {/* Hard-cornered floating Chapters toggle */}
      <button
        type="button"
        onClick={(event) => handleOpenMenu(event.currentTarget)}
        onPointerEnter={() => void loadPageDropNav()}
        aria-label="Open chapters menu"
        className={`fixed bottom-5 right-5 z-40 inline-flex h-[46px] cursor-pointer items-center gap-2.5 rounded-none bg-[#0F1220] px-4 text-[13.5px] font-medium text-white shadow-[0_14px_34px_-12px_rgba(15,18,32,0.48)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-[#155BFF] md:bottom-7 md:right-8 ${
          showFloatingMenu
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        <Menu className="h-[16px] w-[16px]" strokeWidth={1.75} />
        <span>Chapters</span>
      </button>

      {hasOpenedMenu ? (
        <Suspense fallback={null}>
          <PageDropNav
            open={menuOpen}
            onClose={handleCloseMenu}
            onNavigate={handleNavigate}
            returnFocusTo={menuTrigger}
            pageStageRef={pageStageRef}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
