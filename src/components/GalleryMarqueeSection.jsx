import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  RefreshCw,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { fetchGallery } from '../services/api';
import { TitleOrnament } from './DecorativePattern';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

const GallerySkeletonRow = () => (
  <div className="flex gap-4 sm:gap-5 px-4 sm:px-6 overflow-hidden animate-pulse">
    {[0, 1, 2, 3, 4].map((idx) => (
      <div
        key={idx}
        className="w-[260px] sm:w-[320px] lg:w-[370px] aspect-[16/10] rounded-2xl sm:rounded-[22px] bg-card border border-border/80 shrink-0"
      />
    ))}
  </div>
);

const MarqueeRow = ({ items, direction = 'left', onSelectPhoto }) => {
  if (!items.length) return null;

  const trackClass =
    direction === 'left'
      ? 'gallery-marquee-track-left'
      : 'gallery-marquee-track-right';

  return (
    <div
      className="gallery-marquee-row relative w-full overflow-hidden py-1"
      style={{
        maskImage:
          'linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)',
      }}
    >
      <div className={`flex w-max ${trackClass}`}>
        {[0, 1].map((dupIdx) => (
          <div
            key={dupIdx}
            className="flex shrink-0 gap-4 sm:gap-5 pr-4 sm:pr-5"
            aria-hidden={dupIdx === 1 ? 'true' : undefined}
          >
            {items.map((item) => (
              <button
                key={`${dupIdx}-${item.id}`}
                type="button"
                tabIndex={dupIdx === 1 ? -1 : 0}
                onClick={() => onSelectPhoto(item)}
                className="group/card relative w-[250px] sm:w-[315px] lg:w-[365px] aspect-[16/10] rounded-2xl sm:rounded-[22px] overflow-hidden bg-card border border-border/80 dark:border-white/10 shadow-md shadow-black/[0.06] dark:shadow-black/35 shrink-0 cursor-pointer focus-ring transition-all duration-300 hover:border-primary/50 dark:hover:border-accent/50 hover:shadow-xl"
                aria-label={`Qovun Sayli gallery photo #${item.id}`}
              >
                <img
                  src={item.image}
                  alt={`Qovun Sayli festival #${item.id}`}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover/card:scale-[1.06]"
                />

                {/* Subtle bottom gradient + expand badge on hover */}
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-300"
                  aria-hidden="true"
                />
                <span
                  className="pointer-events-none absolute bottom-3 right-3 w-8 h-8 rounded-full bg-black/55 backdrop-blur-md border border-white/20 text-white flex items-center justify-center opacity-0 translate-y-1 group-hover/card:opacity-100 group-hover/card:translate-y-0 transition-all duration-300"
                  aria-hidden="true"
                >
                  <Expand className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const GalleryMarqueeSection = ({ onInitialLoad }) => {
  const { t, i18n } = useTranslation();
  const [row1, setRow1] = useState([]);
  const [row2, setRow2] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [activePhotoId, setActivePhotoId] = useState(null);
  const onInitialLoadRef = useRef(onInitialLoad);
  onInitialLoadRef.current = onInitialLoad;

  const allPhotos = useMemo(() => [...row1, ...row2], [row1, row2]);
  const activeIndex = useMemo(
    () => allPhotos.findIndex((p) => p.id === activePhotoId),
    [allPhotos, activePhotoId]
  );
  const activePhoto = activeIndex >= 0 ? allPhotos[activeIndex] : null;

  const loadGallery = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      let loadedImages = [];
      try {
        // Fetch Page 1 (10 photos) and Page 2 (10 photos) separately in parallel
        const [page1Data, page2Data] = await Promise.all([
          fetchGallery({ lang: i18n.language, page: 1, limit: 10, signal }),
          fetchGallery({ lang: i18n.language, page: 2, limit: 10, signal }),
        ]);

        const items1 = Array.isArray(page1Data?.items)
          ? page1Data.items.filter((item) => item?.image)
          : [];
        const items2 = Array.isArray(page2Data?.items)
          ? page2Data.items.filter((item) => item?.image)
          : [];

        setRow1(items1);
        setRow2(items2);
        setTotalCount(Number(page1Data?.length) || items1.length + items2.length);
        loadedImages = [...items1.slice(0, 4), ...items2.slice(0, 4)]
          .map((item) => item.image)
          .filter(Boolean);
      } catch (err) {
        if (err?.name === 'AbortError') return;
        setError(err?.message || 'Failed to load gallery');
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
          onInitialLoadRef.current?.(loadedImages);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [retryCount]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadGallery(controller.signal);
    return () => controller.abort();
  }, [loadGallery]);

  useEffect(() => {
    if (!activePhoto) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActivePhotoId(null);
      } else if (e.key === 'ArrowRight' && allPhotos.length > 1) {
        const nextIdx = (activeIndex + 1) % allPhotos.length;
        setActivePhotoId(allPhotos[nextIdx].id);
      } else if (e.key === 'ArrowLeft' && allPhotos.length > 1) {
        const prevIdx = (activeIndex - 1 + allPhotos.length) % allPhotos.length;
        setActivePhotoId(allPhotos[prevIdx].id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activePhoto, activeIndex, allPhotos]);

  const handleNavigate = (dir) => {
    if (!allPhotos.length || activeIndex < 0) return;
    const nextIdx = (activeIndex + dir + allPhotos.length) % allPhotos.length;
    setActivePhotoId(allPhotos[nextIdx].id);
  };

  return (
    <>
      <section
        id="gallery-marquee"
        className="relative py-16 sm:py-24 bg-body text-content overflow-hidden"
      >
        {/* Subtle top transition divider from NewsSection */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0"
          aria-hidden="true"
        >
          <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />
        </div>

        {/* Soft ambient glows */}
        <div
          className="pointer-events-none absolute top-1/3 -left-24 w-80 h-80 bg-primary/10 rounded-full blur-[140px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-1/4 -right-24 w-80 h-80 bg-accent/15 dark:bg-accent/10 rounded-full blur-[140px]"
          aria-hidden="true"
        />

        {/* Section Header */}
        <div className="container max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <motion.div
            className="text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-3"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <div className="inline-flex items-center justify-center gap-3 sm:gap-4">
              <TitleOrnament
                side="left"
                className="w-16 sm:w-28 lg:w-32 h-5 sm:h-6 lg:h-7 text-primary/80 dark:text-accent/85"
              />
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-content leading-tight">
                {t('ui.photo_gallery', 'Photo Gallery')}
              </h2>
              <TitleOrnament
                side="right"
                className="w-16 sm:w-28 lg:w-32 h-5 sm:h-6 lg:h-7 text-primary/80 dark:text-accent/85"
              />
            </div>

            <p className="text-sm sm:text-base lg:text-lg text-muted leading-relaxed max-w-2xl mx-auto">
              {t(
                'section.gallery_subtitle',
                'Live photo highlights from festival pavilions, sweet Khorezm melon displays, and unforgettable celebrations.'
              )}
            </p>
          </motion.div>
        </div>

        {/* Full-Bleed 2-Row Counter-Scrolling Photo Marquee */}
        <div className="relative z-10 space-y-4 sm:space-y-5">
          {loading ? (
            <>
              <GallerySkeletonRow />
              <GallerySkeletonRow />
            </>
          ) : error && allPhotos.length === 0 ? (
            <div className="container max-w-xl mx-auto px-4">
              <div className="rounded-2xl bg-card border border-border p-8 text-center space-y-4">
                <p className="text-sm text-muted">
                  {t('section.gallery_error', 'Unable to load gallery photos right now.')}
                </p>
                <button
                  type="button"
                  onClick={() => setRetryCount((c) => c + 1)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-xs font-bold hover:bg-primary-hover transition-colors cursor-pointer focus-ring"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('ui.retry', 'Try again')}</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Row 1 — Page 1 (10 photos) scrolling Left */}
              <MarqueeRow
                items={row1}
                direction="left"
                onSelectPhoto={(photo) => setActivePhotoId(photo.id)}
              />

              {/* Row 2 — Page 2 (10 photos) scrolling Right */}
              <MarqueeRow
                items={row2.length ? row2 : row1}
                direction="right"
                onSelectPhoto={(photo) => setActivePhotoId(photo.id)}
              />
            </>
          )}
        </div>

        {/* Bottom CTA Button to Full Gallery */}
        {!loading && allPhotos.length > 0 && (
          <motion.div
            variants={fadeUp}
            custom={0.12}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="container max-w-7xl mx-auto px-4 sm:px-6 mt-10 sm:mt-12 flex justify-center relative z-10"
          >
            <Link
              to="/gallery"
              className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-card hover:bg-accent border border-border hover:border-accent text-content hover:text-accent-foreground font-extrabold text-sm shadow-sm hover:shadow-lg hover:shadow-accent/20 transition-all duration-200 focus-ring"
            >
              <span>{t('section.view_gallery', 'Explore Full Gallery')}</span>
              {totalCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-primary/10 group-hover:bg-black/15 text-primary group-hover:text-accent-foreground font-mono text-xs font-bold transition-colors">
                  {totalCount}+
                </span>
              )}
              <ArrowRight
                className="w-4 h-4 stroke-[2.5] transition-transform duration-300 ease-out group-hover:-rotate-45"
                aria-hidden="true"
              />
            </Link>
          </motion.div>
        )}
      </section>

      {/* Lightbox Modal for Full-Resolution Photo Viewing */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActivePhotoId(null)}
            className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={t('ui.photo_gallery', 'Photo Gallery')}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setActivePhotoId(null)}
              aria-label={t('section.close', 'Close')}
              className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer focus-ring"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            {/* Photo Counter */}
            <div className="absolute top-5 left-5 sm:top-7 sm:left-7 z-20 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-white font-mono text-xs font-bold">
              {activeIndex + 1} / {allPhotos.length}
            </div>

            {/* Prev / Next Navigation */}
            {allPhotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNavigate(-1);
                  }}
                  aria-label={t('ui.prev', 'Previous')}
                  className="absolute left-3 sm:left-6 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-accent hover:text-[#14180F] border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer focus-ring"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNavigate(1);
                  }}
                  aria-label={t('ui.next', 'Next')}
                  className="absolute right-3 sm:right-6 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-accent hover:text-[#14180F] border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer focus-ring"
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
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl max-h-[82vh] rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-black"
            >
              <img
                src={activePhoto.image}
                alt={`Qovun Sayli festival #${activePhoto.id}`}
                className="max-w-full max-h-[82vh] w-auto h-auto object-contain block"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
