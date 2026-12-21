import React, { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], summary, [data-cursor="pointer"]';
const TEXT_INPUT_SELECTOR =
  'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), textarea, select, [contenteditable="true"]';

/**
 * Qovun Sayli Custom Khiva Star Cursor & Inverted-Theme Ornament Spotlight
 * - Light mode: illuminates Khiva tiles & soft spotlight in Dark-mode deep olive-green tones.
 * - Dark mode:  illuminates Khiva tiles & soft spotlight in Light-mode warm cream-gold tones.
 * - Custom Cursor: zero-lag precision Khiva diamond-melon pointer + smooth trailing
 *   8-pointed Khiva star (Rub-el-Hizb) ring that rotates & expands on interactive elements.
 * - Automatically disabled on touch screens and when prefers-reduced-motion is active.
 */
export const CursorOrnamentSpotlight = () => {
  const [enabled, setEnabled] = useState(false);
  const ornamentLayerRef = useRef(null);
  const glowLayerRef = useRef(null);
  const dotRef = useRef(null);
  const ringRef = useRef(null);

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
    const root = document.documentElement;
    if (!enabled) {
      root.classList.remove('has-custom-cursor');
      return undefined;
    }

    root.classList.add('has-custom-cursor');

    let targetX = -999;
    let targetY = -999;
    let currentX = -999;
    let currentY = -999;
    let isVisible = false;
    let isInteractive = false;
    let isPressed = false;
    let isOverNativeZone = false;
    let rafId = null;

    const applySpotlight = (x, y) => {
      const px = `${x.toFixed(1)}px`;
      const py = `${y.toFixed(1)}px`;
      root.style.setProperty('--cursor-x', px);
      root.style.setProperty('--cursor-y', py);
    };

    const applyRingTransform = (x, y) => {
      if (!ringRef.current) return;
      const scale = isPressed ? 0.8 : isInteractive ? 1.32 : 1;
      const rotate = isInteractive ? 45 : 0;
      ringRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale}) rotate(${rotate}deg)`;
    };

    const applyDotTransform = (x, y) => {
      if (!dotRef.current) return;
      const scale = isPressed ? 0.78 : isInteractive ? 1.15 : 1;
      dotRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale})`;
    };

    const syncVisibility = () => {
      const showSpotlight = isVisible ? '1' : '0';
      const showCustomCursor = isVisible && !isOverNativeZone ? '1' : '0';

      if (ornamentLayerRef.current) ornamentLayerRef.current.style.opacity = showSpotlight;
      if (glowLayerRef.current) glowLayerRef.current.style.opacity = showSpotlight;
      if (dotRef.current) dotRef.current.style.opacity = showCustomCursor;
      if (ringRef.current) ringRef.current.style.opacity = showCustomCursor;
    };

    const tick = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      currentX += dx * 0.18;
      currentY += dy * 0.18;

      applySpotlight(currentX, currentY);
      applyRingTransform(currentX, currentY);

      if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentX = targetX;
        currentY = targetY;
        applySpotlight(currentX, currentY);
        applyRingTransform(currentX, currentY);
        rafId = null;
      }
    };

    const handleMouseMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;

      const el = e.target instanceof Element ? e.target : null;
      const nextNative = Boolean(
        el && (el.closest('iframe') || el.closest(TEXT_INPUT_SELECTOR))
      );
      const nextInteractive = Boolean(
        !nextNative && el && el.closest(INTERACTIVE_SELECTOR)
      );

      isOverNativeZone = nextNative;
      if (nextInteractive !== isInteractive) {
        isInteractive = nextInteractive;
        if (ringRef.current) {
          ringRef.current.dataset.active = isInteractive ? 'true' : 'false';
        }
      }

      // Instant zero-lag inner pointer update
      applyDotTransform(targetX, targetY);

      if (!isVisible) {
        currentX = targetX;
        currentY = targetY;
        applySpotlight(currentX, currentY);
        applyRingTransform(currentX, currentY);
        isVisible = true;
        syncVisibility();
        return;
      }

      syncVisibility();

      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleMouseDown = () => {
      isPressed = true;
      applyDotTransform(targetX, targetY);
      applyRingTransform(currentX, currentY);
    };

    const handleMouseUp = () => {
      isPressed = false;
      applyDotTransform(targetX, targetY);
      applyRingTransform(currentX, currentY);
    };

    const handleMouseLeave = () => {
      isVisible = false;
      isPressed = false;
      syncVisibility();
    };

    const handleWindowBlur = () => {
      isVisible = false;
      isPressed = false;
      syncVisibility();
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, { passive: true });
    window.addEventListener('blur', handleWindowBlur);
    document.documentElement.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      root.classList.remove('has-custom-cursor');
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('blur', handleWindowBlur);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
      root.style.removeProperty('--cursor-x');
      root.style.removeProperty('--cursor-y');
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      {/* Layer 1: Background Khiva Geometric Tile Ornament (Light -> Deep olive-green, Dark -> Rich gold) */}
      <div
        ref={ornamentLayerRef}
        className="pointer-events-none fixed inset-0 z-0 opacity-0 transition-opacity duration-500 text-[#2E4A16]/40 dark:text-[#F2C14E]/38"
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

      {/* Layer 2: Inverted-Theme Ambient Cursor Spotlight (Light -> Deep Olive Green, Dark -> Warm Light Cream) */}
      <div
        ref={glowLayerRef}
        className="pointer-events-none fixed inset-0 z-[35] opacity-0 transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(210px circle at var(--cursor-x, -999px) var(--cursor-y, -999px), var(--cursor-spotlight-inner) 0%, var(--cursor-spotlight-mid) 44%, transparent 74%)',
        }}
        aria-hidden="true"
      />

      {/* Layer 3: Custom Qovun Sayli Outer Trailing Khiva 8-Pointed Star Ring */}
      <div
        ref={ringRef}
        data-active="false"
        className="pointer-events-none fixed left-0 top-0 z-[9998] w-8 h-8 opacity-0 transition-[opacity,color] duration-200 text-[#2E4A16]/75 dark:text-[#F2C14E]/80 data-[active=true]:text-[#4F7A1F] dark:data-[active=true]:text-[#FFD66B]"
        style={{ willChange: 'transform' }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 36 36" fill="none" className="w-full h-full">
          {/* Khiva 8-Pointed Star (Rub-el-Hizb) filigree ring */}
          <rect
            x="6.5"
            y="6.5"
            width="23"
            height="23"
            rx="4"
            stroke="currentColor"
            strokeWidth="1.25"
            fill="currentColor"
            fillOpacity="0.06"
          />
          <rect
            x="6.5"
            y="6.5"
            width="23"
            height="23"
            rx="4"
            transform="rotate(45 18 18)"
            stroke="currentColor"
            strokeWidth="1.25"
            fill="currentColor"
            fillOpacity="0.06"
          />
        </svg>
      </div>

      {/* Layer 4: Zero-Lag Precision Melon-Jewel Center Pointer */}
      <div
        ref={dotRef}
        className="pointer-events-none fixed left-0 top-0 z-[9999] w-3 h-3 opacity-0 transition-opacity duration-150"
        style={{ willChange: 'transform' }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 14 14" fill="none" className="w-full h-full drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
          {/* Sculpted 4-point Khiva diamond / golden melon core */}
          <path
            d="M7 1 L10.5 7 L7 13 L3.5 7 Z"
            className="fill-[#F2C14E] stroke-[#1F2F12] dark:stroke-[#FFF9E6]"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </>
  );
};
