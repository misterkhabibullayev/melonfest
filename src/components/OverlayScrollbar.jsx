import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

const TRACK_PADDING = 6; // px top & bottom inset
const MIN_THUMB_HEIGHT = 36;
const IDLE_HIDE_DELAY = 1000;
const LERP_SPEED = 18; // Higher = snappier, lower = softer glide

/**
 * macOS-style floating overlay scrollbar with smooth damped glide:
 * - Native document scrollbar is hidden (0px layout width, zero shift on preloaders/modals)
 * - Floats directly over the page background on the right edge
 * - Uses frame-rate-independent exponential smoothing on wheel/keyboard scroll
 *   and instant 1:1 tracking during direct thumb dragging
 */
export const OverlayScrollbar = () => {
  const { pathname } = useLocation();

  const thumbRef = useRef(null);
  const hideTimerRef = useRef(null);
  const isHoveringRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragStartYRef = useRef(0);
  const dragStartScrollTopRef = useRef(0);
  const currentTopRef = useRef(0);
  const targetTopRef = useRef(0);
  const rafRef = useRef(null);
  const lastFrameRef = useRef(0);
  const hasInitPositionRef = useRef(false);
  const metricsRef = useRef({
    maxScroll: 0,
    maxThumbTop: 0,
    thumbHeight: MIN_THUMB_HEIGHT,
  });

  const [isVisible, setIsVisible] = useState(false);
  const [isScrollable, setIsScrollable] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    hasInitPositionRef.current = false;

    const clearHideTimer = () => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    };

    const scheduleHide = () => {
      clearHideTimer();
      hideTimerRef.current = setTimeout(() => {
        if (!isHoveringRef.current && !isDraggingRef.current) {
          setIsVisible(false);
        }
      }, IDLE_HIDE_DELAY);
    };

    const applyThumbTransform = (y) => {
      if (thumbRef.current) {
        thumbRef.current.style.transform = `translate3d(0, ${y}px, 0)`;
      }
    };

    const stopGlide = () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    const startGlide = () => {
      if (rafRef.current !== null) return;
      lastFrameRef.current = performance.now();

      const step = (now) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameRef.current) / 1000));
        lastFrameRef.current = now;

        const diff = targetTopRef.current - currentTopRef.current;
        if (Math.abs(diff) <= 0.15) {
          currentTopRef.current = targetTopRef.current;
          applyThumbTransform(currentTopRef.current);
          rafRef.current = null;
          return;
        }

        const factor = 1 - Math.exp(-LERP_SPEED * dt);
        currentTopRef.current += diff * factor;
        applyThumbTransform(currentTopRef.current);
        rafRef.current = requestAnimationFrame(step);
      };

      rafRef.current = requestAnimationFrame(step);
    };

    const updateThumb = (reveal = false, immediate = false) => {
      const docEl = document.documentElement;
      const scrollHeight = docEl.scrollHeight;
      const clientHeight = window.innerHeight;
      const maxScroll = scrollHeight - clientHeight;
      const isLocked =
        document.body.style.overflow === 'hidden' ||
        docEl.style.overflow === 'hidden';

      if (maxScroll <= 2 || isLocked) {
        setIsScrollable(false);
        setIsVisible(false);
        stopGlide();
        return;
      }

      setIsScrollable(true);

      const trackHeight = Math.max(0, clientHeight - TRACK_PADDING * 2);
      const rawThumbHeight = (clientHeight / scrollHeight) * trackHeight;
      const thumbHeight = Math.max(
        MIN_THUMB_HEIGHT,
        Math.min(trackHeight * 0.85, rawThumbHeight)
      );
      const maxThumbTop = Math.max(0, trackHeight - thumbHeight);
      const scrollRatio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const nextTargetTop = scrollRatio * maxThumbTop;

      metricsRef.current = { maxScroll, maxThumbTop, thumbHeight };

      if (thumbRef.current) {
        thumbRef.current.style.height = `${thumbHeight}px`;
      }

      targetTopRef.current = nextTargetTop;

      if (immediate || isDraggingRef.current || !hasInitPositionRef.current) {
        hasInitPositionRef.current = true;
        stopGlide();
        currentTopRef.current = nextTargetTop;
        applyThumbTransform(nextTargetTop);
      } else {
        startGlide();
      }

      if (reveal) {
        setIsVisible(true);
        scheduleHide();
      }
    };

    const handleScroll = () => updateThumb(true, false);
    const handleResize = () => updateThumb(false, true);

    // Initial calculation
    updateThumb(false, true);

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    let resizeObserver;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => updateThumb(false, false));
      resizeObserver.observe(document.body);
    }

    let styleObserver;
    if (typeof MutationObserver !== 'undefined') {
      styleObserver = new MutationObserver(() => updateThumb(false, true));
      styleObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['style'],
      });
    }

    return () => {
      clearHideTimer();
      stopGlide();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();
      styleObserver?.disconnect();
    };
  }, [pathname]);

  // Direct 1:1 dragging handlers
  useEffect(() => {
    if (!isDragging) return undefined;

    const handleMouseMove = (e) => {
      const { maxScroll, maxThumbTop } = metricsRef.current;
      if (maxThumbTop <= 0) return;
      const deltaY = e.clientY - dragStartYRef.current;
      const scrollDelta = (deltaY / maxThumbTop) * maxScroll;
      const nextScroll = Math.max(
        0,
        Math.min(maxScroll, dragStartScrollTopRef.current + scrollDelta)
      );
      window.scrollTo({
        top: nextScroll,
        behavior: 'instant',
      });
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
      setIsDragging(false);
      document.body.style.userSelect = '';
      if (!isHoveringRef.current) {
        hideTimerRef.current = setTimeout(() => {
          setIsVisible(false);
        }, IDLE_HIDE_DELAY);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  const handleTrackMouseEnter = () => {
    if (!isScrollable) return;
    isHoveringRef.current = true;
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    setIsVisible(true);
  };

  const handleTrackMouseLeave = () => {
    isHoveringRef.current = false;
    if (!isDraggingRef.current) {
      hideTimerRef.current = setTimeout(() => {
        setIsVisible(false);
      }, 450);
    }
  };

  const handleThumbMouseDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    isDraggingRef.current = true;
    dragStartYRef.current = e.clientY;
    dragStartScrollTopRef.current = window.scrollY;
    document.body.style.userSelect = 'none';
    setIsDragging(true);
    setIsVisible(true);
  };

  return (
    <div
      onMouseEnter={handleTrackMouseEnter}
      onMouseLeave={handleTrackMouseLeave}
      aria-hidden="true"
      style={{
        top: `${TRACK_PADDING}px`,
        bottom: `${TRACK_PADDING}px`,
      }}
      className={`hidden md:block fixed right-0 w-3.5 z-[90] transition-opacity duration-300 ${
        isScrollable ? 'pointer-events-auto' : 'pointer-events-none opacity-0'
      }`}
    >
      <div
        ref={thumbRef}
        onMouseDown={handleThumbMouseDown}
        className={`absolute right-[3px] top-0 rounded-full cursor-pointer transition-[opacity,width,background-color] duration-200 will-change-transform ${
          isDragging
            ? 'w-[7px] opacity-100 bg-primary/85 dark:bg-accent/90'
            : isVisible
              ? 'w-[5px] hover:w-[7px] opacity-100 bg-primary/50 hover:bg-primary/80 dark:bg-accent/50 dark:hover:bg-accent/85'
              : 'w-[5px] opacity-0 bg-primary/50 dark:bg-accent/50'
        }`}
      />
    </div>
  );
};
