import React, { useCallback, useEffect, useRef, useState } from 'react';

const EDGE_PADDING = 8;
const MIN_THUMB_HEIGHT = 44;
const IDLE_HIDE_MS = 900;

export const OverlayScrollbar = () => {
  const [visible, setVisible] = useState(false);
  const [scrollable, setScrollable] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);

  const thumbRef = useRef(null);
  const hideTimerRef = useRef(null);
  const rafRef = useRef(null);
  const metricsRef = useRef({
    thumbHeight: MIN_THUMB_HEIGHT,
    maxThumbTop: 0,
    maxScrollY: 0,
  });
  const dragStateRef = useRef({
    startY: 0,
    startScrollY: 0,
  });

  const updateThumbPosition = useCallback(() => {
    const docEl = document.documentElement;
    const viewportH = window.innerHeight;
    const scrollH = Math.max(docEl.scrollHeight, document.body.scrollHeight);
    const maxScrollY = Math.max(0, scrollH - viewportH);

    if (maxScrollY <= 2) {
      setScrollable(false);
      return;
    }

    setScrollable(true);

    const trackH = Math.max(0, viewportH - EDGE_PADDING * 2);
    const proportional = (viewportH / scrollH) * trackH;
    const thumbHeight = Math.min(
      trackH * 0.65,
      Math.max(MIN_THUMB_HEIGHT, Math.round(proportional))
    );
    const maxThumbTop = Math.max(0, trackH - thumbHeight);
    const progress = Math.min(1, Math.max(0, window.scrollY / maxScrollY));
    const thumbTop = EDGE_PADDING + progress * maxThumbTop;

    metricsRef.current = { thumbHeight, maxThumbTop, maxScrollY };

    if (thumbRef.current) {
      thumbRef.current.style.height = `${thumbHeight}px`;
      thumbRef.current.style.transform = `translate3d(0, ${thumbTop}px, 0)`;
    }
  }, []);

  const scheduleHide = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      setVisible(false);
    }, IDLE_HIDE_MS);
  }, []);

  useEffect(() => {
    updateThumbPosition();

    const onScroll = () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        updateThumbPosition();
      });
      setVisible(true);
      scheduleHide();
    };

    const onResize = () => {
      updateThumbPosition();
    };

    const ro = new ResizeObserver(() => {
      updateThumbPosition();
    });
    ro.observe(document.body);
    ro.observe(document.documentElement);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [updateThumbPosition, scheduleHide]);

  useEffect(() => {
    if (!dragging) return undefined;

    const onPointerMove = (e) => {
      const { maxThumbTop, maxScrollY } = metricsRef.current;
      if (maxThumbTop <= 0 || maxScrollY <= 0) return;
      const deltaY = e.clientY - dragStateRef.current.startY;
      const scrollDelta = (deltaY / maxThumbTop) * maxScrollY;
      window.scrollTo({
        top: Math.min(
          maxScrollY,
          Math.max(0, dragStateRef.current.startScrollY + scrollDelta)
        ),
        behavior: 'instant',
      });
    };

    const onPointerUp = () => {
      setDragging(false);
      scheduleHide();
    };

    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('pointerup', onPointerUp);
    document.addEventListener('pointercancel', onPointerUp);

    return () => {
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointercancel', onPointerUp);
    };
  }, [dragging, scheduleHide]);

  if (!scrollable) return null;

  const isShown = visible || hovered || dragging;

  const handlePointerDown = (e) => {
    e.preventDefault();
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    dragStateRef.current = {
      startY: e.clientY,
      startScrollY: window.scrollY,
    };
    setDragging(true);
    setVisible(true);
  };

  return (
    <div
      aria-hidden="true"
      onMouseEnter={() => {
        if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
        setHovered(true);
      }}
      onMouseLeave={() => {
        setHovered(false);
        if (!dragging) scheduleHide();
      }}
      className="fixed top-0 right-0 bottom-0 z-[60] hidden md:block w-4 bg-transparent pointer-events-auto"
      style={{ pointerEvents: isShown ? 'auto' : 'none' }}
    >
      <div
        ref={thumbRef}
        onPointerDown={handlePointerDown}
        className={[
          'absolute top-0 right-1.5 rounded-full cursor-grab active:cursor-grabbing select-none ring-1 ring-[#06181D]/25 will-change-transform transition-[opacity,width,background-color] duration-300 ease-out',
          dragging
            ? 'w-2 bg-[#F5C962]'
            : hovered
              ? 'w-2 bg-[#EAB343]'
              : 'w-1.5 bg-[#EAB343]/80',
          isShown ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
      />
    </div>
  );
};
