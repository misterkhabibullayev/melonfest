import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  MapPin,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { siteConfig } from '../config/siteConfig';
import { fetchGallery } from '../services/api';
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap';
import { HEADER_SURFACE_EVENT } from './Header';

const GalleryLightbox = ({ photos, activeIndex, onClose, onNavigate }) => {
  const { t } = useTranslation();
  const modalRef = useRef(null);
  const isOpen = activeIndex !== null && Boolean(photos[activeIndex]);

  useDialogFocusTrap(isOpen, modalRef, { onClose });

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'ArrowRight') {
        onNavigate((activeIndex + 1) % photos.length);
      } else if (e.key === 'ArrowLeft') {
        onNavigate((activeIndex - 1 + photos.length) % photos.length);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, activeIndex, photos.length, onNavigate]);

  if (!isOpen) return null;

  const current = photos[activeIndex];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={t('navlinks.gallery')}
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#051216]/90 backdrop-blur-md"
        aria-hidden="true"
      />

      <div
        ref={modalRef}
        className="relative z-10 flex w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#F5C962]/30 bg-[#0A1A1F] text-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-5">
          <span className="text-xs sm:text-sm font-semibold tabular-nums text-[#F5C962]">
            {String(activeIndex + 1).padStart(2, '0')} /{' '}
            {String(photos.length).padStart(2, '0')}
          </span>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('section.close')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="relative flex items-center justify-center bg-black/90">
          <img
            src={current.image}
            alt={`Qovun Sayli #${current.id}`}
            className="max-h-[76vh] w-full object-contain"
          />

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  onNavigate((activeIndex - 1 + photos.length) % photos.length)
                }
                aria-label={t('ui.prev')}
                className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#06181D]/70 text-white backdrop-blur-sm transition-colors hover:border-[#F5C962] hover:text-[#F5C962]"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate((activeIndex + 1) % photos.length)}
                aria-label={t('ui.next')}
                className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#06181D]/70 text-white backdrop-blur-sm transition-colors hover:border-[#F5C962] hover:text-[#F5C962]"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export const AboutGalleryShowcase = () => {
  const { t, i18n } = useTranslation();
  const prefersReducedMotion = useReducedMotion();

  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [activePhotoNumber, setActivePhotoNumber] = useState(1);
  const [photoBgVisible, setPhotoBgVisible] = useState(true);

  const trackRef = useRef(null);
  const railRef = useRef(null);
  const [maxShiftX, setMaxShiftX] = useState(0);

  const loadGallery = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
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

        setPhotos([...items1, ...items2].slice(0, 20));
      } catch (err) {
        if (err?.name === 'AbortError') return;
        setError(err || new Error('Gallery load failed'));
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [i18n.language, retryCount]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadGallery(controller.signal);
    return () => controller.abort();
  }, [loadGallery]);

  useLayoutEffect(() => {
    const railEl = railRef.current;
    if (!railEl) return undefined;

    const measure = () => {
      const containerWidth = railEl.parentElement?.clientWidth || window.innerWidth;
      const totalWidth = railEl.scrollWidth;
      setMaxShiftX(Math.max(0, totalWidth - containerWidth));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(railEl);
    if (railEl.parentElement) {
      ro.observe(railEl.parentElement);
    }
    window.addEventListener('resize', measure);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [photos.length, loading]);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  // =========================================================================
  // UNIFIED SINGLE-BACKGROUND TIMELINE (0.00 -> 1.00):
  //   0.00 - 0.10 : Phase 1 (Left About text + Right framed about2.webp)
  //   0.06 - 0.21 : Photo expands seamlessly via clip-path into full-screen bg
  //   0.20 - 0.38 : Phase 2 (3000+ heritage + info3 + 4-col stats on full bg)
  //   0.38 - 0.45 : Phase 2 exits smoothly (SINGLE background stays locked!)
  //   0.45 - 0.88 : Phase 3 (Gallery enters on SAME bg + 20 photos scroll across)
  //   0.85 - 0.97 : SINGLE background photo fades smoothly back to Light/Dark canvas
  // =========================================================================

  const photoClipPath = useTransform(
    scrollYProgress,
    [0, 0.05, 0.21],
    [
      'inset(18% 4% 8% 52% round 20px)',
      'inset(18% 4% 8% 52% round 20px)',
      'inset(0% 0% 0% 0% round 0px)',
    ]
  );
  const photoScale = useTransform(scrollYProgress, [0, 0.22], [1.05, 1]);
  const sheetTopRadius = useTransform(scrollYProgress, [0, 0.07], [44, 0]);
  const singleBgOpacity = useTransform(scrollYProgress, [0, 0.85, 0.97], [1, 1, 0]);
  const scrimOpacity = useTransform(scrollYProgress, [0, 0.14, 0.23], [0.22, 0.45, 0.88]);
  const initialCaptionOpacity = useTransform(scrollYProgress, [0, 0.09], [1, 0]);

  // Phase 1: Left About editorial
  const phase1Opacity = useTransform(scrollYProgress, [0, 0.08, 0.15], [1, 1, 0]);
  const phase1Y = useTransform(scrollYProgress, [0.07, 0.16], [0, -36]);
  const phase1PointerEvents = useTransform(scrollYProgress, (v) =>
    v > 0.14 ? 'none' : 'auto'
  );

  // Phase 2: Full-background heritage + stats
  const phase2Opacity = useTransform(
    scrollYProgress,
    [0.19, 0.26, 0.37, 0.44],
    [0, 1, 1, 0]
  );
  const phase2Y = useTransform(
    scrollYProgress,
    [0.19, 0.26, 0.37, 0.44],
    [34, 0, 0, -34]
  );
  const phase2PointerEvents = useTransform(scrollYProgress, (v) =>
    v >= 0.21 && v <= 0.42 ? 'auto' : 'none'
  );

  // Phase 3: Single-row 20-photo horizontal gallery on the EXACT SAME background
  const phase3Opacity = useTransform(scrollYProgress, [0.43, 0.49, 1], [0, 1, 1]);
  const phase3Y = useTransform(scrollYProgress, [0.43, 0.49], [36, 0]);
  const phase3PointerEvents = useTransform(scrollYProgress, (v) =>
    v >= 0.45 ? 'auto' : 'none'
  );

  const railX = useTransform(scrollYProgress, [0.49, 0.9], [0, -maxShiftX]);
  const progressScaleX = useTransform(scrollYProgress, [0.49, 0.9], [0.05, 1]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const count = photos.length || 20;
    const normalized = Math.min(1, Math.max(0, (latest - 0.49) / 0.41));
    const idx = Math.min(count, Math.max(1, Math.round(normalized * (count - 1)) + 1));
    setActivePhotoNumber(idx);
    setPhotoBgVisible(latest < 0.91);

    // Notify fixed Header whether the expanded photo or normal Light/Dark canvas is behind it
    const mode = latest >= 0.16 && latest < 0.91 ? 'photo' : 'canvas';
    window.dispatchEvent(
      new CustomEvent(HEADER_SURFACE_EVENT, { detail: { mode } })
    );
  });

  const rawHighlights = t('about.highlights', { returnObjects: true });
  const highlights = Array.isArray(rawHighlights) ? rawHighlights : [];
  const totalDisplay = photos.length || 20;

  // Gallery text smoothly adapts from white-over-photo to Light/Dark canvas ink as bg photo fades out
  const headingTone = photoBgVisible
    ? 'text-[#FAF8F3]'
    : 'text-[#13262A] dark:text-[#FAF8F3]';
  const subtitleTone = photoBgVisible
    ? 'text-[#DCEAEA]'
    : 'text-[#2E4A50] dark:text-[#C8DDDD]';
  const counterTone = photoBgVisible
    ? 'text-[#F5C962]'
    : 'text-[#C88312] dark:text-[#F5C962]';
  const trackBgTone = photoBgVisible
    ? 'bg-white/20'
    : 'bg-[#13262A]/15 dark:bg-white/20';
  const secondaryBtnTone = photoBgVisible
    ? 'border-[#F5C962]/55 bg-[#06181D]/50 text-white hover:border-[#F5C962] hover:bg-[#EAB343]/20'
    : 'border-[#13262A]/20 dark:border-[#F5C962]/55 bg-white/80 dark:bg-[#0A1F25]/60 text-[#13262A] dark:text-white hover:border-[#EAB343]';

  return (
    <>
      <section
        id="about"
        aria-labelledby="about-section-heading"
        className="relative z-20 rounded-t-[32px] sm:rounded-t-[44px] bg-[#FAF8F3] dark:bg-[#06181D] text-[#13262A] dark:text-white shadow-[0_-24px_60px_rgba(6,24,29,0.45)] transition-colors duration-300"
      >
        {/* DESKTOP: Single Sticky Viewport & Single Background Photo Across About + Gallery */}
        {!prefersReducedMotion && (
          <div ref={trackRef} className="relative hidden lg:block h-[600vh]">
            {/* Anchor point for #gallery navigation */}
            <div
              id="gallery"
              aria-hidden="true"
              className="pointer-events-none absolute top-[49%] h-px w-px"
            />

            <motion.div
              style={{
                borderTopLeftRadius: sheetTopRadius,
                borderTopRightRadius: sheetTopRadius,
              }}
              className="sticky top-0 h-screen w-full overflow-hidden bg-[#FAF8F3] dark:bg-[#06181D] transition-colors duration-300"
            >
              {/* ONE SINGLE BACKGROUND PHOTO (Expands from right card -> stays fixed for Stats & Gallery -> fades out at the end) */}
              <motion.div
                style={{
                  clipPath: photoClipPath,
                  opacity: singleBgOpacity,
                }}
                className="absolute inset-0 z-10 will-change-[clip-path,opacity]"
              >
                <motion.div
                  style={{ scale: photoScale }}
                  className="h-full w-full will-change-transform"
                >
                  <picture>
                    <source srcSet="/media/about2.webp" type="image/webp" />
                    <img
                      src="/media/about2.jpg"
                      alt={t('about.photo_pavilions_caption')}
                      className="h-full w-full object-cover object-center"
                    />
                  </picture>
                </motion.div>

                {/* Directional Atmospheric Scrim (includes top header contrast band when expanded) */}
                <motion.div
                  aria-hidden="true"
                  style={{ opacity: scrimOpacity }}
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#06181D]/84 via-[#06181D]/38 to-transparent"
                />
                <motion.div
                  aria-hidden="true"
                  style={{ opacity: scrimOpacity }}
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#06181D]/80 via-transparent to-[#06181D]/86"
                />

                {/* Subtle Photo Caption Visible in Initial Right-Framed State */}
                <motion.div
                  style={{ opacity: initialCaptionOpacity }}
                  className="pointer-events-none absolute bottom-[10%] left-[54%] right-[6%] z-10 flex items-end justify-between gap-4"
                >
                  <div>
                    <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5C962] drop-shadow-sm">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rotate-45 bg-[#EAB343]"
                      />
                      <span>{t('about.photo_pavilions_badge')}</span>
                    </p>
                    <p className="mt-1 font-display text-2xl font-bold text-[#FAF8F3] drop-shadow-sm">
                      {t('about.photo_pavilions_caption')}
                    </p>
                  </div>
                </motion.div>
              </motion.div>

              {/* PHASE 1: Left About Editorial Content (Light & Dark Adaptive, cleared below fixed Header) */}
              <motion.div
                style={{
                  opacity: phase1Opacity,
                  y: phase1Y,
                  pointerEvents: phase1PointerEvents,
                }}
                className="relative z-20 mx-auto flex h-full max-w-7xl items-center px-6 pt-[124px] pb-6"
              >
                <div className="w-[46%] pr-6">
                  <h2
                    id="about-section-heading"
                    className="font-display text-4xl xl:text-[54px] font-bold leading-[1.08] tracking-[-0.02em] text-[#13262A] dark:text-[#FAF8F3] text-balance"
                  >
                    {t('navlinks.about')}
                  </h2>

                  <div
                    aria-hidden="true"
                    className="mt-5 h-[3px] w-16 rounded-full bg-[#EAB343]"
                  />

                  <p className="mt-5 text-base xl:text-lg font-medium leading-relaxed text-[#13262A] dark:text-[#E8F1F1]">
                    {t('about.subtitle')}
                  </p>

                  <p className="mt-4 text-sm xl:text-[15px] leading-[1.75] text-[#2E4A50] dark:text-[#C8DDDD]">
                    {t('about.info1')}
                  </p>

                  {highlights.length > 0 && (
                    <ul className="mt-6 space-y-2.5 border-t border-[#D6DEDC] dark:border-[#F5C962]/25 pt-5">
                      {highlights.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-[13.5px] font-medium text-[#13262A] dark:text-white/90"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#EAB343]"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <Link
                      to="/about"
                      title={t('about.read_more_title')}
                      className="btn-brand-primary inline-flex h-12 items-center gap-2.5 rounded-full px-6 text-sm font-semibold"
                    >
                      <span>{t('about.read_more')}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>

                    <a
                      href={siteConfig.arda_khiva_map_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={t('header.open_map')}
                      className="inline-flex h-12 items-center gap-2 rounded-full border border-[#13262A]/20 dark:border-[#F5C962]/50 bg-white/80 dark:bg-[#0A1F25]/60 px-5 text-sm font-medium text-[#13262A] dark:text-white transition-colors hover:border-[#EAB343] hover:bg-[#EAB343]/15"
                    >
                      <MapPin
                        className="h-4 w-4 shrink-0 text-[#C88312] dark:text-[#F5C962]"
                        aria-hidden="true"
                      />
                      <span>{t('contact.address_detail')}</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0 text-[#C88312] dark:text-[#F5C962]"
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                </div>
              </motion.div>

              {/* PHASE 2: Compact Heritage & 4-Column Stats Over Full Expanded Background */}
              <motion.div
                style={{
                  opacity: phase2Opacity,
                  y: phase2Y,
                  pointerEvents: phase2PointerEvents,
                }}
                className="absolute inset-0 z-30 mx-auto flex max-w-7xl flex-col justify-between px-6 pt-[132px] pb-10 xl:pb-12 text-white"
              >
                <div />

                <div className="max-w-xl">
                  <div className="inline-flex items-baseline gap-2.5">
                    <span className="font-display text-4xl xl:text-5xl font-bold leading-none tracking-[-0.02em] text-[#F5C962] tabular-nums">
                      3000+
                    </span>
                    <span className="text-xs xl:text-sm font-semibold uppercase tracking-[0.14em] text-white/90">
                      {t('about.heritage_label')}
                    </span>
                  </div>

                  <div
                    aria-hidden="true"
                    className="mt-4 h-[2.5px] w-14 rounded-full bg-[#EAB343]"
                  />

                  <p className="mt-4 font-display text-lg xl:text-[22px] font-bold leading-[1.42] text-[#FAF8F3] text-balance">
                    {t('about.info3')}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Link
                      to="/about"
                      title={t('about.read_more_title')}
                      className="btn-brand-primary inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold"
                    >
                      <span>{t('about.read_more')}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>

                    <a
                      href={siteConfig.arda_khiva_map_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={t('header.open_map')}
                      className="inline-flex h-11 items-center gap-2 rounded-full border border-[#F5C962]/55 bg-[#06181D]/50 px-4 text-sm font-medium text-white backdrop-blur-[2px] transition-colors hover:border-[#F5C962] hover:bg-[#EAB343]/20"
                    >
                      <MapPin className="h-4 w-4 shrink-0 text-[#F5C962]" aria-hidden="true" />
                      <span>{t('contact.address_detail')}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#F5C962]" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="border-t border-[#F5C962]/30 pt-5">
                  <dl className="grid grid-cols-4 gap-6">
                    {siteConfig.stats.map((stat) => (
                      <div key={stat.id} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-2 w-2 shrink-0 rotate-45 bg-[#EAB343]"
                        />
                        <div>
                          <dd className="font-display text-2xl xl:text-3xl font-bold leading-none text-[#FAF8F3] tabular-nums">
                            {stat.value}
                            <span className="ml-0.5 text-[#F5C962]">+</span>
                          </dd>
                          <dt className="mt-1 text-xs text-white/90">
                            {t(stat.titleKey)}
                          </dt>
                        </div>
                      </div>
                    ))}
                  </dl>
                </div>
              </motion.div>

              {/* PHASE 3: Single-Row 20-Photo Horizontal Gallery Over the EXACT SAME Background */}
              <motion.div
                style={{
                  opacity: phase3Opacity,
                  y: phase3Y,
                  pointerEvents: phase3PointerEvents,
                }}
                className="absolute inset-0 z-30 flex flex-col justify-between"
              >
                {/* Gallery Header (cleared cleanly below fixed Header) */}
                <div className="mx-auto w-full max-w-7xl px-6 pt-[134px] xl:pt-[142px]">
                  <div className="flex items-end justify-between gap-8">
                    <div className="max-w-2xl">
                      <h2
                        className={`font-display text-4xl xl:text-[50px] font-bold leading-[1.08] tracking-[-0.02em] transition-colors duration-500 ${headingTone}`}
                      >
                        {t('navlinks.gallery')}
                      </h2>

                      <div
                        aria-hidden="true"
                        className="mt-4 h-[3px] w-14 rounded-full bg-[#EAB343]"
                      />

                      <p
                        className={`mt-4 max-w-xl text-sm xl:text-[15px] leading-relaxed transition-colors duration-500 ${subtitleTone}`}
                      >
                        {t('section.gallery_subtitle')}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span
                        className={`font-display text-xl xl:text-2xl font-bold tabular-nums transition-colors duration-500 ${counterTone}`}
                      >
                        {String(activePhotoNumber).padStart(2, '0')}
                        <span className={`mx-1 text-base opacity-60 ${headingTone}`}>
                          /
                        </span>
                        <span className={`text-base opacity-80 ${headingTone}`}>
                          {String(totalDisplay).padStart(2, '0')}
                        </span>
                      </span>

                      <Link
                        to="/gallery"
                        className={`inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-medium backdrop-blur-[2px] transition-colors duration-300 ${secondaryBtnTone}`}
                      >
                        <span>{t('section.view_gallery')}</span>
                        <ArrowRight
                          className={`h-4 w-4 ${counterTone}`}
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Single Horizontal Row of 20 Live API Photos */}
                <div className="flex w-full flex-1 items-center overflow-hidden py-6">
                  {loading ? (
                    <div className="flex gap-5 pl-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
                      {[0, 1, 2, 3, 4].map((n) => (
                        <div
                          key={n}
                          className="h-[250px] xl:h-[290px] w-[380px] xl:w-[440px] shrink-0 animate-pulse rounded-2xl border border-[#F5C962]/20 bg-white/10"
                        />
                      ))}
                    </div>
                  ) : error ? (
                    <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-[#F5C962]/30 bg-[#06181D]/70 p-8 text-center text-white backdrop-blur-md">
                      <p className="text-sm text-white/90">
                        {t('section.gallery_error')}
                      </p>
                      <button
                        type="button"
                        onClick={() => setRetryCount((c) => c + 1)}
                        className="btn-brand-primary mt-4 inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-semibold"
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t('ui.retry')}</span>
                      </button>
                    </div>
                  ) : (
                    <div className="w-full overflow-hidden">
                      <motion.div
                        ref={railRef}
                        style={{ x: railX }}
                        className="flex w-max items-center gap-5 xl:gap-6 px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] will-change-transform"
                      >
                        {photos.map((photo, idx) => (
                          <button
                            key={photo.id ?? idx}
                            type="button"
                            onClick={() => setLightboxIdx(idx)}
                            aria-label={`${t('navlinks.gallery')} #${idx + 1}`}
                            className="group relative h-[230px] xl:h-[275px] w-[350px] xl:w-[420px] shrink-0 overflow-hidden rounded-2xl border border-[#F5C962]/35 bg-[#0A1F25] shadow-[0_18px_42px_-16px_rgba(0,0,0,0.45)] transition-[border-color,transform] duration-300 hover:border-[#F5C962]"
                          >
                            <img
                              src={photo.image}
                              alt={`Qovun Sayli #${idx + 1}`}
                              loading={idx < 4 ? 'eager' : 'lazy'}
                              decoding="async"
                              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            />
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06181D]/75 via-transparent to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-100"
                            />
                            <div className="pointer-events-none absolute inset-x-4 bottom-3.5 flex items-center justify-between">
                              <span className="inline-flex items-center gap-2 text-xs font-semibold tabular-nums text-[#F5C962]">
                                <span className="h-1.5 w-1.5 rotate-45 bg-[#EAB343]" />
                                <span>{String(idx + 1).padStart(2, '0')}</span>
                              </span>
                              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[#06181D]/65 text-white opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:opacity-100">
                                <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                              </span>
                            </div>
                          </button>
                        ))}
                      </motion.div>
                    </div>
                  )}
                </div>

                {/* Bottom Scroll Progress Track */}
                <div className="mx-auto w-full max-w-7xl px-6 pb-10 xl:pb-12">
                  <div
                    className={`h-[2px] w-full overflow-hidden rounded-full transition-colors duration-500 ${trackBgTone}`}
                  >
                    <motion.div
                      style={{ scaleX: progressScaleX }}
                      className="h-full w-full origin-left bg-[#EAB343]"
                    />
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        )}

        {/* MOBILE / TABLET & REDUCED-MOTION FALLBACK (Full Light & Dark Theme Support) */}
        <div
          className={[
            'py-16 sm:py-20 space-y-16',
            prefersReducedMotion ? 'block' : 'lg:hidden',
          ].join(' ')}
        >
          {/* Mobile About */}
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6">
                <h2
                  id={prefersReducedMotion ? 'about-section-heading' : undefined}
                  className="font-display text-3xl sm:text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-[#13262A] dark:text-[#FAF8F3]"
                >
                  {t('navlinks.about')}
                </h2>

                <div
                  aria-hidden="true"
                  className="mt-4 h-[3px] w-14 rounded-full bg-[#EAB343]"
                />

                <p className="mt-5 text-base sm:text-lg font-medium leading-relaxed text-[#13262A] dark:text-[#E8F1F1]">
                  {t('about.subtitle')}
                </p>

                <p className="mt-4 text-sm sm:text-[15px] leading-[1.75] text-[#2E4A50] dark:text-[#C8DDDD]">
                  {t('about.info1')}
                </p>

                {highlights.length > 0 && (
                  <ul className="mt-6 space-y-2.5 border-t border-[#D6DEDC] dark:border-[#F5C962]/25 pt-5">
                    {highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm font-medium text-[#13262A] dark:text-white/90"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#EAB343]"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    to="/about"
                    title={t('about.read_more_title')}
                    className="btn-brand-primary inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold"
                  >
                    <span>{t('about.read_more')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>

                  <a
                    href={siteConfig.arda_khiva_map_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-[#13262A]/20 dark:border-[#F5C962]/50 bg-white/80 dark:bg-[#0A1F25]/60 px-4 text-sm font-medium text-[#13262A] dark:text-white"
                  >
                    <MapPin
                      className="h-4 w-4 shrink-0 text-[#C88312] dark:text-[#F5C962]"
                      aria-hidden="true"
                    />
                    <span>{t('contact.address_detail')}</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative overflow-hidden rounded-2xl border border-[#D6DEDC] dark:border-[#F5C962]/35 bg-[#0A1F25]">
                  <div className="relative aspect-[16/10] w-full">
                    <picture>
                      <source srcSet="/media/about2.webp" type="image/webp" />
                      <img
                        src="/media/about2.jpg"
                        alt={t('about.photo_pavilions_caption')}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </picture>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06181D]/90 via-[#06181D]/20 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F5C962]">
                        {t('about.photo_pavilions_badge')}
                      </p>
                      <p className="mt-1 font-display text-xl font-bold text-[#FAF8F3]">
                        {t('about.photo_pavilions_caption')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-12 border-t border-[#D6DEDC] dark:border-[#F5C962]/25 pt-6">
              <dl className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                {siteConfig.stats.map((stat) => (
                  <div key={stat.id} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-2 w-2 shrink-0 rotate-45 bg-[#EAB343]"
                    />
                    <div>
                      <dd className="font-display text-3xl font-bold leading-none text-[#13262A] dark:text-[#FAF8F3] tabular-nums">
                        {stat.value}
                        <span className="ml-0.5 text-[#C88312] dark:text-[#F5C962]">
                          +
                        </span>
                      </dd>
                      <dt className="mt-1.5 text-xs text-[#2E4A50] dark:text-white/80">
                        {t(stat.titleKey)}
                      </dt>
                    </div>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Mobile Single-Row Swipeable 20-Photo Gallery */}
          <div id={prefersReducedMotion ? 'gallery' : undefined}>
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-[#13262A] dark:text-[#FAF8F3]">
                    {t('navlinks.gallery')}
                  </h2>
                  <div
                    aria-hidden="true"
                    className="mt-4 h-[3px] w-14 rounded-full bg-[#EAB343]"
                  />
                  <p className="mt-4 max-w-xl text-sm sm:text-[15px] leading-relaxed text-[#2E4A50] dark:text-[#C8DDDD]">
                    {t('section.gallery_subtitle')}
                  </p>
                </div>

                <Link
                  to="/gallery"
                  className="btn-brand-primary inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-full px-5 text-sm font-semibold sm:self-auto"
                >
                  <span>{t('section.view_gallery')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="mt-8">
              {loading ? (
                <div className="flex gap-4 overflow-hidden px-4 sm:px-6">
                  {[0, 1, 2].map((n) => (
                    <div
                      key={n}
                      className="h-[200px] sm:h-[240px] w-[290px] sm:w-[350px] shrink-0 animate-pulse rounded-2xl bg-[#13262A]/10 dark:bg-white/10"
                    />
                  ))}
                </div>
              ) : error ? (
                <div className="mx-4 sm:mx-6 rounded-2xl border border-[#D6DEDC] dark:border-[#223B40] p-6 text-center">
                  <p className="text-sm text-[#2E4A50] dark:text-[#C8DDDD]">
                    {t('section.gallery_error')}
                  </p>
                  <button
                    type="button"
                    onClick={() => setRetryCount((c) => c + 1)}
                    className="btn-brand-primary mt-4 inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-semibold"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('ui.retry')}</span>
                  </button>
                </div>
              ) : (
                <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:px-6">
                  {photos.map((photo, idx) => (
                    <button
                      key={photo.id ?? idx}
                      type="button"
                      onClick={() => setLightboxIdx(idx)}
                      aria-label={`${t('navlinks.gallery')} #${idx + 1}`}
                      className="group relative h-[210px] sm:h-[250px] w-[300px] sm:w-[360px] shrink-0 snap-start overflow-hidden rounded-2xl border border-[#D6DEDC] dark:border-[#F5C962]/30 bg-[#0A1F25]"
                    >
                      <img
                        src={photo.image}
                        alt={`Qovun Sayli #${idx + 1}`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06181D]/75 via-transparent to-transparent"
                      />
                      <span className="pointer-events-none absolute bottom-3 left-3.5 inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums text-[#F5C962]">
                        <span className="h-1.5 w-1.5 rotate-45 bg-[#EAB343]" />
                        <span>{String(idx + 1).padStart(2, '0')}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <GalleryLightbox
        photos={photos}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={setLightboxIdx}
      />
    </>
  );
};
