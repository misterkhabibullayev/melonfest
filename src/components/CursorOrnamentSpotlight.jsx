import React, { useEffect, useRef, useState } from 'react';

/**
 * Interactive Khiva Golden Lantern ("Oltin Fonar") Cursor Spotlight
 * - Smoothly lerps a warm golden ambient sunbeam & hidden Khiva 8-pointed star tile lattice
 *   around the pointer on fine-pointer (desktop) devices.
 * - Zero React re-renders during mouse movement (writes CSS variables via rAF and sleeps at rest).
 * - Automatically disabled on touch devices and when prefers-reduced-motion is enabled.
 */
export const CursorOrnamentSpotlight = () => {
  const [enabled, setEnabled] = useState(false);
  const ornamentLayerRef = useRef(null);
  const glowLayerRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updateEnabled = () => {
      setEnabled(finePointer.matches && !reducedMotion.matches);
    };

    updateEnabled();
    finePointer.addEventListener?.('change', updateEnabled);
    reducedMotion.addEventListener?.('change', updateEnabled);

    return () => {
      finePointer.removeEventListener?.('change', updateEnabled);
      reducedMotion.removeEventListener?.('change', updateEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    const root = document.documentElement;
    let targetX = -999;
    let targetY = -999;
    let currentX = -999;
    let currentY = -999;
    let isVisible = false;
    let rafId = null;

    const applyPosition = (x, y) => {
      const px = `${x.toFixed(1)}px`;
      const py = `${y.toFixed(1)}px`;
      root.style.setProperty('--cursor-x', px);
      root.style.setProperty('--cursor-y', py);
    };

    const setOpacity = (val) => {
      if (ornamentLayerRef.current) ornamentLayerRef.current.style.opacity = val;
      if (glowLayerRef.current) glowLayerRef.current.style.opacity = val;
    };

    const tick = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      currentX += dx * 0.16;
      currentY += dy * 0.16;

      applyPosition(currentX, currentY);

      if (Math.abs(dx) > 0.3 || Math.abs(dy) > 0.3) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentX = targetX;
        currentY = targetY;
        applyPosition(currentX, currentY);
        rafId = null;
      }
    };

    const handleMouseMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;

      if (!isVisible) {
        currentX = targetX;
        currentY = targetY;
        applyPosition(currentX, currentY);
        isVisible = true;
        setOpacity('1');
        return;
      }

      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleMouseLeave = () => {
      isVisible = false;
      setOpacity('0');
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
      root.style.removeProperty('--cursor-x');
      root.style.removeProperty('--cursor-y');
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      {/* Layer 1: Background Khiva Geometric Tile Ornament revealed inside cursor lantern */}
      <div
        ref={ornamentLayerRef}
        className="pointer-events-none fixed inset-0 z-0 opacity-0 transition-opacity duration-500 text-[#B87D14]/35 dark:text-[#F2C14E]/28"
        style={{
          maskImage:
            'radial-gradient(160px circle at var(--cursor-x, -999px) var(--cursor-y, -999px), black 0%, rgba(0, 0, 0, 0.45) 46%, transparent 76%)',
          WebkitMaskImage:
            'radial-gradient(160px circle at var(--cursor-x, -999px) var(--cursor-y, -999px), black 0%, rgba(0, 0, 0, 0.45) 46%, transparent 76%)',
        }}
        aria-hidden="true"
      >
        <svg
          width="100%"
          height="100%"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="cursor-khiva-lantern-tile"
              width="72"
              height="72"
              patternUnits="userSpaceOnUse"
            >
              <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <rect x="18" y="18" width="36" height="36" strokeWidth="1.15" />
                <rect
                  x="18"
                  y="18"
                  width="36"
                  height="36"
                  transform="rotate(45 36 36)"
                  strokeWidth="1.15"
                />
                <polygon
                  points="36,24 44.5,27.5 48,36 44.5,44.5 36,48 27.5,44.5 24,36 27.5,27.5"
                  strokeWidth="0.9"
                />
                <polygon
                  points="36,30 42,36 36,42 30,36"
                  fill="currentColor"
                  fillOpacity="0.22"
                  strokeWidth="0.9"
                />
                <path
                  d="M0 0 L10 10 M72 0 L62 10 M0 72 L10 62 M72 72 L62 62"
                  strokeWidth="0.9"
                />
                <circle cx="0" cy="0" r="4" strokeWidth="0.9" />
                <circle cx="72" cy="0" r="4" strokeWidth="0.9" />
                <circle cx="0" cy="72" r="4" strokeWidth="0.9" />
                <circle cx="72" cy="72" r="4" strokeWidth="0.9" />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cursor-khiva-lantern-tile)" />
        </svg>
      </div>

      {/* Layer 2: Whisper-Soft Warm Golden Sunbeam Glow gliding gently across the viewport */}
      <div
        ref={glowLayerRef}
        className="pointer-events-none fixed inset-0 z-[35] opacity-0 transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(210px circle at var(--cursor-x, -999px) var(--cursor-y, -999px), rgba(242, 193, 78, 0.095) 0%, rgba(217, 147, 30, 0.035) 42%, transparent 72%)',
        }}
        aria-hidden="true"
      />
    </>
  );
};
