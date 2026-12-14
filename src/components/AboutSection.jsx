import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  MapPin,
  Landmark,
  Globe2,
  Music,
  MousePointerClick,
} from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { GirihPattern, TitleOrnament } from './DecorativePattern';

const highlightIcons = [Landmark, Globe2, Music];

const aboutPhotos = [
  {
    id: 0,
    src: '/media/about1.jpg',
    badgeKey: 'about.photo_main_badge',
    badgeFallback: 'Ichan Qala • Khiva',
    captionKey: 'about.photo_main_caption',
    captionFallback: 'Open-air gala stage at sunset',
  },
  {
    id: 1,
    src: '/media/about3.jpg',
    badgeKey: 'about.photo_melons_badge',
    badgeFallback: 'Khorezm Harvest',
    captionKey: 'about.photo_melons_caption',
    captionFallback: 'Rare sweet melon varieties',
  },
  {
    id: 2,
    src: '/media/about2.jpg',
    badgeKey: 'about.photo_pavilions_badge',
    badgeFallback: 'Arda Khiva • Fair',
    captionKey: 'about.photo_pavilions_caption',
    captionFallback: 'Festival pavilions & craft fair',
  },
];

const stackSlots = [
  { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1, zIndex: 30 },
  { x: -12, y: 11, rotate: -1.8, scale: 0.965, opacity: 0.92, zIndex: 20 },
  { x: -23, y: 21, rotate: -3.5, scale: 0.93, opacity: 0.78, zIndex: 10 },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

export const AboutSection = () => {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();

  const [order, setOrder] = useState([0, 1, 2]);
  const [leavingId, setLeavingId] = useState(null);
  const isShufflingRef = useRef(false);
  const timersRef = useRef([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => clearTimeout(id));
    };
  }, []);

  const handleNextPhoto = () => {
    if (shouldReduceMotion) {
      setOrder(([first, ...rest]) => [...rest, first]);
      return;
    }
    if (isShufflingRef.current) return;

    isShufflingRef.current = true;
    const frontId = order[0];
    setLeavingId(frontId);

    const t1 = setTimeout(() => {
      setOrder(([first, ...rest]) => [...rest, first]);
      setLeavingId(null);
    }, 220);

    const t2 = setTimeout(() => {
      isShufflingRef.current = false;
    }, 430);

    timersRef.current.push(t1, t2);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleNextPhoto();
    }
  };

  const activePhotoId = leavingId !== null ? order[1] : order[0];

  const rawHighlights = t('about.highlights', { returnObjects: true });
  const highlights =
    Array.isArray(rawHighlights) && rawHighlights.length > 0
      ? rawHighlights
      : [
          '3,000+ years of Khorezm melon heritage',
          'Local & international guests and delegations',
          'Live folklore, concerts & melon tastings',
        ];

  return (
    <section
      id="about"
      className="relative pt-12 sm:pt-16 pb-16 sm:pb-24 bg-surface/40 text-content overflow-hidden"
    >
      {/* Tasteful corner & subtle center Khiva historical ornament accents */}
      <GirihPattern
        id="about-girih-tr"
        className="absolute -top-20 -right-20 w-[380px] h-[380px] opacity-[0.14] dark:opacity-[0.38]"
      />
      <GirihPattern
        id="about-girih-center"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] sm:w-[600px] sm:h-[600px] opacity-[0.07] dark:opacity-[0.20]"
      />
      <GirihPattern
        id="about-girih-bl"
        className="absolute -bottom-24 -left-24 w-[360px] h-[360px] opacity-[0.14] dark:opacity-[0.38]"
      />

      {/* Subtle decorative background glow */}
      <div
        className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 bg-primary/10 rounded-full blur-[140px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-0 right-0 w-80 h-80 bg-accent/10 rounded-full blur-[120px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Section Header: Title & Subtitle */}
        <motion.div
          className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-3"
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
              {t('navlinks.about', 'About Festival')}
            </h2>
            <TitleOrnament
              side="right"
              className="w-16 sm:w-28 lg:w-32 h-5 sm:h-6 lg:h-7 text-primary/80 dark:text-accent/85"
            />
          </div>

          <p className="text-sm sm:text-base lg:text-lg text-muted leading-relaxed font-normal max-w-2xl mx-auto">
            {t(
              'about.subtitle',
              'A celebration of centuries-old melon-growing artistry, national culture, and warm hospitality in ancient Khiva.'
            )}
          </p>
        </motion.div>

        {/* Clean Airy Editorial Split: Interactive Photo Stack Left + Open Story Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left: Interactive Stacked Photo Deck */}
          <motion.div
            variants={fadeUp}
            custom={0.06}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="lg:col-span-6"
          >
            <div className="pl-6 sm:pl-7 pb-6 sm:pb-7 pr-1 sm:pr-2">
              <div
                role="button"
                tabIndex={0}
                onClick={handleNextPhoto}
                onKeyDown={handleKeyDown}
                aria-label={t(
                  'about.click_photos_hint',
                  'Click on the photo to see more'
                )}
                className="relative aspect-[16/11] w-full cursor-pointer select-none focus-ring rounded-3xl group"
              >
                {aboutPhotos.map((photo) => {
                  const rawSlot = order.indexOf(photo.id);
                  const isLeaving = leavingId === photo.id;
                  const visualSlot =
                    leavingId !== null && !isLeaving
                      ? Math.max(0, rawSlot - 1)
                      : rawSlot;

                  const targetPose = isLeaving
                    ? {
                        x: 42,
                        y: -14,
                        rotate: 4.5,
                        scale: 0.97,
                        opacity: 0.96,
                        zIndex: 35,
                      }
                    : stackSlots[visualSlot] || stackSlots[2];

                  const isFront = visualSlot === 0 && !isLeaving;

                  return (
                    <motion.div
                      key={photo.id}
                      animate={{
                        x: targetPose.x,
                        y: targetPose.y,
                        rotate: targetPose.rotate,
                        scale: targetPose.scale,
                        opacity: targetPose.opacity,
                      }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0.15 }
                          : isLeaving
                            ? { duration: 0.22, ease: [0.32, 0.72, 0, 1] }
                            : {
                                type: 'spring',
                                stiffness: 260,
                                damping: 24,
                                mass: 0.85,
                              }
                      }
                      style={{ zIndex: targetPose.zIndex }}
                      className="absolute inset-0 rounded-3xl overflow-hidden border border-border/90 bg-card shadow-xl shadow-black/15 dark:shadow-black/50 will-change-transform"
                    >
                      <img
                        src={photo.src}
                        alt={t(photo.captionKey, photo.captionFallback)}
                        draggable={false}
                        className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
                          isFront ? 'group-hover:scale-[1.02]' : ''
                        }`}
                        loading="eager"
                      />
                      <div
                        className={`absolute inset-0 transition-opacity duration-300 pointer-events-none ${
                          isFront
                            ? 'bg-gradient-to-t from-black/70 via-black/15 to-transparent opacity-100'
                            : 'bg-black/25 opacity-100'
                        }`}
                        aria-hidden="true"
                      />

                      {/* Bottom-left Location / Caption Pill (visible on front card) */}
                      <div
                        className={`absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 flex items-end justify-between gap-3 transition-opacity duration-300 ${
                          isFront ? 'opacity-100' : 'opacity-0'
                        }`}
                      >
                        <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-black/45 backdrop-blur-md border border-white/15 text-white">
                          <span className="w-7 h-7 rounded-xl bg-accent/25 border border-accent/40 flex items-center justify-center shrink-0">
                            <MapPin className="w-4 h-4 text-accent" aria-hidden="true" />
                          </span>
                          <div className="leading-tight pr-1">
                            <div className="text-xs sm:text-sm font-bold tracking-wide">
                              {t(photo.badgeKey, photo.badgeFallback)}
                            </div>
                            <div className="text-[11px] text-white/80">
                              {t(photo.captionKey, photo.captionFallback)}
                            </div>
                          </div>
                        </div>

                        <span className="px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-[11px] font-bold text-white/90 tabular-nums shrink-0">
                          {photo.id + 1} / {aboutPhotos.length}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Subtle Click Hint + Dot Indicators Below Stack */}
            <div className="mt-1 pl-6 sm:pl-7 pr-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleNextPhoto}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-content transition-colors cursor-pointer focus-ring rounded-lg py-0.5"
              >
                <MousePointerClick
                  className="w-3.5 h-3.5 text-[#B87D14] dark:text-accent shrink-0"
                  aria-hidden="true"
                />
                <span>
                  {t('about.click_photos_hint', 'Click on the photo to see more')}
                </span>
              </button>

              <div className="flex items-center gap-1.5" aria-hidden="true">
                {aboutPhotos.map((photo) => (
                  <span
                    key={photo.id}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      activePhotoId === photo.id
                        ? 'w-5 bg-accent'
                        : 'w-1.5 bg-border'
                    }`}
                  />
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right: Open, Borderless Editorial Narrative + Highlights + CTA */}
          <motion.div
            variants={fadeUp}
            custom={0.14}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="lg:col-span-6 space-y-6"
          >
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-3">
              <span className="w-8 h-[2px] rounded-full bg-accent" aria-hidden="true" />
              <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-primary dark:text-accent">
                {t('about.eyebrow', 'Khiva • International Cultural Festival')}
              </span>
            </div>

            {/* Lead Paragraph */}
            <p className="text-base sm:text-lg leading-relaxed text-content/90 font-normal">
              {t(
                'about.info1',
                'The annual Melon Festival held in the courtyard of Ichan Kala in ancient Khiva is not just an exhibition of sweet melons, but also a vivid expression of national traditions, hospitality and agricultural culture refined over centuries.'
              )}
            </p>

            {/* Delicate Divider */}
            <div
              className="h-px w-full bg-gradient-to-r from-border via-border/60 to-transparent"
              aria-hidden="true"
            />

            {/* 3 Clean Highlights */}
            <ul className="space-y-3.5">
              {highlights.slice(0, 3).map((item, idx) => {
                const Icon = highlightIcons[idx] || Landmark;
                const isAccent = idx % 2 === 0;
                return (
                  <li key={idx} className="flex items-center gap-3.5">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                        isAccent
                          ? 'bg-accent/15 border-accent/30 text-[#B87D14] dark:text-accent'
                          : 'bg-primary/15 border-primary/30 text-primary'
                      }`}
                    >
                      <Icon className="w-[18px] h-[18px] stroke-[2]" aria-hidden="true" />
                    </span>
                    <span className="text-sm sm:text-[15px] font-semibold text-content">
                      {item}
                    </span>
                  </li>
                );
              })}
            </ul>

            {/* CTA Action matching NewsSection pill + 45deg arrow micro-interaction */}
            <div className="pt-2">
              <Link
                to="/about"
                className="group inline-flex items-center gap-3 pr-5 pl-2 py-2 rounded-full bg-card border border-border hover:border-accent/60 shadow-sm hover:shadow-md transition-all focus-ring"
                title={t(
                  'about.read_more_title',
                  'Explore full details about the festival'
                )}
              >
                <span className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 bg-accent/15 border border-accent/35 text-[#B87D14] dark:text-accent group-hover:bg-accent group-hover:border-accent group-hover:text-accent-foreground transition-all duration-200">
                  <ArrowRight
                    className="w-4 h-4 stroke-[2.2] transition-transform duration-300 ease-out group-hover:-rotate-45"
                    aria-hidden="true"
                  />
                </span>
                <span className="text-sm font-bold text-content group-hover:text-[#B87D14] dark:group-hover:text-accent transition-colors">
                  {t('about.read_more', 'Learn More')}
                </span>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
