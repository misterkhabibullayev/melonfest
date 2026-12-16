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
  Music,
  Palette,
  Globe2,
  Sparkles,
  Calendar,
  Clock,
  ChevronDown,
  ArrowRight,
  ArrowUpRight,
  Compass,
  Images,
  Trophy,
  Mail,
} from 'lucide-react';
import { motion, AnimatePresence, useInView, useReducedMotion } from 'framer-motion';
import { siteConfig } from '../config/siteConfig';
import { GirihPattern, KhivaTilePattern, TitleOrnament } from '../components/DecorativePattern';
import { KhivaSkylineDrawing } from '../components/KhivaSkylineDrawing';

const statIcons = {
  1: Users,
  2: Sprout,
  3: Eye,
  4: ShoppingCart,
};

const zoneIcons = {
  tasting: Sprout,
  awards: Trophy,
  concerts: Music,
  crafts: Palette,
  tourism: Globe2,
  family: Sparkles,
};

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

const SectionHeading = ({ id, badge, title, subtitle }) => (
  <motion.div
    variants={fadeUp}
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 0.25 }}
    className="text-center max-w-3xl mx-auto space-y-3"
  >
    {badge && (
      <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-accent/15 border border-accent/30 text-[#B87D14] dark:text-accent text-xs font-bold uppercase tracking-wider">
        <span>{badge}</span>
      </div>
    )}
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

  const rawZones = t('about_page.zones.items', { returnObjects: true });
  const zones = Array.isArray(rawZones) ? rawZones : [];

  const rawDays = t('about_page.program.days', { returnObjects: true });
  const programDays = Array.isArray(rawDays) ? rawDays : [];

  const rawFaqs = t('about_page.faq.items', { returnObjects: true });
  const faqs = Array.isArray(rawFaqs) ? rawFaqs : [];

  return (
    <div className="relative overflow-hidden">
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
            {/* Editorial Story Copy */}
            <motion.div
              variants={fadeUp}
              custom={0.05}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="lg:col-span-7 rounded-3xl bg-card p-6 sm:p-9 shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] flex flex-col justify-center space-y-5"
            >
              <div className="inline-flex items-center gap-3">
                <span className="w-8 h-[2px] rounded-full bg-accent" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-wider text-primary dark:text-accent">
                  {t('about_page.story.badge')}
                </span>
              </div>

              <h2
                id="story-heading"
                className="text-2xl sm:text-3xl font-extrabold text-content leading-snug"
              >
                {t('about_page.story.title')}
              </h2>

              <div className="space-y-4 text-sm sm:text-base leading-relaxed text-content/85">
                <p>{t('about.info1')}</p>
                <p>{t('about.info2')}</p>
                <p>{t('about.info3')}</p>
              </div>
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
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div className="absolute bottom-5 left-5 right-5 flex flex-col gap-2">
                <span className="self-start inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent text-accent-foreground text-xs font-bold shadow-md">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  {t('about.photo_main_badge', 'Ichan Qala • Khiva')}
                </span>
                <p className="text-sm sm:text-base font-semibold text-white leading-snug">
                  {t('about_page.story.photo_caption')}
                </p>
              </div>
            </motion.div>
          </div>

          {/* 4-Stage Heritage Timeline */}
          {timeline.length > 0 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <h3 className="text-lg sm:text-xl font-extrabold text-content">
                  {t('about_page.story.timeline_title')}
                </h3>
                <div className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {timeline.map((step, idx) => (
                  <motion.div
                    key={idx}
                    variants={fadeUp}
                    custom={0.06 * idx}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    className="relative rounded-2xl bg-card p-5 sm:p-6 shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] transition-all duration-300 hover:-translate-y-0.5 flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-accent/15 border border-accent/30 text-[#B87D14] dark:text-accent text-xs font-bold">
                        {step.era}
                      </span>
                      <span className="text-xs font-timer font-bold text-muted/60">
                        0{idx + 1}
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-content leading-snug">
                      {step.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-muted leading-relaxed">
                      {step.desc}
                    </p>
                  </motion.div>
                ))}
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
              className="md:col-span-2 lg:col-span-4 rounded-3xl bg-card/95 backdrop-blur-md p-4 sm:p-5 flex flex-col justify-center shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)]"
            >
              <div className="grid grid-cols-2 gap-3 sm:gap-3.5 h-full">
                {siteConfig.stats.map((stat, idx) => {
                  const Icon = statIcons[stat.id] || Users;
                  const useAccent = idx % 2 === 0;
                  return (
                    <div
                      key={stat.id}
                      className="rounded-2xl bg-body/70 dark:bg-body/55 p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 transition-colors"
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                          useAccent
                            ? 'bg-accent/15 border-accent/25 text-[#B87D14] dark:text-accent'
                            : 'bg-primary/15 border-primary/25 text-primary'
                        }`}
                      >
                        <Icon className="w-[18px] h-[18px] stroke-[2]" aria-hidden="true" />
                      </div>

                      <div>
                        <div className="inline-flex items-start font-extrabold tracking-tight leading-none">
                          <span className="text-2xl sm:text-[26px] text-content">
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

        {/* SECTION 3: 6 Experience Zones ("What Awaits You?") */}
        <section className="space-y-8 sm:space-y-10" aria-labelledby="zones-heading">
          <SectionHeading
            id="zones-heading"
            badge={t('about_page.zones.badge')}
            title={t('about_page.zones.title')}
            subtitle={t('about_page.zones.subtitle')}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {zones.map((zone, idx) => {
              const Icon = zoneIcons[zone.id] || Sparkles;
              const useAccent = idx % 2 === 0;
              return (
                <motion.div
                  key={zone.id || idx}
                  variants={fadeUp}
                  custom={0.05 * idx}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  className="group rounded-3xl bg-card p-6 sm:p-7 shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] hover:shadow-xl hover:shadow-black/[0.06] dark:hover:shadow-black/40 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-transform duration-300 group-hover:scale-105 ${
                        useAccent
                          ? 'bg-accent/15 border-accent/30 text-[#B87D14] dark:text-accent'
                          : 'bg-primary/15 border-primary/30 text-primary'
                      }`}
                    >
                      <Icon className="w-6 h-6 stroke-[1.9]" aria-hidden="true" />
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-lg font-bold text-content leading-snug">
                        {zone.title}
                      </h3>
                      <p className="text-sm text-muted leading-relaxed">
                        {zone.desc}
                      </p>
                    </div>
                  </div>

                  {zone.id === 'awards' && (
                    <Link
                      to="/nomination"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-primary dark:text-accent hover:underline focus-ring rounded-md w-fit"
                    >
                      <span>{t('about_page.zones.nomination_link')}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* SECTION 4: 3-Day Festival Program — All 3 Days Visible in 3 Cards */}
        {programDays.length > 0 && (
          <section className="space-y-8 sm:space-y-10" aria-labelledby="program-heading">
            <SectionHeading
              id="program-heading"
              badge={t('about_page.program.badge')}
              title={t('about_page.program.title')}
              subtitle={t('about_page.program.subtitle')}
            />

            {/* Date Notice Banner (July - August, exact dates TBA) */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              className="max-w-3xl mx-auto flex items-start sm:items-center gap-3 px-5 py-3.5 rounded-2xl bg-card/90 shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] text-xs sm:text-sm text-content/90"
            >
              <Calendar
                className="w-4 h-4 sm:w-5 sm:h-5 text-[#B87D14] dark:text-accent shrink-0 mt-0.5 sm:mt-0"
                aria-hidden="true"
              />
              <p className="leading-relaxed font-medium">
                {t('about_page.program.date_notice')}
              </p>
            </motion.div>

            {/* 3-Column Day Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
              {programDays.map((day, idx) => {
                const isHighlight = idx === 1;
                return (
                  <motion.div
                    key={idx}
                    variants={fadeUp}
                    custom={0.07 * idx}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    className="rounded-3xl bg-card p-6 sm:p-7 shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] hover:shadow-xl hover:shadow-black/[0.06] dark:hover:shadow-black/40 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-4">
                      {/* Day Badge & Number */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-accent text-accent-foreground text-xs font-extrabold tracking-wide shadow-sm">
                          {day.tab}
                        </span>
                        <span className="text-xs font-timer font-bold text-muted/60">
                          0{idx + 1}
                        </span>
                      </div>

                      {/* Day Title & Short Summary */}
                      <div className="space-y-2">
                        <h3 className="text-lg sm:text-xl font-extrabold text-content leading-snug">
                          {day.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-muted leading-relaxed">
                          {day.summary}
                        </p>
                      </div>
                    </div>

                    {/* Concise Morning / Afternoon / Evening Highlights */}
                    <ul className="space-y-2.5 pt-4 border-t border-border/80">
                      {(day.slots || []).map((slot, slotIdx) => (
                        <li
                          key={slotIdx}
                          className="rounded-xl bg-body/70 dark:bg-body/50 px-3.5 py-2.5 space-y-0.5"
                        >
                          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-primary dark:text-accent">
                            <Clock className="w-3 h-3" aria-hidden="true" />
                            <span>{slot.time}</span>
                          </div>
                          <div className="text-xs sm:text-sm font-semibold text-content leading-snug">
                            {slot.title}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                );
              })}
            </div>
          </section>
        )}

        {/* SECTION 5: Venue, Grand Prize, Schedule & Official Partners */}
        <section className="space-y-8 sm:space-y-10" aria-labelledby="venue-heading">
          <SectionHeading
            id="venue-heading"
            badge={t('about_page.venue_partners.badge')}
            title={t('about_page.venue_partners.title')}
            subtitle={t('about_page.venue_partners.subtitle')}
          />

          {/* Grand Prize + Venue & Date Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Grand Prize Highlight Card with Mystery Gray Car Silhouette & Question Mark */}
            <motion.div
              variants={fadeUp}
              custom={0.05}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="group lg:col-span-6 relative min-h-[300px] sm:min-h-[320px] rounded-3xl overflow-hidden shadow-lg bg-[#14180F] flex flex-col justify-between p-6 sm:p-8"
            >
              {/* Subtle Studio Ambient Spotlight behind Mystery Car Silhouette */}
              <div
                className="pointer-events-none absolute -right-12 top-1/2 -translate-y-1/2 w-[380px] h-[300px] rounded-full blur-[90px] opacity-40"
                style={{
                  background:
                    'radial-gradient(circle, rgba(242, 193, 78, 0.26) 0%, rgba(120, 128, 140, 0.16) 55%, transparent 100%)',
                }}
                aria-hidden="true"
              />

              {/* Gray Car Outer Silhouette & Question Mark */}
              <div
                className="pointer-events-none absolute right-[-14%] sm:right-[-4%] bottom-[-4%] sm:bottom-0 w-[88%] sm:w-[68%] max-w-[430px] select-none transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                aria-hidden="true"
              >
                <svg
                  viewBox="430 180 805 445"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-full h-auto block"
                >
                  <defs>
                    <linearGradient id="about-car-gray-body" x1="0.15" y1="0" x2="0.85" y2="1">
                      <stop offset="0%" stopColor="#7A818D" />
                      <stop offset="32%" stopColor="#5A616E" />
                      <stop offset="68%" stopColor="#404550" />
                      <stop offset="100%" stopColor="#2A2E36" />
                    </linearGradient>

                    <linearGradient id="about-car-glass-shade" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#2A2F37" stopOpacity="0.72" />
                      <stop offset="100%" stopColor="#191C22" stopOpacity="0.82" />
                    </linearGradient>

                    <linearGradient id="about-car-rim-light" x1="0.08" y1="0" x2="0.92" y2="0.8">
                      <stop offset="0%" stopColor="#E6EAF2" stopOpacity="0.62" />
                      <stop offset="45%" stopColor="#B2BAC6" stopOpacity="0.28" />
                      <stop offset="85%" stopColor="#6E7582" stopOpacity="0.10" />
                      <stop offset="100%" stopColor="#2A2E36" stopOpacity="0" />
                    </linearGradient>

                    <radialGradient id="about-car-ground-shadow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#050704" stopOpacity="0.78" />
                      <stop offset="60%" stopColor="#050704" stopOpacity="0.34" />
                      <stop offset="100%" stopColor="#050704" stopOpacity="0" />
                    </radialGradient>

                    <radialGradient id="about-q-halo" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#F2C14E" stopOpacity="0.36" />
                      <stop offset="50%" stopColor="#F2C14E" stopOpacity="0.12" />
                      <stop offset="100%" stopColor="#F2C14E" stopOpacity="0" />
                    </radialGradient>

                    <linearGradient id="about-q-gold" x1="0.3" y1="0" x2="0.7" y2="1">
                      <stop offset="0%" stopColor="#FFE18F" />
                      <stop offset="50%" stopColor="#F2C14E" />
                      <stop offset="100%" stopColor="#D49B27" />
                    </linearGradient>

                    <filter id="about-car-blur" x="-15%" y="-30%" width="130%" height="160%">
                      <feGaussianBlur stdDeviation="11" />
                    </filter>
                  </defs>

                  {/* Grounded dark floor shadow */}
                  <ellipse
                    cx="835"
                    cy="575"
                    rx="355"
                    ry="28"
                    fill="url(#about-car-ground-shadow)"
                    filter="url(#about-car-blur)"
                  />

                  {/* Gray Outer Car Silhouette (no brand, grille, or headlight details) */}
                  <path
                    d="M 754 224 C 776 213, 818 210, 868 212 L 906 215 C 925 215, 938 216, 948 219 C 962 211, 986 207, 1022 210 C 1060 214, 1090 222, 1106 234 C 1126 242, 1139 250, 1146 260 C 1157 274, 1168 292, 1179 308 C 1191 317, 1197 327, 1195 340 C 1201 364, 1204 396, 1204 426 C 1204 449, 1198 468, 1185 482 C 1185 512, 1172 544, 1142 550 C 1118 554, 1102 536, 1096 502 L 924 532 C 914 574, 892 595, 858 595 C 826 595, 807 575, 799 555 C 748 560, 675 557, 619 551 C 604 568, 578 574, 550 572 C 524 569, 509 553, 502 535 C 482 531, 467 517, 464 498 C 462 478, 464 452, 466 434 C 469 418, 476 401, 483 386 C 490 370, 504 353, 526 342 C 554 329, 590 321, 624 314 C 621 304, 628 294, 641 294 C 648 294, 653 297, 655 301 C 686 271, 722 241, 754 224 Z"
                    fill="url(#about-car-gray-body)"
                    stroke="url(#about-car-rim-light)"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />

                  {/* Subtle silhouette window planes */}
                  <path
                    d="M 744 240 C 800 233, 875 232, 945 236 L 892 316 C 876 327, 838 331, 770 331 L 648 326 C 672 296, 706 263, 744 240 Z"
                    fill="url(#about-car-glass-shade)"
                  />
                  <path
                    d="M 974 236 C 1018 230, 1082 242, 1122 268 L 1140 296 C 1138 308, 1114 318, 1074 325 L 924 338 C 938 302, 956 262, 974 236 Z"
                    fill="url(#about-car-glass-shade)"
                  />

                  {/* Subtle wheel silhouette recesses */}
                  <ellipse cx="868" cy="516" rx="50" ry="71" fill="#1C2026" opacity="0.52" />
                  <ellipse cx="868" cy="516" rx="28" ry="42" fill="#2B3038" opacity="0.45" />
                  <ellipse cx="1142" cy="486" rx="35" ry="57" fill="#1C2026" opacity="0.52" />
                  <ellipse cx="1142" cy="486" rx="19" ry="33" fill="#2B3038" opacity="0.45" />

                  {/* Soft golden halo + dark frosted backdrop + Question Mark (?) */}
                  <circle cx="888" cy="390" r="122" fill="url(#about-q-halo)" />
                  <circle cx="888" cy="390" r="68" fill="#14180F" fillOpacity="0.62" />
                  <path
                    d="M 861 364 C 861 343, 876 330, 896 330 C 917 330, 932 342, 932 360 C 932 375, 923 384, 910 392 C 901 397, 898 403, 898 412 L 898 416 L 878 416 L 878 410 C 878 396, 884 387, 897 379 C 907 373, 911 368, 911 360 C 911 352, 904 346, 894 346 C 884 346, 877 353, 877 364 Z"
                    fill="url(#about-q-gold)"
                  />
                  <circle cx="888" cy="439" r="11.5" fill="url(#about-q-gold)" />
                </svg>
              </div>

              {/* Directional readability scrim keeping text crisp on left & silhouette clear on right */}
              <div
                className="absolute inset-0 bg-gradient-to-r from-[#14180F]/95 via-[#14180F]/65 sm:via-[#14180F]/45 to-transparent pointer-events-none"
                aria-hidden="true"
              />

              <div className="relative z-10 max-w-[85%] sm:max-w-[54%] space-y-4">
                <div className="w-11 h-11 rounded-2xl bg-accent/20 backdrop-blur-md flex items-center justify-center text-accent shadow-sm">
                  <Award className="w-5 h-5" aria-hidden="true" />
                </div>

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
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-body hover:bg-primary/10 border border-border text-content text-xs sm:text-sm font-bold transition-colors focus-ring"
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
              badge={t('about_page.faq.badge')}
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
                            : 'bg-body border border-border text-muted'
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
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/15 border border-accent/35 text-xs font-bold uppercase tracking-wider text-accent backdrop-blur-sm">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              {t('about_page.cta.eyebrow')}
            </span>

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
