import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Award,
  MapPin,
  Users,
  Sprout,
  Eye,
  ShoppingCart,
  Sparkles,
  Calendar,
  ChevronDown,
  ArrowRight,
  ArrowUpRight,
  Compass,
  Images,
  Trophy,
  Mail,
  Wheat,
  Route,
  Tent,
  Landmark,
  MicVocal,
} from 'lucide-react';
import { motion, AnimatePresence, useInView, useReducedMotion } from 'framer-motion';
import { siteConfig } from '../config/siteConfig';
import { GirihPattern, KhivaTilePattern, TitleOrnament } from '../components/DecorativePattern';
import { KhivaSkylineDrawing } from '../components/KhivaSkylineDrawing';
import { ProgramScrollShowcase } from '../components/ProgramScrollShowcase';
import { ZonesVisualShowcase } from '../components/ZonesVisualShowcase';

const statIcons = {
  1: Users,
  2: Sprout,
  3: Eye,
  4: ShoppingCart,
};

const timelineIcons = [Wheat, Route, Tent, Landmark];
const storyHighlightIcons = [Wheat, Users, MicVocal];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

const CountUpNumber = ({ value }) => {
  const target = parseInt(String(value).replace(/\D/g, ''), 10) || 0;
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.35 });
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(shouldReduceMotion ? target : 0);

  useEffect(() => {
    if (!isInView) return;
    if (shouldReduceMotion) {
      setDisplayValue(target);
      return;
    }

    let frameId;
    const duration = 1100;
    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplayValue(Math.round(eased * target));
      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [isInView, target, shouldReduceMotion]);

  return <span ref={ref}>{displayValue}</span>;
};

const SectionHeading = ({ id, title, subtitle }) => (
  <motion.div
    variants={fadeUp}
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 0.25 }}
    className="text-center max-w-3xl mx-auto space-y-3"
  >
    <div className="flex items-center justify-center gap-3 sm:gap-4">
      <TitleOrnament
        side="left"
        className="w-12 sm:w-24 h-5 text-primary/80 dark:text-accent/85 shrink-0"
      />
      <h2
        id={id}
        className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-content leading-tight"
      >
        {title}
      </h2>
      <TitleOrnament
        side="right"
        className="w-12 sm:w-24 h-5 text-primary/80 dark:text-accent/85 shrink-0"
      />
    </div>
    {subtitle && (
      <p className="text-sm sm:text-base text-muted leading-relaxed max-w-2xl mx-auto">
        {subtitle}
      </p>
    )}
  </motion.div>
);

