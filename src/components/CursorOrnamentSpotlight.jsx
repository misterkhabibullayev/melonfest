import React, { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], summary, [data-cursor="pointer"]';
const TEXT_INPUT_SELECTOR =
  'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), textarea, select, [contenteditable="true"]';

/**
 * Qovun Sayli Custom Golden Cursor & Ambient Spotlight
 * - Soft golden radial glow around the cursor in both Light and Dark modes.
 * - Custom Cursor: zero-lag precision golden center pointer + smooth trailing
 *   golden circle ring that expands on interactive elements.
 * - Automatically disabled on touch screens and when prefers-reduced-motion is active.
 */
export const CursorOrnamentSpotlight = () => {
  const [enabled, setEnabled] = useState(false);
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
      ringRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale})`;
    };

    const applyDotTransform = (x, y) => {
      if (!dotRef.current) return;
      const scale = isPressed ? 0.78 : isInteractive ? 1.15 : 1;
      dotRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale})`;
    };

    const syncVisibility = () => {
      const showSpotlight = isVisible ? '1' : '0';
      const showCustomCursor = isVisible && !isOverNativeZone ? '1' : '0';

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
      {/* Layer 1: Unified Golden Ambient Cursor Glow (sits at z-0 behind Header, Cards & Text) */}
      <div
        ref={glowLayerRef}
        className="pointer-events-none fixed inset-0 z-0 opacity-0 transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(145px circle at var(--cursor-x, -999px) var(--cursor-y, -999px), var(--cursor-spotlight-inner) 0%, var(--cursor-spotlight-mid) 40%, transparent 72%)',
        }}
        aria-hidden="true"
      />

      {/* Layer 2: Custom Outer Trailing Golden Circle Ring */}
      <div
        ref={ringRef}
        data-active="false"
        className="pointer-events-none fixed left-0 top-0 z-[9998] w-8 h-8 opacity-0 transition-[opacity,color] duration-200 text-[#D99B1E]/85 dark:text-[#F2C14E]/85 data-[active=true]:text-[#B87D14] dark:data-[active=true]:text-[#FFD66B]"
        style={{ willChange: 'transform' }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 36 36" fill="none" className="w-full h-full">
          <circle
            cx="18"
            cy="18"
            r="14.5"
            stroke="currentColor"
            strokeWidth="1.5"
            fill="currentColor"
            fillOpacity="0.06"
          />
        </svg>
      </div>

      {/* Layer 3: Zero-Lag Precision Center Pointer */}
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
