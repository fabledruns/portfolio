import { useEffect, useRef } from 'react';
import { isReducedMotion } from '../lib/motion';

export type ComputeMode = 'cognition' | 'infra' | 'efficiency';

interface SparseComputeCanvasProps {
  mode: ComputeMode;
  scrollProgressRef: React.MutableRefObject<number>;
  externalWakeRef?: React.MutableRefObject<(() => void) | null>;
  className?: string;
}

interface Ripple {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  radius: number; // normalized
  strength: number; // 0..1
  speed: number;
}

interface Cell {
  x: number;
  y: number;
  w: number;
  h: number;
  depth: number;
  energy: number; // 0..1 local activation
  cx: number;
  cy: number;
}

const ELECTRIC_BLUE = '#155BFF';
const INK = '#0A0D18';

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function SparseComputeCanvas({
  mode,
  scrollProgressRef,
  externalWakeRef,
  className = '',
}: SparseComputeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef<ComputeMode>(mode);
  const wakeRef = useRef<(() => void) | null>(null);
  const stateRef = useRef<{
    pointerX: number;
    pointerY: number;
    smoothX: number;
    smoothY: number;
    pointerActive: number;
    targetPointerActive: number;
    ripples: Ripple[];
    modeBlend: number;
    lastScroll: number;
    introPlayed: boolean;
    time: number;
    poiseX: number;
    poiseY: number;
    poiseEnergy: number;
  }>({
    pointerX: 0.72,
    pointerY: 0.5,
    smoothX: 0.72,
    smoothY: 0.5,
    pointerActive: 0,
    targetPointerActive: 0,
    ripples: [],
    modeBlend: 1,
    lastScroll: 0,
    introPlayed: false,
    time: 0,
    poiseX: 0.74,
    poiseY: 0.5,
    poiseEnergy: 0.92,
  });

  // Trigger smooth deterministic recompute ripple when visitor switches mathematical mode
  useEffect(() => {
    const prev = modeRef.current;
    modeRef.current = mode;
    const s = stateRef.current;

    if (prev !== mode) {
      s.modeBlend = 0;
      const originX = s.targetPointerActive > 0.1 ? s.pointerX : s.poiseX;
      const originY = s.targetPointerActive > 0.1 ? s.pointerY : s.poiseY;
      s.poiseEnergy = Math.max(s.poiseEnergy, 0.92);
      s.ripples.push({
        x: originX,
        y: originY,
        radius: 0.02,
        strength: 1,
        speed: 0.62,
      });
      if (s.ripples.length > 4) s.ripples.shift();
      wakeRef.current?.();
    }
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    let width = 1;
    let height = 1;
    let dpr = 1;
    let rafId = 0;
    let lastTs = 0;
    let isVisible = true;
    const reduced = isReducedMotion();

    // Subtle resting seed anchors so the archival field feels deliberately composed even before hover
    const resize = () => {
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // On narrow mobile viewports, poise the resting computation field in the open lower band below copy
      const s = stateRef.current;
      if (width < 768) {
        s.poiseX = 0.56;
        s.poiseY = 0.72;
      } else {
        s.poiseX = 0.74;
        s.poiseY = 0.48;
      }
      renderFrame();
      wake();
    };

    const getEnergyAt = (nx: number, ny: number, aspect: number, scrollFade: number): number => {
      const s = stateRef.current;
      let energy = 0;

      // Quiet poised focus anchor (decays gently downward when user actively explores elsewhere)
      if (s.poiseEnergy > 0.01) {
        const pdx = (nx - s.poiseX) * aspect;
        const pdy = ny - s.poiseY;
        const pDist = Math.hypot(pdx, pdy);
        const pFalloff = Math.exp(-(pDist * pDist) / 0.085);
        energy = Math.max(energy, pFalloff * s.poiseEnergy * 0.88);
      }

      // Live pointer / touch attention focus
      if (s.pointerActive > 0.01) {
        const dx = (nx - s.smoothX) * aspect;
        const dy = ny - s.smoothY;
        const dist = Math.hypot(dx, dy);
        const falloff = Math.exp(-(dist * dist) / 0.048);
        energy = Math.max(energy, falloff * s.pointerActive);
      }

      // Subtle secondary harmonic counterpoint (omitted in Efficiency mode for maximum sparsity)
      if (modeRef.current !== 'efficiency') {
        const sdx = (nx - (width < 768 ? 0.22 : 0.2)) * aspect;
        const sdy = ny - (width < 768 ? 0.86 : 0.84);
        const sDist = Math.hypot(sdx, sdy);
        energy = Math.max(energy, Math.exp(-(sDist * sDist) / 0.045) * 0.42);
      }

      // Click / mode-switch deterministic propagation waves
      for (let i = 0; i < s.ripples.length; i++) {
        const r = s.ripples[i];
        const rdx = (nx - r.x) * aspect;
        const rdy = ny - r.y;
        const dist = Math.hypot(rdx, rdy);
        const ringDelta = Math.abs(dist - r.radius);
        const ring = Math.exp(-(ringDelta * ringDelta) / 0.0042) * r.strength;
        energy = Math.max(energy, ring);
      }

      return clamp(energy * scrollFade, 0, 1);
    };

    const subdivide = (
      x: number,
      y: number,
      w: number,
      h: number,
      depth: number,
      maxDepth: number,
      aspect: number,
      scrollFade: number,
      out: Cell[],
    ) => {
      const cx = (x + w * 0.5) / width;
      const cy = (y + h * 0.5) / height;

      // Also probe corners slightly so expanding waves cleanly split crossing coarse cells
      const eCenter = getEnergyAt(cx, cy, aspect, scrollFade);
      let eMax = eCenter;

      if (depth < 3) {
        const e1 = getEnergyAt((x + w * 0.25) / width, (y + h * 0.25) / height, aspect, scrollFade);
        const e2 = getEnergyAt((x + w * 0.75) / width, (y + h * 0.25) / height, aspect, scrollFade);
        const e3 = getEnergyAt((x + w * 0.25) / width, (y + h * 0.75) / height, aspect, scrollFade);
        const e4 = getEnergyAt((x + w * 0.75) / width, (y + h * 0.75) / height, aspect, scrollFade);
        eMax = Math.max(eCenter, e1, e2, e3, e4);
      }

      // Adaptive split threshold — keeps space whisper-quiet away from attention
      const currentMode = modeRef.current;
      const threshold =
        currentMode === 'efficiency'
          ? 0.2 + depth * 0.165
          : currentMode === 'infra'
            ? 0.14 + depth * 0.145
            : 0.11 + depth * 0.14;

      const minCell = width < 640 ? 22 : 24;
      const shouldSplit =
        depth < maxDepth &&
        w > minCell * 2 &&
        h > minCell * 2 &&
        (depth < 1 || eMax > threshold);

      if (shouldSplit) {
        const hw = w * 0.5;
        const hh = h * 0.5;
        // Z-order / Morton ordering gives Effortless Hilbert-like continuity for Efficiency mode
        subdivide(x, y, hw, hh, depth + 1, maxDepth, aspect, scrollFade, out);
        subdivide(x + hw, y, hw, hh, depth + 1, maxDepth, aspect, scrollFade, out);
        subdivide(x, y + hh, hw, hh, depth + 1, maxDepth, aspect, scrollFade, out);
        subdivide(x + hw, y + hh, hw, hh, depth + 1, maxDepth, aspect, scrollFade, out);
      } else {
        out.push({ x, y, w, h, depth, energy: eCenter, cx, cy });
      }
    };

    const drawCognitionMode = (cells: Cell[], activeX: number, activeY: number) => {
      ctx.lineWidth = 1;

      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        const rx = Math.round(c.x) + 0.5;
        const ry = Math.round(c.y) + 0.5;
        const rw = Math.round(c.w);
        const rh = Math.round(c.h);

        // Whisper-soft electric-blue cell wash strictly where attention density peaks
        if (c.energy > 0.34) {
          const alpha = (c.energy - 0.34) * (c.depth >= 4 ? 0.125 : 0.065);
          ctx.fillStyle = `rgba(21, 91, 255, ${alpha.toFixed(3)})`;
          ctx.fillRect(rx, ry, rw, rh);
        }

        // Crisp hairline partition border
        const borderAlpha =
          c.energy > 0.42
            ? clamp(0.11 + c.energy * 0.38, 0, 0.52)
            : clamp(0.048 + c.depth * 0.018, 0, 0.13);
        ctx.strokeStyle =
          c.energy > 0.56
            ? `rgba(21, 91, 255, ${borderAlpha.toFixed(3)})`
            : `rgba(10, 13, 24, ${borderAlpha.toFixed(3)})`;
        ctx.strokeRect(rx, ry, rw, rh);

        // Non-neural directional vector glyph inside active mid/fine cells
        if (c.energy > 0.24 && c.depth >= 2 && rw >= 26 && rh >= 26) {
          const mx = c.x + c.w * 0.5;
          const my = c.y + c.h * 0.5;
          const angle = Math.atan2(activeY - my, activeX - mx);
          const len = Math.min(c.w, c.h) * (0.2 + c.energy * 0.18);
          const dx = Math.cos(angle) * len * 0.5;
          const dy = Math.sin(angle) * len * 0.5;

          ctx.beginPath();
          ctx.moveTo(mx - dx, my - dy);
          ctx.lineTo(mx + dx, my + dy);
          ctx.strokeStyle =
            c.energy > 0.52
              ? `rgba(21, 91, 255, ${clamp(0.32 + c.energy * 0.55, 0, 0.88).toFixed(3)})`
              : `rgba(10, 13, 24, ${clamp(0.12 + c.energy * 0.22, 0, 0.34).toFixed(3)})`;
          ctx.stroke();

          // Tiny razor-crisp corner registration mark on high-activation leaf cells
          if (c.energy > 0.62 && c.depth >= 3) {
            ctx.fillStyle = ELECTRIC_BLUE;
            ctx.fillRect(Math.round(c.x) - 1, Math.round(c.y) - 1, 3, 3);
          }
        }
      }
    };

    const drawInfraMode = (cells: Cell[], activeX: number, activeY: number) => {
      ctx.lineWidth = 1;

      const highCells: Cell[] = [];

      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        const rx = Math.round(c.x) + 0.5;
        const ry = Math.round(c.y) + 0.5;
        const rw = Math.round(c.w);
        const rh = Math.round(c.h);

        // Strict architectural boundary boxes
        ctx.strokeStyle =
          c.energy > 0.52
            ? `rgba(10, 13, 24, ${clamp(0.18 + c.energy * 0.24, 0, 0.42).toFixed(3)})`
            : `rgba(10, 13, 24, ${clamp(0.055 + c.depth * 0.015, 0, 0.12).toFixed(3)})`;
        ctx.strokeRect(rx, ry, rw, rh);

        // Orthogonal permission gate brackets at corners of active cells
        if (c.energy > 0.32 && c.depth >= 2) {
          const tick = Math.min(8, Math.min(rw, rh) * 0.22);
          ctx.strokeStyle =
            c.energy > 0.58 ? ELECTRIC_BLUE : 'rgba(10, 13, 24, 0.42)';
          ctx.beginPath();
          // Top-left bracket
          ctx.moveTo(rx, ry + tick);
          ctx.lineTo(rx, ry);
          ctx.lineTo(rx + tick, ry);
          // Bottom-right bracket
          ctx.moveTo(rx + rw - tick, ry + rh);
          ctx.lineTo(rx + rw, ry + rh);
          ctx.lineTo(rx + rw, ry + rh - tick);
          ctx.stroke();

          if (c.energy > 0.56) {
            ctx.fillStyle = 'rgba(21, 91, 255, 0.045)';
            ctx.fillRect(rx, ry, rw, rh);
            highCells.push(c);
          }
        }
      }

      // Deterministic orthogonal (Manhattan) execution conduits routing toward the active focal point
      const focusX = Math.round(activeX) + 0.5;
      const focusY = Math.round(activeY) + 0.5;
      const limit = Math.min(highCells.length, 10);

      for (let i = 0; i < limit; i++) {
        const c = highCells[i];
        const mx = Math.round(c.x + c.w * 0.5) + 0.5;
        const my = Math.round(c.y + c.h * 0.5) + 0.5;

        ctx.beginPath();
        ctx.moveTo(mx, my);
        // L-shaped right-angle deterministic bus routing
        if (i % 2 === 0) {
          ctx.lineTo(focusX, my);
        } else {
          ctx.lineTo(mx, focusY);
        }
        ctx.lineTo(focusX, focusY);
        ctx.strokeStyle = `rgba(21, 91, 255, ${clamp(0.18 + c.energy * 0.42, 0, 0.62).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Crisp 4px square lock node at active conduit origin
        ctx.fillStyle = c.energy > 0.7 ? ELECTRIC_BLUE : INK;
        ctx.fillRect(mx - 2, my - 2, 4, 4);
      }

      // Active boundary crosshair reticle anchored precisely on focal coordinate
      ctx.strokeStyle = 'rgba(21, 91, 255, 0.45)';
      ctx.beginPath();
      ctx.moveTo(focusX - 18, focusY);
      ctx.lineTo(focusX + 18, focusY);
      ctx.moveTo(focusX, focusY - 18);
      ctx.lineTo(focusX, focusY + 18);
      ctx.stroke();
      ctx.fillStyle = ELECTRIC_BLUE;
      ctx.fillRect(focusX - 3, focusY - 3, 6, 6);
    };

    const drawEfficiencyMode = (cells: Cell[]) => {
      // 92% pure white silence — faintest macro skeleton only
      ctx.lineWidth = 1;
      const activePath: Cell[] = [];

      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        const rx = Math.round(c.x) + 0.5;
        const ry = Math.round(c.y) + 0.5;
        const rw = Math.round(c.w);
        const rh = Math.round(c.h);

        if (c.depth <= 2 || c.energy > 0.34) {
          const alpha = c.energy > 0.34 ? 0.08 + c.energy * 0.14 : 0.036;
          ctx.strokeStyle = `rgba(10, 13, 24, ${alpha.toFixed(3)})`;
          ctx.strokeRect(rx, ry, rw, rh);
        }

        if (c.energy > 0.28 && c.depth >= 2) {
          activePath.push(c);
        }
      }

      // Unbroken Z-order / minimal computation traversal curve connecting active local leaves only
      if (activePath.length > 1) {
        const maxJump = Math.max(width, height) * 0.16;
        let prevX = 0;
        let prevY = 0;

        ctx.beginPath();
        for (let i = 0; i < activePath.length; i++) {
          const c = activePath[i];
          const mx = c.x + c.w * 0.5;
          const my = c.y + c.h * 0.5;
          if (i === 0 || Math.hypot(mx - prevX, my - prevY) > maxJump) {
            ctx.moveTo(mx, my);
          } else {
            ctx.lineTo(mx, my);
          }
          prevX = mx;
          prevY = my;
        }
        ctx.strokeStyle = 'rgba(21, 91, 255, 0.68)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Subtle terminal points at curve entry and exit (minimum work footprint)
        const first = activePath[0];
        const last = activePath[activePath.length - 1];
        ctx.fillStyle = ELECTRIC_BLUE;
        ctx.fillRect(first.x + first.w * 0.5 - 2.5, first.y + first.h * 0.5 - 2.5, 5, 5);
        ctx.fillStyle = INK;
        ctx.fillRect(last.x + last.w * 0.5 - 2.5, last.y + last.h * 0.5 - 2.5, 5, 5);
      }
    };

    const renderFrame = () => {
      const s = stateRef.current;
      const scrollProgress = clamp(scrollProgressRef.current, 0, 1);
      const scrollFade = 1 - scrollProgress * 0.94;
      const aspect = width / height;

      // Pure archival white surface
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);

      // Gentle vertical compression line as visitor scrolls down to #about
      const horizonY = height * (1 - scrollProgress * 0.08);
      if (scrollFade > 0.04) {
        const cells: Cell[] = [];
        const maxDepth = width < 640 ? 4 : 5;
        const rootCols = width < 640 ? 2 : 3;
        const rootRows = width < 640 ? 3 : 2;
        const cellW = width / rootCols;
        const cellH = horizonY / rootRows;

        for (let row = 0; row < rootRows; row++) {
          for (let col = 0; col < rootCols; col++) {
            subdivide(
              col * cellW,
              row * cellH,
              cellW,
              cellH,
              0,
              maxDepth,
              aspect,
              scrollFade,
              cells,
            );
          }
        }

        const activeX = (s.pointerActive > 0.15 ? s.smoothX : s.poiseX) * width;
        const activeY = (s.pointerActive > 0.15 ? s.smoothY : s.poiseY) * horizonY;

        if (modeRef.current === 'infra') {
          drawInfraMode(cells, activeX, activeY);
        } else if (modeRef.current === 'efficiency') {
          drawEfficiencyMode(cells);
        } else {
          drawCognitionMode(cells, activeX, activeY);
        }

        // Crisp expanding wave hairline rings when user clicks / taps / switches mode
        for (let i = 0; i < s.ripples.length; i++) {
          const r = s.ripples[i];
          const rx = r.x * width;
          const ry = r.y * horizonY;
          const radiusPx = r.radius * height;

          ctx.beginPath();
          if (modeRef.current === 'infra') {
            ctx.rect(rx - radiusPx * 0.85, ry - radiusPx * 0.85, radiusPx * 1.7, radiusPx * 1.7);
          } else {
            ctx.arc(rx, ry, radiusPx, 0, Math.PI * 2);
          }
          ctx.strokeStyle = `rgba(21, 91, 255, ${(r.strength * 0.36 * scrollFade).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Single crisp electric-blue seam rule along the bottom fading smoothly from 0
      if (scrollProgress > 0.001) {
        ctx.fillStyle = ELECTRIC_BLUE;
        ctx.globalAlpha = clamp(scrollProgress * 0.65, 0, 0.65);
        ctx.fillRect(0, horizonY - 1, width, 1.5);
        ctx.globalAlpha = 1;
      }
    };

    const tick = (ts: number) => {
      rafId = 0;
      if (!isVisible) return;

      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;

      const s = stateRef.current;
      s.time += dt;
      const lerp = 1 - Math.exp(-dt * 8.5);
      const scrollNow = scrollProgressRef.current;
      const scrollMoved = Math.abs(scrollNow - s.lastScroll) > 0.0005;
      s.lastScroll = scrollNow;

      // Smooth pointer tracking
      const dx = s.pointerX - s.smoothX;
      const dy = s.pointerY - s.smoothY;
      s.smoothX += dx * lerp;
      s.smoothY += dy * lerp;
      s.pointerActive += (s.targetPointerActive - s.pointerActive) * (1 - Math.exp(-dt * 4.5));
      s.modeBlend = Math.min(1, s.modeBlend + dt * 3.2);

      // Update active deterministic wave ripples
      let activeRipples = false;
      for (let i = s.ripples.length - 1; i >= 0; i--) {
        const r = s.ripples[i];
        r.radius += r.speed * dt;
        r.strength *= Math.exp(-dt * 1.95);
        if (r.strength < 0.018 || r.radius > 1.4) {
          s.ripples.splice(i, 1);
        } else {
          activeRipples = true;
        }
      }

      // Gently settle active pointer energy when idle away from clicks so canvas rests calmly
      const pointerStill = Math.abs(dx) < 0.0012 && Math.abs(dy) < 0.0012;
      if (s.targetPointerActive > 0 && pointerStill) {
        s.targetPointerActive = Math.max(0.55, s.targetPointerActive - dt * 0.14);
      }

      renderFrame();

      const needsMore =
        activeRipples ||
        scrollMoved ||
        Math.abs(s.pointerX - s.smoothX) > 0.0008 ||
        Math.abs(s.pointerY - s.smoothY) > 0.0008 ||
        Math.abs(s.targetPointerActive - s.pointerActive) > 0.006 ||
        s.modeBlend < 1;

      if (needsMore && !reduced) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        lastTs = 0;
      }
    };

    const wake = () => {
      if (reduced || !isVisible || rafId !== 0) return;
      rafId = window.requestAnimationFrame(tick);
    };

    wakeRef.current = wake;
    if (externalWakeRef) externalWakeRef.current = wake;

    // Choreographed single opening propagation pulse (immediately visible, settles calm)
    resize();
    if (!reduced && !stateRef.current.introPlayed) {
      stateRef.current.introPlayed = true;
      stateRef.current.ripples.push({
        x: stateRef.current.poiseX,
        y: stateRef.current.poiseY,
        radius: 0.02,
        strength: 0.95,
        speed: 0.46,
      });
      wake();
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (reduced) return;
      const rect = parent.getBoundingClientRect();
      const s = stateRef.current;
      s.pointerX = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      s.pointerY = clamp((e.clientY - rect.top) / rect.height, 0, 1);
      s.targetPointerActive = 1;
      s.poiseEnergy = Math.max(0.28, s.poiseEnergy * 0.94);
      wake();
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (reduced) return;
      // Ignore clicks directly on interactive navigation buttons/links
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a')) return;
      const rect = parent.getBoundingClientRect();
      const s = stateRef.current;
      const nx = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      const ny = clamp((e.clientY - rect.top) / rect.height, 0, 1);
      s.pointerX = nx;
      s.pointerY = ny;
      s.poiseX = nx;
      s.poiseY = ny;
      s.poiseEnergy = 0.92;
      s.targetPointerActive = 1;
      s.ripples.push({
        x: nx,
        y: ny,
        radius: 0.015,
        strength: 1,
        speed: 0.56,
      });
      if (s.ripples.length > 4) s.ripples.shift();
      wake();
    };

    const handlePointerLeave = () => {
      if (reduced) return;
      const s = stateRef.current;
      s.targetPointerActive = 0;
      s.poiseEnergy = 0.86;
      wake();
    };

    const handleScrollWake = () => {
      wake();
    };

    parent.addEventListener('pointermove', handlePointerMove, { passive: true });
    parent.addEventListener('pointerdown', handlePointerDown, { passive: true });
    parent.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    window.addEventListener('scroll', handleScrollWake, { passive: true });

    const resizeObserver =
      'ResizeObserver' in window ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(parent);

    const visibilityObserver =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            ([entry]) => {
              isVisible = entry.isIntersecting;
              if (isVisible) {
                renderFrame();
                wake();
              } else if (rafId) {
                window.cancelAnimationFrame(rafId);
                rafId = 0;
              }
            },
            { threshold: 0.02 },
          )
        : null;
    visibilityObserver?.observe(parent);

    return () => {
      wakeRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      parent.removeEventListener('pointermove', handlePointerMove);
      parent.removeEventListener('pointerdown', handlePointerDown);
      parent.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('scroll', handleScrollWake);
      resizeObserver?.disconnect();
      visibilityObserver?.disconnect();
    };
  }, [scrollProgressRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