export const AboutPage = () => {
  const { t } = useTranslation();
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const rawTimeline = t('about_page.story.timeline', { returnObjects: true });
  const timeline = Array.isArray(rawTimeline) ? rawTimeline : [];

  const rawStoryHighlights = t('about.highlights', { returnObjects: true });
  const storyHighlights = Array.isArray(rawStoryHighlights) ? rawStoryHighlights : [];

  const rawZones = t('about_page.zones.items', { returnObjects: true });
  const zones = Array.isArray(rawZones) ? rawZones : [];

  const rawDays = t('about_page.program.days', { returnObjects: true });
  const programDays = Array.isArray(rawDays) ? rawDays : [];

  const rawFaqs = t('about_page.faq.items', { returnObjects: true });
  const faqs = Array.isArray(rawFaqs) ? rawFaqs : [];

  return (
    <div className="relative overflow-x-clip">
      {/* Layered Khiva Ornamental Background (non-interactive, behind all content) */}
      <div
        className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
        aria-hidden="true"
      >
        {/* Subtle full-page Khiva tile texture */}
        <KhivaTilePattern
          id="about-page-tile-full"
          fullBleed
          className="absolute inset-0 w-full h-full text-primary dark:text-accent opacity-[0.045] dark:opacity-[0.06]"
        />

        {/* Top-right Islimi medallion */}
        <GirihPattern
          id="about-page-girih-1"
          className="absolute -top-16 -right-24 w-[420px] h-[420px] opacity-[0.17] dark:opacity-[0.36]"
        />

        {/* Top-left Majolica star lattice */}
        <KhivaTilePattern
          id="about-page-tile-1"
          className="absolute top-[7%] -left-24 w-[360px] h-[360px] text-primary dark:text-accent opacity-[0.16] dark:opacity-[0.22]"
        />

        {/* Upper-right medallion between Story & Stats */}
        <GirihPattern
          id="about-page-girih-2"
          className="absolute top-[23%] -right-28 w-[440px] h-[440px] opacity-[0.16] dark:opacity-[0.34]"
        />

        {/* Mid-left medallion beside Experience Zones */}
        <GirihPattern
          id="about-page-girih-3"
          className="absolute top-[40%] -left-24 w-[420px] h-[420px] opacity-[0.16] dark:opacity-[0.34]"
        />

        {/* Mid-right Majolica lattice behind Program section */}
        <KhivaTilePattern
          id="about-page-tile-2"
          className="absolute top-[55%] -right-16 w-[380px] h-[380px] text-primary dark:text-accent opacity-[0.16] dark:opacity-[0.22]"
        />

        {/* Lower-left medallion beside Venue & Partners */}
        <GirihPattern
          id="about-page-girih-4"
          className="absolute top-[71%] -left-20 w-[400px] h-[400px] opacity-[0.16] dark:opacity-[0.34]"
        />

        {/* Lower-right Majolica lattice beside FAQ */}
        <KhivaTilePattern
          id="about-page-tile-3"
          className="absolute top-[84%] -right-20 w-[380px] h-[380px] text-primary dark:text-accent opacity-[0.16] dark:opacity-[0.22]"
        />

        {/* Bottom-left medallion near CTA */}
        <GirihPattern
          id="about-page-girih-5"
          className="absolute -bottom-20 left-[5%] w-[360px] h-[360px] opacity-[0.15] dark:opacity-[0.32]"
        />

        {/* Soft ambient warm glows */}
        <div className="absolute top-[18%] left-1/2 -translate-x-1/2 w-[520px] h-[520px] bg-accent/10 dark:bg-accent/[0.06] rounded-full blur-[150px]" />
        <div className="absolute top-[58%] left-0 w-96 h-96 bg-primary/10 dark:bg-primary/[0.08] rounded-full blur-[140px]" />
        <div className="absolute bottom-[10%] right-0 w-96 h-96 bg-accent/10 dark:bg-accent/[0.06] rounded-full blur-[140px]" />
      </div>

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-20 relative z-10">
        {/* Compact Page Title Header */}
        <motion.header
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="text-center max-w-4xl mx-auto space-y-4 mb-10 sm:mb-12"
        >
          <div className="flex items-center justify-center gap-3 sm:gap-4">
            <TitleOrnament
              side="left"
              className="w-12 sm:w-24 lg:w-28 h-5 sm:h-6 text-primary/80 dark:text-accent/85 shrink-0"
            />
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-content leading-tight">
              {t('about_page.title', t('navlinks.about'))}
            </h1>
            <TitleOrnament
              side="right"
              className="w-12 sm:w-24 lg:w-28 h-5 sm:h-6 text-primary/80 dark:text-accent/85 shrink-0"
            />
          </div>

          <p className="text-base sm:text-lg text-muted leading-relaxed max-w-2xl mx-auto">
            {t('about_page.subtitle', t('about.subtitle'))}
          </p>
        </motion.header>

        <div className="space-y-20 sm:space-y-24">

        {/* SECTION 1: History, Narrative & Heritage Timeline */}
        <section className="space-y-10 sm:space-y-12" aria-labelledby="story-heading">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Editorial Story Card: Concise Lead + 3 Scannable Key Highlights */}
            <motion.div
              variants={fadeUp}
              custom={0.05}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="lg:col-span-7 rounded-3xl bg-card p-6 sm:p-8 lg:p-9 shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] flex flex-col justify-between gap-6"
            >
              <div className="space-y-3.5">
                <h2
                  id="story-heading"
                  className="text-2xl sm:text-3xl font-extrabold text-content leading-snug tracking-tight"
                >
                  {t('about_page.story.title')}
                </h2>

                <p className="text-sm sm:text-base leading-relaxed text-muted">
                  {t('about.info1')}
                </p>
              </div>

              {storyHighlights.length > 0 && (
                <ul>
                  {storyHighlights.map((item, idx) => {
                    const HighlightIcon =
                      storyHighlightIcons[idx % storyHighlightIcons.length] || Sparkles;
                    return (
                      <li
                        key={idx}
                        className="py-3.5 first:pt-4 last:pb-0 flex items-center gap-3.5"
                      >
                        <HighlightIcon
                          className="w-[18px] h-[18px] text-[#B87D14] dark:text-accent stroke-[2] shrink-0"
                          aria-hidden="true"
                        />
                        <span className="text-sm sm:text-[15px] font-semibold text-content leading-snug">
                          {item}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </motion.div>

            {/* Featured Khiva Festival Image */}
            <motion.div
              variants={fadeUp}
              custom={0.12}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="lg:col-span-5 relative min-h-[300px] sm:min-h-[360px] rounded-3xl overflow-hidden bg-card shadow-lg group"
            >
              <img
                src="/media/about1.jpg"
                alt={t('about_page.story.photo_caption')}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div className="absolute bottom-5 left-5 right-5 flex flex-col gap-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white/90 drop-shadow-sm">
                  <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t('about.photo_main_badge', 'Ichan Qala • Khiva')}</span>
                </span>
                <p className="text-sm sm:text-base font-semibold text-white leading-snug">
                  {t('about_page.story.photo_caption')}
                </p>
              </div>
            </motion.div>
          </div>

          {/* 4-Stage Bespoke Khiva Rub-el-Hizb Silk Road Timeline (No Cards) */}
          {timeline.length > 0 && (
            <div className="space-y-8 sm:space-y-10 pt-4">
              <div className="flex items-center gap-4">
                <h3 className="text-lg sm:text-xl font-extrabold text-content tracking-tight">
                  {t('about_page.story.timeline_title')}
                </h3>
                <div className="h-px flex-1 bg-gradient-to-r from-[#B87D14]/35 via-border to-transparent dark:from-accent/40" />
              </div>

              <div className="relative">
                {/* Mobile & Tablet Animated Vertical Silk Road Rail */}
                <motion.div
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none lg:hidden absolute left-[23.5px] top-6 bottom-8 w-px origin-top bg-gradient-to-b from-[#B87D14]/60 via-[#B87D14]/40 to-[#B87D14]/15 dark:from-accent/65 dark:via-accent/45 dark:to-accent/15"
                  aria-hidden="true"
                />

                {/* Desktop Animated Horizontal Silk Road Rail (exact center of 8-pointed Khiva medallions) */}
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none hidden lg:block absolute left-6 right-6 top-[68px] origin-left"
                  aria-hidden="true"
                >
                  <div className="h-px w-full bg-gradient-to-r from-[#B87D14]/55 via-[#B87D14]/45 to-[#B87D14]/15 dark:from-accent/65 dark:via-accent/45 dark:to-accent/15" />
                  <div className="mt-[3px] border-t border-dashed border-[#B87D14]/25 dark:border-accent/25 w-full" />
                </motion.div>

                <ol className="grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-7 xl:gap-9">
                  {timeline.map((step, idx) => {
                    const isCurrent = idx === timeline.length - 1;
                    const StageIcon = timelineIcons[idx % timelineIcons.length] || Sparkles;

                    return (
                      <motion.li
                        key={idx}
                        variants={fadeUp}
                        custom={0.09 * idx}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        className="group relative flex flex-row lg:flex-col items-start gap-5 lg:gap-0"
                      >
                        {/* Era Label — Desktop sits crisply above the medallion rail */}
                        <div className="hidden lg:flex items-center h-6 mb-4">
                          <span className="text-[11px] xl:text-xs font-extrabold uppercase tracking-[0.12em] text-[#B87D14] dark:text-accent">
                            {step.era}
                          </span>
                        </div>

                        {/* Khiva 8-Pointed Star (Rub-el-Hizb) Medallion Node */}
                        <div className="relative z-10 flex items-center justify-center w-12 h-12 lg:h-14 lg:mb-2 shrink-0">
                          <div className="relative w-11 h-11 flex items-center justify-center transition-transform duration-300 ease-out group-hover:scale-110">
                            {/* Soft warm ambient halo on hover or current era */}
                            <span
                              className={`pointer-events-none absolute -inset-1.5 rounded-full blur-md transition-opacity duration-300 ${
                                isCurrent
                                  ? 'bg-accent/35 opacity-90'
                                  : 'bg-accent/30 opacity-0 group-hover:opacity-100'
                              }`}
                              aria-hidden="true"
                            />

                            {/* Back rotated square (45deg) — forms Khiva 8-pointed star silhouette */}
                            <span
                              className={`absolute inset-1 rounded-[9px] rotate-45 transition-colors duration-300 ${
                                isCurrent
                                  ? 'bg-accent/90 shadow-md shadow-accent/30'
                                  : 'bg-body ring-1 ring-[#B87D14]/35 dark:ring-accent/40 group-hover:ring-[#B87D14]/70 dark:group-hover:ring-accent'
                              }`}
                              aria-hidden="true"
                            />

                            {/* Front aligned square (0deg) — completes 8-pointed Rub-el-Hizb geometry */}
                            <span
                              className={`absolute inset-1 rounded-[9px] transition-colors duration-300 ${
                                isCurrent
                                  ? 'bg-accent'
                                  : 'bg-[#FDF4DC] dark:bg-[#232014] ring-1 ring-[#B87D14]/30 dark:ring-accent/35 group-hover:bg-[#F9E7B7] dark:group-hover:bg-[#2F2917]'
                              }`}
                              aria-hidden="true"
                            />

                            {/* Symbolic Era Icon */}
                            <StageIcon
                              className={`relative z-10 w-[18px] h-[18px] stroke-[2] transition-colors duration-300 ${
                                isCurrent
                                  ? 'text-[#14180F]'
                                  : 'text-[#B87D14] dark:text-accent'
                              }`}
                              aria-hidden="true"
                            />
                          </div>
                        </div>

                        {/* Subtle vertical golden connector stem on desktop */}
                        <div
                          className="hidden lg:block w-px h-4 ml-[23.5px] mb-2.5 bg-gradient-to-b from-[#B87D14]/50 to-transparent dark:from-accent/55 transition-colors duration-300 group-hover:from-[#B87D14] dark:group-hover:from-accent"
                          aria-hidden="true"
                        />

                        {/* Editorial Copy (open directly on Khiva canvas, zero card boxes) */}
                        <div className="min-w-0 flex-1 space-y-1.5 lg:space-y-2 pt-0.5 lg:pt-0 lg:pr-2">
                          {/* Era Label — Mobile & Tablet */}
                          <span className="lg:hidden inline-block text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#B87D14] dark:text-accent">
                            {step.era}
                          </span>

                          <h4 className="text-base xl:text-[17px] font-extrabold text-content group-hover:text-[#B87D14] dark:group-hover:text-accent leading-snug transition-colors duration-200">
                            {step.title}
                          </h4>

                          <p className="text-xs sm:text-sm text-muted leading-relaxed">
                            {step.desc}
                          </p>
                        </div>
                      </motion.li>
                    );
                  })}
                </ol>
              </div>
            </div>
          )}
        </section>

        {/* SECTION 2: Festival Statistics & Visual Gallery Bento */}
        <section className="space-y-8 sm:space-y-10" aria-labelledby="stats-heading">
          <SectionHeading
            id="stats-heading"
            title={t('about_page.stats_section.title')}
            subtitle={t('about_page.stats_section.subtitle')}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
            {/* Melons Photo */}
            <motion.div
              variants={fadeUp}
              custom={0.05}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="lg:col-span-4 relative min-h-[250px] rounded-3xl overflow-hidden bg-card shadow-md group"
            >
              <img
                src="/media/about3.jpg"
                alt={t('about.photo_melons_caption', 'Rare sweet melon varieties')}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div className="absolute bottom-4 left-4 right-4">
                <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-xs font-semibold text-white">
                  {t('about.photo_melons_caption', 'Rare sweet melon varieties')}
                </span>
              </div>
            </motion.div>

            {/* Animated 2x2 Statistics Card */}
            <motion.div
              variants={fadeUp}
              custom={0.12}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="md:col-span-2 lg:col-span-4 rounded-3xl bg-card/95 backdrop-blur-md p-6 sm:p-7 flex flex-col justify-center shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)]"
            >
              <div className="grid grid-cols-2 gap-x-6 gap-y-7 sm:gap-x-7 sm:gap-y-8">
                {siteConfig.stats.map((stat) => {
                  const Icon = statIcons[stat.id] || Users;
                  return (
                    <div
                      key={stat.id}
                      className="flex flex-col justify-between gap-2.5"
                    >
                      <Icon
                        className="w-5 h-5 text-[#B87D14] dark:text-accent stroke-[2] shrink-0"
                        aria-hidden="true"
                      />

                      <div>
                        <div className="inline-flex items-start font-extrabold tracking-tight leading-none">
                          <span className="text-2xl sm:text-[26px] text-content tabular-nums">
                            <CountUpNumber value={stat.value} />
                          </span>
                          <span className="text-sm font-extrabold text-accent ml-0.5 -mt-0.5">
                            +
                          </span>
                        </div>
                        <div className="text-[11px] sm:text-xs font-medium text-muted mt-1 leading-snug">
                          {t(stat.titleKey)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {/* Pavilions Photo */}
            <motion.div
              variants={fadeUp}
              custom={0.18}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="lg:col-span-4 relative min-h-[250px] rounded-3xl overflow-hidden bg-card shadow-md group"
            >
              <img
                src="/media/about2.jpg"
                alt={t('about.photo_pavilions_caption', 'Festival pavilions & craft fair')}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div className="absolute bottom-4 left-4 right-4">
                <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-xs font-semibold text-white">
                  {t('about.photo_pavilions_caption', 'Festival pavilions & craft fair')}
                </span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* SECTION 3: 6 Visual Experience Zones ("What Awaits You?") */}
        <section className="space-y-8 sm:space-y-10" aria-labelledby="zones-heading">
          <SectionHeading
            id="zones-heading"
            title={t('about_page.zones.title')}
            subtitle={t('about_page.zones.subtitle')}
          />

          <ZonesVisualShowcase zones={zones} />
        </section>

        {/* SECTION 4: 3-Day Festival Program */}
        {programDays.length > 0 && (
          <section className="space-y-8 sm:space-y-10" aria-labelledby="program-heading">
            <SectionHeading
              id="program-heading"
              title={t('about_page.program.title')}
              subtitle={t('about_page.program.subtitle')}
            />

            {/* Scroll-Driven 3-Day Mechanical Wheel + Synchronized Program Content */}
            <ProgramScrollShowcase days={programDays} />
          </section>
        )}

        {/* SECTION 5: Venue, Grand Prize, Schedule & Official Partners */}
        <section className="space-y-8 sm:space-y-10" aria-labelledby="venue-heading">
          <SectionHeading
            id="venue-heading"
            title={t('about_page.venue_partners.title')}
            subtitle={t('about_page.venue_partners.subtitle')}
          />

          {/* Grand Prize + Venue & Date Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Grand Prize Highlight Card with Mystery Car Silhouette */}
            <motion.div
              variants={fadeUp}
              custom={0.05}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="group lg:col-span-6 relative min-h-[300px] sm:min-h-[320px] rounded-3xl overflow-hidden shadow-lg bg-[#14180F] flex flex-col justify-between p-6 sm:p-8"
            >
              {/* Mystery Car + Centered Prize-Reveal Rotating Golden Sunburst strictly BEHIND the car */}
              <div
                className="pointer-events-none select-none absolute -right-10 sm:-right-6 bottom-2 sm:bottom-3 z-[2] w-[78%] sm:w-[64%] max-w-[400px]"
                aria-hidden="true"
              >
                {/* Rotating Soft Golden Sunburst & Radiant Halo — strictly behind the opaque car (z-0) */}
                <div
                  className="pointer-events-none absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 w-[124%] aspect-square z-0 flex items-center justify-center"
                  style={{
                    maskImage:
                      'linear-gradient(to bottom, black 0%, black 70%, transparent 88%)',
                    WebkitMaskImage:
                      'linear-gradient(to bottom, black 0%, black 70%, transparent 88%)',
                  }}
                >
                  {/* Warm Luminous Sun Core right behind the car silhouette */}
                  <div
                    className="absolute inset-[18%] rounded-full blur-2xl opacity-95 motion-safe:animate-pulse"
                    style={{
                      animationDuration: '4s',
                      background:
                        'radial-gradient(circle, rgba(255, 232, 148, 0.78) 0%, rgba(242, 193, 78, 0.42) 40%, rgba(217, 147, 30, 0.12) 66%, transparent 80%)',
                    }}
                  />

                  {/* Primary Soft-Feathered Rotating Golden Sunrays */}
                  <div
                    className="absolute inset-0 rounded-full blur-[2px] motion-safe:animate-[spin_22s_linear_infinite]"
                    style={{
                      background:
                        'repeating-conic-gradient(from 0deg, transparent 0deg, rgba(255, 224, 125, 0.52) 7.5deg, transparent 15deg, transparent 30deg)',
                      maskImage:
                        'radial-gradient(circle, black 0%, rgba(0, 0, 0, 0.85) 36%, rgba(0, 0, 0, 0.28) 58%, transparent 72%)',
                      WebkitMaskImage:
                        'radial-gradient(circle, black 0%, rgba(0, 0, 0, 0.85) 36%, rgba(0, 0, 0, 0.28) 58%, transparent 72%)',
                    }}
                  />

                  {/* Secondary Counter-Rotating Fine Golden Shimmer Rays */}
                  <div
                    className="absolute inset-[6%] rounded-full blur-[2px] opacity-75 motion-safe:animate-[spin_34s_linear_infinite_reverse]"
                    style={{
                      background:
                        'repeating-conic-gradient(from 15deg, transparent 0deg, rgba(255, 212, 92, 0.38) 5deg, transparent 10deg, transparent 22.5deg)',
                      maskImage:
                        'radial-gradient(circle, black 0%, rgba(0, 0, 0, 0.75) 34%, transparent 68%)',
                      WebkitMaskImage:
                        'radial-gradient(circle, black 0%, rgba(0, 0, 0, 0.75) 34%, transparent 68%)',
                    }}
                  />
                </div>

                {/* 100% Solid Opaque Mystery Car Silhouette (z-20, zero ray bleed-through) */}
                <img
                  src="/media/mystery-prize-car.webp?v=2"
                  alt=""
                  loading="lazy"
                  className="relative z-20 w-full h-auto object-contain opacity-100 drop-shadow-[0_14px_26px_rgba(0,0,0,0.7)] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              </div>

              {/* Left-side readability scrim keeping text crisp without dimming the car or sunburst */}
              <div
                className="absolute inset-y-0 left-0 w-[68%] sm:w-[58%] z-[3] bg-gradient-to-r from-[#14180F]/95 via-[#14180F]/70 to-transparent pointer-events-none"
                aria-hidden="true"
              />

              <div className="relative z-10 max-w-[85%] sm:max-w-[54%] space-y-4">
                <Trophy
                  className="w-8 h-8 text-accent stroke-[1.8] drop-shadow-[0_0_12px_rgba(242,193,78,0.4)]"
                  aria-hidden="true"
                />

                <div className="space-y-1">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-accent">
                    {t('about_page.venue_partners.prize_label')}
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight drop-shadow-sm">
                    {t('about_page.venue_partners.prize_value')}
                  </h3>
                </div>

                <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                  {t('about_page.venue_partners.prize_desc')}
                </p>
              </div>

              <div className="relative z-10 pt-5">
                <Link
                  to="/nomination"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-accent-foreground text-xs sm:text-sm font-bold shadow-md transition-all hover:-translate-y-0.5 focus-ring w-fit"
                >
                  <span>{t('about_page.zones.nomination_link')}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </motion.div>

            {/* Venue & Flexible July-August Date Card */}
            <motion.div
              variants={fadeUp}
              custom={0.12}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="lg:col-span-6 rounded-3xl p-6 sm:p-8 bg-card shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] flex flex-col justify-between gap-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Location */}
                <div className="space-y-2.5">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary dark:text-accent">
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                    <span>{t('about_page.venue_partners.location_label')}</span>
                  </div>
                  <h3 className="text-lg font-extrabold text-content leading-snug">
                    {t('about_page.venue_partners.location_value')}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted leading-relaxed">
                    {t('about_page.venue_partners.location_detail')}
                  </p>
                </div>

                {/* Season / Date */}
                <div className="space-y-2.5">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B87D14] dark:text-accent">
                    <Calendar className="w-4 h-4" aria-hidden="true" />
                    <span>{t('about_page.venue_partners.date_label')}</span>
                  </div>
                  <h3 className="text-lg font-extrabold text-content leading-snug">
                    {t('about_page.venue_partners.date_value')}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted leading-relaxed">
                    {t('about_page.venue_partners.date_note')}
                  </p>
                </div>
              </div>

              {/* Action Buttons: Maps + Khiva 360 */}
              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-border/80">
                <a
                  href={siteConfig.arda_khiva_map_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-accent-foreground text-xs sm:text-sm font-bold transition-colors focus-ring"
                >
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  <span>{t('about_page.venue_partners.maps_btn')}</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <a
                  href={siteConfig.khiva_360}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-transparent hover:bg-primary/10 dark:hover:bg-white/10 text-content text-xs sm:text-sm font-bold transition-colors focus-ring"
                >
                  <Compass className="w-4 h-4 text-primary dark:text-accent" aria-hidden="true" />
                  <span>{t('about_page.venue_partners.tour_btn')}</span>
                  <ArrowUpRight className="w-4 h-4 text-muted" aria-hidden="true" />
                </a>
              </div>
            </motion.div>
          </div>

          {/* Official Partners Row */}
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <h3 className="text-lg sm:text-xl font-extrabold text-content">
                {t('about_page.venue_partners.partners_title')}
              </h3>
              <div className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {siteConfig.usefulLinks.map((item, idx) => {
                const title = t(`useful_links.items.${item.id}.title`, item.domain);
                const tag = t(`useful_links.items.${item.id}.tag`, '');
                return (
                  <motion.a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    variants={fadeUp}
                    custom={0.06 * idx}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    className="group flex flex-col rounded-3xl bg-card shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] hover:shadow-lg p-4 sm:p-5 transition-all duration-300 hover:-translate-y-1 focus-ring"
                  >
                    <div className="h-28 w-full rounded-2xl bg-[#FAF8F0] dark:bg-[#F3F1E7] border border-border/60 dark:border-white/15 flex items-center justify-center px-5 py-4 overflow-hidden">
                      <img
                        src={item.logo}
                        alt={title}
                        loading="lazy"
                        className={`w-auto object-contain opacity-90 group-hover:opacity-100 transition-transform duration-300 group-hover:scale-[1.04] ${
                          item.imgClass || 'max-h-16 max-w-[200px]'
                        }`}
                      />
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2 px-1">
                      <div className="min-w-0">
                        {tag && (
                          <div className="text-[11px] font-bold uppercase tracking-wider text-muted">
                            {tag}
                          </div>
                        )}
                        <div className="text-sm sm:text-base font-bold text-content truncate">
                          {title}
                        </div>
                      </div>
                      <span className="w-8 h-8 rounded-full bg-body border border-border flex items-center justify-center text-muted group-hover:bg-accent group-hover:border-accent group-hover:text-accent-foreground transition-colors shrink-0">
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                  </motion.a>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 6: Frequently Asked Questions (Accordion) */}
        {faqs.length > 0 && (
          <section className="space-y-8 sm:space-y-10" aria-labelledby="faq-heading">
            <SectionHeading
              id="faq-heading"
              title={t('about_page.faq.title')}
              subtitle={t('about_page.faq.subtitle')}
            />

            <div className="max-w-4xl mx-auto space-y-3">
              {faqs.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <motion.div
                    key={idx}
                    variants={fadeUp}
                    custom={0.04 * idx}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.15 }}
                    className={`rounded-2xl transition-all ${
                      isOpen
                        ? 'bg-card shadow-[0_4px_24px_-6px_rgba(0,0,0,0.08)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.5)]'
                        : 'bg-card/85 shadow-[0_2px_16px_-6px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_20px_-6px_rgba(0,0,0,0.35)] hover:bg-card'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 text-left px-5 sm:px-6 py-4 sm:py-5 cursor-pointer focus-ring rounded-2xl"
                    >
                      <span className="text-sm sm:text-base font-bold text-content leading-snug">
                        {item.q}
                      </span>
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                          isOpen
                            ? 'bg-accent text-accent-foreground rotate-180'
                            : 'bg-transparent text-muted'
                        }`}
                      >
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 sm:px-6 pb-5 text-sm text-muted leading-relaxed border-t border-border/50 mt-1 pt-3.5">
                            {item.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </section>
        )}

        {/* SECTION 7: Final Call-to-Action Banner — Deep Khiva Evening Architectural Card */}
        <motion.section
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="relative rounded-3xl overflow-hidden bg-[#1A2213] dark:bg-[#1E2716] px-6 sm:px-12 py-12 sm:py-16 text-center shadow-2xl shadow-black/15 dark:shadow-black/50"
        >
          {/* Delicate Khiva Tile Texture */}
          <KhivaTilePattern
            id="about-cta-tile"
            fullBleed
            className="pointer-events-none absolute inset-0 w-full h-full text-accent opacity-[0.06]"
          />

          {/* Khiva Ichan Qala Architectural Skyline Drawing along bottom */}
          <KhivaSkylineDrawing className="absolute inset-x-0 bottom-0 w-full text-accent/20 pointer-events-none" />

          {/* Subtle golden top hairline accent */}
          <div
            className="pointer-events-none absolute top-0 inset-x-16 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-2xl mx-auto space-y-5">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight tracking-tight">
              {t('about_page.cta.title')}
            </h2>

            <p className="text-sm sm:text-base text-white/75 leading-relaxed">
              {t('about_page.cta.subtitle')}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
              <Link
                to="/gallery"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-accent hover:bg-accent-hover text-accent-foreground text-sm font-bold shadow-lg shadow-black/25 transition-all hover:-translate-y-0.5 focus-ring"
              >
                <Images className="w-4 h-4" aria-hidden="true" />
                <span>{t('about_page.cta.gallery_btn')}</span>
              </Link>

              <Link
                to="/nomination"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-sm font-bold backdrop-blur-sm transition-all hover:-translate-y-0.5 focus-ring"
              >
                <Trophy className="w-4 h-4 text-accent" aria-hidden="true" />
                <span>{t('about_page.cta.nominations_btn')}</span>
              </Link>

              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-sm font-bold backdrop-blur-sm transition-all hover:-translate-y-0.5 focus-ring"
              >
                <Mail className="w-4 h-4 text-accent" aria-hidden="true" />
                <span>{t('about_page.cta.contact_btn')}</span>
              </Link>
            </div>
          </div>
        </motion.section>
        </div>
      </div>
    </div>
  );
};
