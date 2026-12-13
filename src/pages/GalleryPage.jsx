import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Expand,
  ExternalLink,
  Image as ImageIcon,
  RefreshCw,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { fetchGallery } from '../services/api';
import {
  GirihPattern,
  KhivaTilePattern,
  TitleOrnament,
} from '../components/DecorativePattern';

const PAGE_SIZE = 30;
const DEFAULT_ASPECT_RATIO = 16 / 9;

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

const getPaginationRange = (current, total) => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);

  if (left > 2) pages.push('ellipsis-left');
  for (let p = left; p <= right; p += 1) {
    pages.push(p);
  }
  if (right < total - 1) pages.push('ellipsis-right');
  pages.push(total);
  return pages;
};

/**
 * Google Photos / Flickr Justified Row Layout algorithm.
 * Every photo keeps its exact natural aspect ratio with zero cropping or distortion,
 * while rows align cleanly flush from left to right.
 */
const computeJustifiedRows = (photos, ratioMap, containerWidth) => {
  if (!photos.length || containerWidth <= 0) return [];

  const gap = containerWidth >= 1024 ? 16 : containerWidth >= 640 ? 12 : 10;
  const targetRowHeight =
    containerWidth >= 1200
      ? 250
      : containerWidth >= 900
        ? 220
        : containerWidth >= 640
          ? 190
          : 170;

  const rows = [];
  let currentRow = [];
  let aspectSum = 0;

  photos.forEach((photo) => {
    const rawRatio = ratioMap[photo.id] || DEFAULT_ASPECT_RATIO;
    const ratio = Math.min(Math.max(rawRatio, 0.45), 2.8);

    currentRow.push({ photo, ratio });
    aspectSum += ratio;

    const totalGaps = gap * (currentRow.length - 1);
    const naturalWidth = aspectSum * targetRowHeight + totalGaps;

    if (naturalWidth >= containerWidth) {
      const exactHeight = (containerWidth - totalGaps) / aspectSum;
      rows.push({
        items: currentRow,
        height: exactHeight,
        gap,
        justified: true,
      });
      currentRow = [];
      aspectSum = 0;
    }
  });

  if (currentRow.length > 0) {
    const totalGaps = gap * (currentRow.length - 1);
    const stretchedHeight = (containerWidth - totalGaps) / aspectSum;
    const shouldJustifyLast = stretchedHeight <= targetRowHeight * 1.28;

    rows.push({
      items: currentRow,
      height: shouldJustifyLast ? stretchedHeight : targetRowHeight,
      gap,
      justified: shouldJustifyLast,
    });
  }

  return rows;
};

const JustifiedSkeleton = () => (
  <div className="space-y-4 animate-pulse" aria-hidden="true">
    <div className="grid grid-cols-12 gap-4 h-52 sm:h-60">
      <div className="col-span-5 rounded-2xl bg-card border border-border/80" />
      <div className="col-span-3 rounded-2xl bg-card border border-border/80" />
      <div className="col-span-4 rounded-2xl bg-card border border-border/80" />
    </div>
    <div className="grid grid-cols-12 gap-4 h-52 sm:h-60">
      <div className="col-span-4 rounded-2xl bg-card border border-border/80" />
      <div className="col-span-4 rounded-2xl bg-card border border-border/80" />
      <div className="col-span-4 rounded-2xl bg-card border border-border/80" />
    </div>
    <div className="grid grid-cols-12 gap-4 h-52 sm:h-60">
      <div className="col-span-3 rounded-2xl bg-card border border-border/80" />
      <div className="col-span-5 rounded-2xl bg-card border border-border/80" />
      <div className="col-span-4 rounded-2xl bg-card border border-border/80" />
    </div>
  </div>
);

