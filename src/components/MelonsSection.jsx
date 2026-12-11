import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, CalendarDays, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { melonsData } from '../data/melonsData';
import { KhivaTilePattern, TitleOrnament } from './DecorativePattern';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

export const MelonsSection = () => {
  const { t } = useTranslation();
  const trackRef = useRef(null);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollRef = useRef(0);
  const didDragRef = useRef(false);

  const [expandedId, setExpandedId] = useState(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 2) {
      setCanPrev(false);
      setCanNext(false);
      return;
    }

    const current = el.scrollLeft;
    setCanPrev(current > 6);
    setCanNext(current < maxScroll - 6);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      updateScrollState();
      if (window.innerWidth >= 1024) {
        setExpandedId(null);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [updateScrollState]);

  const handleSlide = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.querySelector('[data-melon-card]');
    const gap = window.innerWidth < 640 ? 16 : 20;
    const step = firstCard ? firstCard.offsetWidth + gap : el.clientWidth * 0.8;
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  // Desktop mouse drag-to-scroll (preserves native touch swipe on mobile)
  const handlePointerDown = (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = trackRef.current;
    if (!el) return;
    isDraggingRef.current = true;
    didDragRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartScrollRef.current = el.scrollLeft;
    el.classList.remove('scroll-smooth', 'snap-x', 'snap-mandatory');
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current || e.pointerType !== 'mouse') return;
    const el = trackRef.current;
    if (!el) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 6) {
      didDragRef.current = true;
    }
    el.scrollLeft = dragStartScrollRef.current - dx;
  };

  const endMouseDrag = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    const el = trackRef.current;
    if (el) {
      el.classList.add('scroll-smooth', 'snap-x', 'snap-mandatory');
    }
  };

  const handleCardClick = (id) => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      return;
    }
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const handleCardKeyDown = (e, id) => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setExpandedId((prev) => (prev === id ? null : id));
    }
  };

  return (
    <section
      id="melons"
      className="relative py-16 sm:py-24 bg-body text-content overflow-hidden"
    >
      {/* Subtle top transition divider from AboutSection */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0"
        aria-hidden="true"
      >
        <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      {/* Distinct Khiva geometric star-tile lattice accents (opposite corners from AboutSection) */}
      <KhivaTilePattern
        id="melons-tile-tr"
        className="absolute -top-12 -right-12 w-[340px] h-[340px] sm:w-[400px] sm:h-[400px] text-primary dark:text-accent opacity-[0.14] dark:opacity-[0.16]"
      />
      <KhivaTilePattern
        id="melons-tile-bl"
        className="absolute -bottom-16 -left-16 w-[340px] h-[340px] sm:w-[400px] sm:h-[400px] text-primary dark:text-accent opacity-[0.14] dark:opacity-[0.16]"
      />

      {/* Soft ambient glows */}
      <div
        className="pointer-events-none absolute top-20 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-[150px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-10 left-1/4 w-80 h-80 bg-primary/10 rounded-full blur-[140px]"
        aria-hidden="true"
      />

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Section Header */}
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
              {t('section.melons_types', 'Melon Varieties')}
            </h2>
            <TitleOrnament
              side="right"
              className="w-16 sm:w-28 lg:w-32 h-5 sm:h-6 lg:h-7 text-primary/80 dark:text-accent/85"
            />
          </div>

          <p className="text-sm sm:text-base lg:text-lg text-muted leading-relaxed font-normal max-w-2xl mx-auto">
            {t(
              'section.melons_subtitle',
              'Famous sweet melon varieties such as Gurvak, Obi Novvot, Kokcha, and Shakarpalak cultivated in ancient Khorezm'
            )}
          </p>
        </motion.div>

        {/* Horizontal Swiper with Side Navigation Buttons */}
        <motion.div
          variants={fadeUp}
          custom={0.1}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="relative"
        >
          {/* Left Prev Button */}
          <button
            type="button"
            onClick={() => handleSlide(-1)}
            disabled={!canPrev}
            className="absolute left-[calc(10%-20px)] sm:left-3 xl:-left-5 top-[175px] sm:top-[187px] -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-border/90 bg-card/90 backdrop-blur-md text-content hover:bg-accent hover:text-accent-foreground hover:border-accent disabled:opacity-0 disabled:pointer-events-none flex items-center justify-center transition-all duration-200 cursor-pointer focus-ring shadow-lg shadow-black/15"
            title={t('ui.prev', 'Previous')}
            aria-label={t('ui.prev', 'Previous')}
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.3]" aria-hidden="true" />
          </button>

          {/* Right Next Button */}
          <button
            type="button"
            onClick={() => handleSlide(1)}
            disabled={!canNext}
            className="absolute right-[calc(10%-20px)] sm:right-3 xl:-right-5 top-[175px] sm:top-[187px] -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-border/90 bg-card/90 backdrop-blur-md text-content hover:bg-accent hover:text-accent-foreground hover:border-accent disabled:opacity-0 disabled:pointer-events-none flex items-center justify-center transition-all duration-200 cursor-pointer focus-ring shadow-lg shadow-black/15"
            title={t('ui.next', 'Next')}
            aria-label={t('ui.next', 'Next')}
          >
            <ChevronRight className="w-5 h-5 stroke-[2.3]" aria-hidden="true" />
          </button>

          {/* Swiper Track */}
          <div
            ref={trackRef}
            onScroll={updateScrollState}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endMouseDrag}
            onPointerLeave={endMouseDrag}
            onPointerCancel={endMouseDrag}
            className="flex gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-2 px-[10%] sm:px-0 rounded-3xl"
          >
            {melonsData.map((melon) => {
              const isExpanded = expandedId === melon.id;
              const name = t(`melons.${melon.id}.name`, melon.id);
              const desc = t(`melons.${melon.id}.desc`, '');
              const season = t(`melons.${melon.id}.season`, '');
              const badgeLabel = melon.popular
                ? t('section.popular', 'Popular')
                : melon.category === 'summer'
                  ? t('section.summer', 'Summer Sweet')
                  : t('section.autumn', 'Autumn & Storage');

              return (
                <article
                  key={melon.id}
                  data-melon-card
                  role="button"
                  tabIndex={0}
                  aria-expanded={isExpanded}
                  onClick={() => handleCardClick(melon.id)}
                  onKeyDown={(e) => handleCardKeyDown(e, melon.id)}
                  className="group relative shrink-0 snap-center sm:snap-start w-[80%] sm:w-[46%] lg:w-[31.8%] xl:w-[23.75%] h-[350px] sm:h-[375px] rounded-3xl overflow-hidden border border-border/80 bg-card shadow-md hover:shadow-xl hover:border-accent/50 transition-all duration-300 select-none cursor-pointer lg:cursor-default focus-ring"
                >
                  {/* Full-bleed Melon Background Photo */}
                  <picture>
                    <source srcSet={melon.imageWebp} type="image/webp" />
                    <img
                      src={melon.imageJpg}
                      alt={name}
                      loading="lazy"
                      draggable={false}
                      className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out lg:group-hover:scale-105 ${
                        isExpanded ? 'scale-105' : 'scale-100'
                      }`}
                    />
                  </picture>

                  {/* Base Bottom Gradient Overlay */}
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10"
                    aria-hidden="true"
                  />

                  {/* Deeper Hover / Tap Gradient Veil for Crisp 3-Line Readability */}
                  <div
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/72 to-black/20 transition-opacity duration-300 lg:group-hover:opacity-100 ${
                      isExpanded ? 'opacity-100' : 'opacity-0'
                    }`}
                    aria-hidden="true"
                  />

                  {/* Top Row: Category Pill + Mobile Tap Indicator */}
                  <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-white/95 tracking-wide">
                      {badgeLabel}
                    </span>

                    {/* Mobile touch indicator (+ rotates to × when opened) */}
                    <span
                      className={`lg:hidden w-8 h-8 rounded-full backdrop-blur-md border flex items-center justify-center transition-all duration-300 ${
                        isExpanded
                          ? 'bg-accent border-accent text-accent-foreground rotate-45'
                          : 'bg-black/45 border-white/20 text-white'
                      }`}
                      aria-hidden="true"
                    >
                      <Plus className="w-4 h-4 stroke-[2.4]" />
                    </span>
                  </div>

                  {/* Bottom Text Overlay: Variety Name + Smooth Hover/Tap 3-Line Description */}
                  <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-6 flex flex-col justify-end">
                    <div className="space-y-2">
                      <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-snug drop-shadow-sm">
                        {name}
                      </h3>

                      <div
                        className={`h-[2px] rounded-full bg-accent transition-all duration-300 lg:group-hover:w-14 ${
                          isExpanded ? 'w-14' : 'w-8'
                        }`}
                        aria-hidden="true"
                      />
                    </div>

                    {/* Expandable 3-Line Info Drawer */}
                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out lg:group-hover:grid-rows-[1fr] lg:group-hover:opacity-100 ${
                        isExpanded
                          ? 'grid-rows-[1fr] opacity-100'
                          : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="pt-2.5 text-xs sm:text-[13px] leading-relaxed text-white/90 line-clamp-3">
                          {desc}
                        </p>

                        {season && (
                          <div className="pt-3 flex items-center">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/12 backdrop-blur-sm border border-white/15 text-[11px] font-semibold text-white">
                              <CalendarDays
                                className="w-3.5 h-3.5 text-accent shrink-0"
                                aria-hidden="true"
                              />
                              <span>{season}</span>
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
