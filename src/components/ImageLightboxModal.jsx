import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;

/**
 * Shared Portal Photo Lightbox Modal
 * - Renders via createPortal into document.body at z-[9500] (always above fixed Header)
 * - Supports +/- Zoom buttons, Ctrl+ / Ctrl- / Ctrl+0 keyboard shortcuts, Ctrl+Wheel zoom,
 *   double-click zoom toggle, drag-to-pan while zoomed, swipe navigation, download & thumbnail strip.
 */
export const ImageLightboxModal = ({
  photos = [],
  activeIndex = null,
  onChangeIndex,
  onClose,
  showThumbnails = true,
}) => {
  const { t } = useTranslation();
  const isOpen =
    activeIndex !== null &&
    activeIndex >= 0 &&
    activeIndex < photos.length &&
    Boolean(photos[activeIndex]);

  const activePhoto = isOpen ? photos[activeIndex] : null;
  const totalPhotos = photos.length;

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef(null);
  const dragOriginRef = useRef(null);
  const touchStartXRef = useRef(null);
  const thumbRefs = useRef({});

  const resetZoom = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const zoomIn = useCallback(() => {
    setZoom((prev) => {
      const next = Math.min(MAX_ZOOM, Math.round((prev + ZOOM_STEP) * 100) / 100);
      return next;
    });
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((prev) => {
      const next = Math.max(MIN_ZOOM, Math.round((prev - ZOOM_STEP) * 100) / 100);
      if (next <= MIN_ZOOM) {
        setPan({ x: 0, y: 0 });
      }
      return next;
    });
  }, []);

  const navigate = useCallback(
    (dir) => {
      if (totalPhotos <= 1 || !onChangeIndex || activeIndex === null) return;
      const next = (activeIndex + dir + totalPhotos) % totalPhotos;
      resetZoom();
      onChangeIndex(next);
    },
    [totalPhotos, onChangeIndex, activeIndex, resetZoom]
  );

  const selectIndex = useCallback(
    (idx) => {
      if (!onChangeIndex) return;
      resetZoom();
      onChangeIndex(idx);
    },
    [onChangeIndex, resetZoom]
  );

  // Reset zoom whenever photo changes or modal closes
  useEffect(() => {
    resetZoom();
  }, [activeIndex, isOpen, resetZoom]);

  // Auto-scroll active thumbnail into center
  useEffect(() => {
    if (!isOpen || !showThumbnails) return;
    const el = thumbRefs.current[activeIndex];
    if (el) {
      el.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [isOpen, activeIndex, showThumbnails]);

  // Body scroll lock + keyboard shortcuts (Esc, Left/Right, Ctrl+/Ctrl-/Ctrl+0, +/-)
  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      const key = e.key;
      const isModifier = e.ctrlKey || e.metaKey;

      if (key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (
        (isModifier && (key === '+' || key === '=' || e.code === 'Equal' || e.code === 'NumpadAdd')) ||
        (!isModifier && (key === '+' || e.code === 'NumpadAdd'))
      ) {
        e.preventDefault();
        zoomIn();
        return;
      }

      if (
        (isModifier && (key === '-' || key === '_' || e.code === 'Minus' || e.code === 'NumpadSubtract')) ||
        (!isModifier && (key === '-' || e.code === 'NumpadSubtract'))
      ) {
        e.preventDefault();
        zoomOut();
        return;
      }

      if (isModifier && (key === '0' || e.code === 'Digit0' || e.code === 'Numpad0')) {
        e.preventDefault();
        resetZoom();
        return;
      }

      if (key === 'ArrowRight') {
        e.preventDefault();
        navigate(1);
      } else if (key === 'ArrowLeft') {
        e.preventDefault();
        navigate(-1);
      }
    };

    const handleWheel = (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        if (e.deltaY < 0) zoomIn();
        else if (e.deltaY > 0) zoomOut();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('wheel', handleWheel);
    };
  }, [isOpen, onClose, navigate, zoomIn, zoomOut, resetZoom]);

  const handleDownload = useCallback(async (photo) => {
    if (!photo?.src) return;
    const fallbackName =
      photo.src.split('/').pop()?.split('?')[0] || 'qovun-sayli-photo.webp';
    const filename = photo.downloadName || fallbackName;
    try {
      const response = await fetch(photo.src);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(photo.src, '_blank', 'noopener,noreferrer');
    }
  }, []);

  // Drag-to-pan handlers when zoomed in
  const handleImagePointerDown = (e) => {
    if (zoom <= MIN_ZOOM) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setIsDragging(true);
    dragOriginRef.current = {
      startX: e.clientX - pan.x,
      startY: e.clientY - pan.y,
    };
  };

  const handleImagePointerMove = (e) => {
    if (!isDragging || !dragOriginRef.current || zoom <= MIN_ZOOM) return;
    e.stopPropagation();
    const maxOffset = (zoom - 1) * 320;
    const nextX = Math.max(
      -maxOffset,
      Math.min(maxOffset, e.clientX - dragOriginRef.current.startX)
    );
    const nextY = Math.max(
      -maxOffset,
      Math.min(maxOffset, e.clientY - dragOriginRef.current.startY)
    );
    setPan({ x: nextX, y: nextY });
  };

  const handleImagePointerUp = (e) => {
    if (!isDragging) return;
    e.stopPropagation();
    setIsDragging(false);
    dragOriginRef.current = null;
  };

  const handleDoubleClick = (e) => {
    e.stopPropagation();
    if (zoom > MIN_ZOOM) {
      resetZoom();
    } else {
      setZoom(2);
    }
  };

  if (typeof document === 'undefined') return null;

  const zoomPercent = Math.round(zoom * 100);

  return createPortal(
    <AnimatePresence>
      {isOpen && activePhoto && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          onTouchStart={(e) => {
            if (zoom > MIN_ZOOM) return;
            touchStartXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (zoom > MIN_ZOOM || touchStartXRef.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
            const delta = endX - touchStartXRef.current;
            touchStartXRef.current = null;
            if (Math.abs(delta) > 50 && totalPhotos > 1) {
              navigate(delta < 0 ? 1 : -1);
            }
          }}
          className="fixed inset-0 z-[9500] bg-black/90 backdrop-blur-md flex flex-col justify-between p-3 sm:p-6 select-none"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.alt || t('ui.photo_gallery', 'Photo Gallery')}
        >
          {/* Top Bar: Counter + Zoom (+/-) + Open Full + Download + Close */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between gap-2 sm:gap-3 z-30"
          >
            <div className="px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-white font-timer text-xs sm:text-sm font-bold tabular-nums shrink-0">
              {activeIndex + 1} / {totalPhotos}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Zoom Controls Pill (- | 100% | +) */}
              <div className="inline-flex items-center rounded-full bg-white/10 border border-white/15 p-0.5 text-white">
                <button
                  type="button"
                  onClick={zoomOut}
                  disabled={zoom <= MIN_ZOOM}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full hover:bg-white/15 disabled:opacity-35 disabled:hover:bg-transparent flex items-center justify-center transition-colors cursor-pointer disabled:cursor-not-allowed focus-ring"
                  aria-label="Kichraytirish (Ctrl -)"
                  title="Kichraytirish (Ctrl -)"
                >
                  <ZoomOut className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={resetZoom}
                  disabled={zoom === MIN_ZOOM}
                  className="px-1.5 sm:px-2 h-8 sm:h-9 rounded-full hover:bg-white/15 disabled:hover:bg-transparent font-timer text-[11px] sm:text-xs font-bold tabular-nums text-white/95 inline-flex items-center gap-1 transition-colors cursor-pointer disabled:cursor-default focus-ring"
                  aria-label="Asl o'lchamga qaytarish (Ctrl 0)"
                  title="Asl o'lchamga qaytarish (Ctrl 0)"
                >
                  <span>{zoomPercent}%</span>
                  {zoom > MIN_ZOOM && (
                    <RotateCcw className="w-3 h-3 text-accent hidden sm:inline" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={zoomIn}
                  disabled={zoom >= MAX_ZOOM}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full hover:bg-white/15 disabled:opacity-35 disabled:hover:bg-transparent flex items-center justify-center transition-colors cursor-pointer disabled:cursor-not-allowed focus-ring"
                  aria-label="Kattalashtirish (Ctrl +)"
                  title="Kattalashtirish (Ctrl +)"
                >
                  <ZoomIn className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <a
                href={activePhoto.src}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:flex w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white items-center justify-center transition-colors focus-ring"
                aria-label={t('gallery_page.open_full', "To'liq o'lchamda ochish")}
                title={t('gallery_page.open_full', "To'liq o'lchamda ochish")}
              >
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={() => handleDownload(activePhoto)}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer focus-ring"
                aria-label={t('gallery_page.download', 'Yuklab olish')}
                title={t('gallery_page.download', 'Yuklab olish')}
              >
                <Download className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer focus-ring"
                aria-label={t('section.close', 'Yopish')}
                title={t('section.close', 'Yopish')}
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Center Photo Stage */}
          <div
            ref={stageRef}
            className="relative flex-1 flex flex-col items-center justify-center my-3 sm:my-4 min-h-0 gap-3"
          >
            {totalPhotos > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(-1);
                  }}
                  aria-label={t('ui.prev', 'Oldingi')}
                  className="absolute left-1 sm:left-3 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/55 sm:bg-white/10 hover:bg-accent hover:text-accent-foreground border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer focus-ring"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(1);
                  }}
                  aria-label={t('ui.next', 'Keyingi')}
                  className="absolute right-1 sm:right-3 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/55 sm:bg-white/10 hover:bg-accent hover:text-accent-foreground border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer focus-ring"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </>
            )}

            <motion.div
              key={`${activeIndex}-${activePhoto.src}`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              onDoubleClick={handleDoubleClick}
              onPointerDown={handleImagePointerDown}
              onPointerMove={handleImagePointerMove}
              onPointerUp={handleImagePointerUp}
              onPointerCancel={handleImagePointerUp}
              className={`relative ${
                showThumbnails
                  ? 'max-w-[90vw] sm:max-w-5xl rounded-2xl'
                  : 'max-w-[96vw] sm:max-w-[92vw] rounded-xl sm:rounded-2xl'
              } max-h-full overflow-hidden shadow-2xl border border-white/15 bg-black flex items-center justify-center ${
                zoom > MIN_ZOOM
                  ? isDragging
                    ? 'cursor-grabbing'
                    : 'cursor-grab'
                  : 'cursor-zoom-in'
              }`}
              style={{ touchAction: zoom > MIN_ZOOM ? 'none' : 'pan-y' }}
            >
              <img
                src={activePhoto.src}
                alt={activePhoto.alt || ''}
                draggable={false}
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  transition: isDragging
                    ? 'none'
                    : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className={`${
                  showThumbnails
                    ? 'max-w-[90vw] sm:max-w-5xl max-h-[66vh] sm:max-h-[70vh]'
                    : 'max-w-[96vw] sm:max-w-[92vw] max-h-[82vh] sm:max-h-[86vh]'
                } w-auto h-auto object-contain block will-change-transform`}
              />
            </motion.div>

            {/* Optional Caption + Date Pill */}
            {(activePhoto.showCaption || activePhoto.caption) && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="flex flex-wrap items-center justify-center gap-2 text-center px-3 z-20"
              >
                {activePhoto.alt && (
                  <span className="text-xs sm:text-sm font-bold text-white/95">
                    {activePhoto.alt}
                  </span>
                )}
                {activePhoto.caption && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-accent/20 text-accent text-[11px] font-bold">
                    <CalendarDays className="w-3 h-3" aria-hidden="true" />
                    <span>{activePhoto.caption}</span>
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Bottom Thumbnail Strip */}
          {showThumbnails && totalPhotos > 1 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="z-30 flex items-center justify-center"
            >
              <div className="flex items-center gap-2 max-w-full overflow-x-auto no-scrollbar py-1.5 px-2 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                {photos.map((photo, idx) => {
                  const isCurrent = idx === activeIndex;
                  return (
                    <button
                      key={`${idx}-${photo.src}`}
                      ref={(el) => {
                        if (el) thumbRefs.current[idx] = el;
                      }}
                      type="button"
                      onClick={() => selectIndex(idx)}
                      aria-label={photo.alt || `Photo ${idx + 1}`}
                      className={`relative w-14 h-10 sm:w-16 sm:h-11 rounded-lg overflow-hidden shrink-0 transition-all cursor-pointer focus-ring ${
                        isCurrent
                          ? 'ring-2 ring-accent opacity-100 scale-105'
                          : 'opacity-45 hover:opacity-85'
                      }`}
                    >
                      <img
                        src={photo.src}
                        alt=""
                        loading="lazy"
                        className="w-full h-full object-cover object-top"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