const JustifiedPhotoTile = ({
  photo,
  ratio,
  height,
  justified,
  containerWidth,
  onDetectRatio,
  onSelect,
  altText,
}) => {
  const [loaded, setLoaded] = useState(false);

  const tileStyle = justified
    ? {
        flex: `${ratio} 1 0%`,
        height: `${height}px`,
        minWidth: 0,
      }
    : {
        width: `${Math.min(containerWidth, height * ratio)}px`,
        height: `${height}px`,
      };

  return (
    <button
      type="button"
      onClick={() => onSelect(photo)}
      style={tileStyle}
      className="group relative shrink-0 rounded-2xl overflow-hidden bg-card border border-border/80 dark:border-white/10 shadow-sm hover:shadow-xl hover:shadow-black/[0.08] dark:hover:shadow-black/50 hover:border-primary/45 dark:hover:border-accent/50 transition-shadow duration-300 cursor-pointer focus-ring text-left block"
      aria-label={altText}
    >
      {!loaded && (
        <div
          className="absolute inset-0 bg-card/80 animate-pulse"
          aria-hidden="true"
        />
      )}

      <img
        src={photo.image}
        alt={altText}
        loading="lazy"
        decoding="async"
        onLoad={(e) => {
          const { naturalWidth, naturalHeight } = e.currentTarget;
          if (naturalWidth > 0 && naturalHeight > 0) {
            onDetectRatio(photo.id, naturalWidth / naturalHeight);
          }
          setLoaded(true);
        }}
        className={`w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.04] ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Hover Scrim & Expand Icon */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute bottom-3 right-3 w-9 h-9 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white flex items-center justify-center opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 shadow-lg"
        aria-hidden="true"
      >
        <Expand className="w-4 h-4" />
      </span>
    </button>
  );
};

export const GalleryPage = () => {
  const { t, i18n } = useTranslation();

  const galleryTopRef = useRef(null);
  const gridContainerRef = useRef(null);
  const thumbRefs = useRef({});
  const touchStartXRef = useRef(null);

  const [containerWidth, setContainerWidth] = useState(0);
  const [photos, setPhotos] = useState([]);
  const [ratioMap, setRatioMap] = useState({});
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryToken, setRetryToken] = useState(0);
  const [activePhotoId, setActivePhotoId] = useState(null);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil((totalCount || photos.length) / PAGE_SIZE)),
    [totalCount, photos.length]
  );

  // Measure gallery container width for pixel-accurate justified rows
  useEffect(() => {
    const el = gridContainerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const nextWidth = Math.floor(el.getBoundingClientRect().width);
      if (nextWidth > 0) setContainerWidth(nextWidth);
    };

    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateWidth);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const handleDetectRatio = useCallback((id, ratio) => {
    setRatioMap((prev) => {
      if (prev[id] && Math.abs(prev[id] - ratio) < 0.01) return prev;
      return { ...prev, [id]: ratio };
    });
  }, []);

  // Fetch a specific page (20 photos per page)
  const loadPage = useCallback(
    async (pageNumber, signal) => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchGallery({
          lang: i18n.language,
          page: pageNumber,
          limit: PAGE_SIZE,
          signal,
        });
        const items = Array.isArray(data?.items)
          ? data.items.filter((item) => item?.image)
          : [];
        setPhotos(items);
        setTotalCount(Number(data?.length) || items.length);
        setCurrentPage(pageNumber);
      } catch (err) {
        if (err?.name === 'AbortError') return;
        setError(err?.message || 'Failed to load gallery');
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [i18n.language]
  );

  // Initial load & retry
  useEffect(() => {
    const controller = new AbortController();
    loadPage(currentPage, controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [retryToken]);

  const handleSelectPage = (targetPage) => {
    if (
      targetPage < 1 ||
      targetPage > totalPages ||
      (targetPage === currentPage && !error)
    ) {
      return;
    }
    setActivePhotoId(null);
    loadPage(targetPage);
    galleryTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const justifiedRows = useMemo(
    () => computeJustifiedRows(photos, ratioMap, containerWidth),
    [photos, ratioMap, containerWidth]
  );

  // Lightbox state helpers
  const activeIndex = useMemo(
    () => photos.findIndex((p) => p.id === activePhotoId),
    [photos, activePhotoId]
  );
  const activePhoto = activeIndex >= 0 ? photos[activeIndex] : null;

  const handleNavigateLightbox = useCallback(
    (dir) => {
      if (!photos.length || activeIndex < 0) return;
      const nextIdx = (activeIndex + dir + photos.length) % photos.length;
      setActivePhotoId(photos[nextIdx].id);
    },
    [photos, activeIndex]
  );

  useEffect(() => {
    if (!activePhoto) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActivePhotoId(null);
      } else if (e.key === 'ArrowRight') {
        handleNavigateLightbox(1);
      } else if (e.key === 'ArrowLeft') {
        handleNavigateLightbox(-1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activePhoto, handleNavigateLightbox]);

  useEffect(() => {
    if (!activePhoto) return;
    const node = thumbRefs.current[activePhoto.id];
    node?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [activePhoto]);

  const handleDownloadPhoto = async (photo) => {
    if (!photo?.image) return;
    try {
      const response = await fetch(photo.image);
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = `qovun-sayli-${photo.id}.jpg`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      window.open(photo.image, '_blank', 'noopener,noreferrer');
    }
  };

  const paginationItems = useMemo(
    () => getPaginationRange(currentPage, totalPages),
    [currentPage, totalPages]
  );

  return (
    <>
      <div className="relative overflow-hidden min-h-[75vh]">
        {/* Layered Khiva Ornamental Background */}
        <div
          className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
          aria-hidden="true"
        >
          <KhivaTilePattern
            id="gallery-page-tile-full"
            fullBleed
            className="absolute inset-0 w-full h-full text-primary dark:text-accent opacity-[0.045] dark:opacity-[0.06]"
          />
          <GirihPattern
            id="gallery-page-girih-1"
            className="absolute -top-16 -right-24 w-[420px] h-[420px] opacity-[0.17] dark:opacity-[0.34]"
          />
          <KhivaTilePattern
            id="gallery-page-tile-1"
            className="absolute top-[16%] -left-24 w-[360px] h-[360px] text-primary dark:text-accent opacity-[0.15] dark:opacity-[0.22]"
          />
          <GirihPattern
            id="gallery-page-girih-2"
            className="absolute top-[52%] -right-24 w-[420px] h-[420px] opacity-[0.15] dark:opacity-[0.32]"
          />
          <GirihPattern
            id="gallery-page-girih-3"
            className="absolute -bottom-24 -left-20 w-[380px] h-[380px] opacity-[0.15] dark:opacity-[0.30]"
          />
          <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[500px] h-[420px] bg-accent/10 dark:bg-accent/[0.05] rounded-full blur-[150px]" />
        </div>

        <div className="container max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-20 space-y-6 sm:space-y-8 relative z-10">
          {/* Page Header */}
          <motion.header
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="text-center max-w-4xl mx-auto space-y-4"
          >
            <div className="flex items-center justify-center gap-3 sm:gap-4">
              <TitleOrnament
                side="left"
                className="w-12 sm:w-24 lg:w-28 h-5 sm:h-6 text-primary/80 dark:text-accent/85 shrink-0"
              />
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-content leading-tight">
                {t('gallery_page.title', t('navlinks.gallery'))}
              </h1>
              <TitleOrnament
                side="right"
                className="w-12 sm:w-24 lg:w-28 h-5 sm:h-6 text-primary/80 dark:text-accent/85 shrink-0"
              />
            </div>

            <p className="text-base sm:text-lg text-muted leading-relaxed max-w-2xl mx-auto">
              {t('gallery_page.subtitle', t('section.gallery_subtitle'))}
            </p>
          </motion.header>

          {/* Gallery Content Anchor */}
          <div ref={galleryTopRef} className="scroll-mt-28 space-y-3.5">
            {/* Minimal borderless stats line */}
            {!loading && !error && photos.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs font-medium text-muted">
                <span>
                  {t('gallery_page.showing_count', {
                    shown: photos.length,
                    total: totalCount || photos.length,
                  })}
                </span>

                {totalPages > 1 && (
                  <span className="font-timer tabular-nums text-muted/85">
                    {t('gallery_page.page_indicator', {
                      page: currentPage,
                      totalPages,
                    })}
                  </span>
                )}
              </div>
            )}

            {/* Measured Gallery Surface */}
            <div ref={gridContainerRef} className="w-full">
              {loading ? (
                <JustifiedSkeleton />
              ) : error && photos.length === 0 ? (
                <div className="max-w-lg mx-auto rounded-3xl bg-card border border-border p-8 sm:p-10 text-center space-y-4 shadow-sm">
                  <div className="w-12 h-12 rounded-2xl bg-urgent/10 text-urgent mx-auto flex items-center justify-center">
                    <ImageIcon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <p className="text-sm sm:text-base text-muted">
                    {t('section.gallery_error')}
                  </p>
                  <button
                    type="button"
                    onClick={() => setRetryToken((c) => c + 1)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-accent hover:bg-accent-hover text-accent-foreground text-sm font-bold transition-colors cursor-pointer focus-ring"
                  >
                    <RefreshCw className="w-4 h-4" aria-hidden="true" />
                    <span>{t('ui.retry')}</span>
                  </button>
                </div>
              ) : photos.length === 0 ? (
                <div className="max-w-lg mx-auto rounded-3xl bg-card border border-border p-10 text-center space-y-3 shadow-sm">
                  <ImageIcon className="w-10 h-10 text-muted/60 mx-auto" aria-hidden="true" />
                  <p className="text-sm sm:text-base text-muted">
                    {t('gallery_page.empty')}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col" style={{ gap: `${justifiedRows[0]?.gap ?? 14}px` }}>
                  {justifiedRows.map((row, rowIdx) => (
                    <div
                      key={rowIdx}
                      className="flex items-stretch"
                      style={{ gap: `${row.gap}px` }}
                    >
                      {row.items.map(({ photo, ratio }) => (
                        <JustifiedPhotoTile
                          key={photo.id}
                          photo={photo}
                          ratio={ratio}
                          height={row.height}
                          justified={row.justified}
                          containerWidth={containerWidth}
                          onDetectRatio={handleDetectRatio}
                          onSelect={(item) => setActivePhotoId(item.id)}
                          altText={t('gallery_page.photo_alt', { id: photo.id })}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Numbered Page Navigation */}
            {!loading && photos.length > 0 && totalPages > 1 && (
              <div className="pt-6 flex justify-center">
                <nav
                  aria-label="Pagination"
                  className="inline-flex flex-wrap items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    onClick={() => handleSelectPage(currentPage - 1)}
                    disabled={currentPage <= 1}
                    aria-label={t('ui.prev')}
                    className="w-10 h-10 rounded-xl bg-card/90 border border-border/80 shadow-sm flex items-center justify-center text-content hover:border-accent/60 hover:bg-card disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer focus-ring"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>

                  {paginationItems.map((entry) => {
                    if (typeof entry !== 'number') {
                      return (
                        <span
                          key={entry}
                          className="w-8 h-10 flex items-center justify-center text-xs font-bold text-muted select-none"
                          aria-hidden="true"
                        >
                          …
                        </span>
                      );
                    }

                    const isActive = entry === currentPage;
                    return (
                      <button
                        key={entry}
                        type="button"
                        onClick={() => handleSelectPage(entry)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`min-w-[40px] h-10 px-3 rounded-xl text-xs sm:text-sm font-bold font-timer tabular-nums transition-all cursor-pointer focus-ring ${
                          isActive
                            ? 'bg-accent text-accent-foreground border border-accent shadow-md'
                            : 'bg-card/90 border border-border/80 shadow-sm text-content/85 hover:border-accent/60 hover:bg-card hover:text-content'
                        }`}
                      >
                        {entry}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => handleSelectPage(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    aria-label={t('ui.next')}
                    className="w-10 h-10 rounded-xl bg-card/90 border border-border/80 shadow-sm flex items-center justify-center text-content hover:border-accent/60 hover:bg-card disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer focus-ring"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </nav>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Enhanced Lightbox Modal with Thumbnail Strip & Download */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActivePhotoId(null)}
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartXRef.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
              const delta = endX - touchStartXRef.current;
              touchStartXRef.current = null;
              if (Math.abs(delta) > 50) {
                handleNavigateLightbox(delta < 0 ? 1 : -1);
              }
            }}
            className="fixed inset-0 z-[1000] bg-black/90 backdrop-blur-md flex flex-col justify-between p-3 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={t('gallery_page.title', t('navlinks.gallery'))}
          >
            {/* Top Bar */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-between gap-3 z-20"
            >
              <div className="px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-white font-timer text-xs sm:text-sm font-bold tabular-nums">
                {activeIndex + 1} / {photos.length}
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={activePhoto.image}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors focus-ring"
                  aria-label={t('gallery_page.open_full')}
                  title={t('gallery_page.open_full')}
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => handleDownloadPhoto(activePhoto)}
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer focus-ring"
                  aria-label={t('gallery_page.download')}
                  title={t('gallery_page.download')}
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => setActivePhotoId(null)}
                  className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer focus-ring"
                  aria-label={t('section.close')}
                  title={t('section.close')}
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Center Photo Stage */}
            <div className="relative flex-1 flex items-center justify-center my-3 sm:my-4 min-h-0">
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNavigateLightbox(-1);
                    }}
                    aria-label={t('ui.prev')}
                    className="absolute left-1 sm:left-3 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/50 sm:bg-white/10 hover:bg-accent hover:text-accent-foreground border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer focus-ring"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNavigateLightbox(1);
                    }}
                    aria-label={t('ui.next')}
                    className="absolute right-1 sm:right-3 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/50 sm:bg-white/10 hover:bg-accent hover:text-accent-foreground border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer focus-ring"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </>
              )}

              <motion.div
                key={activePhoto.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-[90vw] sm:max-w-5xl max-h-full rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-black flex items-center justify-center"
              >
                <img
                  src={activePhoto.image}
                  alt={t('gallery_page.photo_alt', { id: activePhoto.id })}
                  className="max-w-[90vw] sm:max-w-5xl max-h-[70vh] sm:max-h-[74vh] w-auto h-auto object-contain block"
                />
              </motion.div>
            </div>

            {/* Bottom Thumbnail Strip */}
            {photos.length > 1 && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="z-20 flex items-center justify-center"
              >
                <div className="flex items-center gap-2 max-w-full overflow-x-auto no-scrollbar py-1.5 px-2 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                  {photos.map((photo) => {
                    const isCurrent = photo.id === activePhoto.id;
                    return (
                      <button
                        key={photo.id}
                        ref={(el) => {
                          if (el) thumbRefs.current[photo.id] = el;
                        }}
                        type="button"
                        onClick={() => setActivePhotoId(photo.id)}
                        aria-label={t('gallery_page.photo_alt', { id: photo.id })}
                        className={`relative w-14 h-10 sm:w-16 sm:h-11 rounded-lg overflow-hidden shrink-0 transition-all cursor-pointer focus-ring ${
                          isCurrent
                            ? 'ring-2 ring-accent opacity-100 scale-105'
                            : 'opacity-45 hover:opacity-85'
                        }`}
                      >
                        <img
                          src={photo.image}
                          alt=""
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
