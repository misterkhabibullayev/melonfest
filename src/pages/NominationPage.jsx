import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Award,
  CalendarDays,
  ChevronDown,
  Landmark,
  MapPin,
  Maximize2,
  Sprout,
  Users,
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  GirihPattern,
  KhivaTilePattern,
  TitleOrnament,
} from '../components/DecorativePattern';
import { ImageLightboxModal } from '../components/ImageLightboxModal';

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.48, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

const TIER_CARDS = [
  {
    key: 'gold',
    rank: '1',
    roman: 'I',
    stops: ['#FBE38E', '#DDA01F', '#A36B08'],
    ribbonColor: '#D49416',
    glowClass: 'bg-[#F2C14E]/18 dark:bg-[#F2C14E]/12',
    lineClass: 'bg-gradient-to-r from-[#F2C14E] via-[#D49617] to-transparent',
    romanClass: 'text-[#C88B14]/20 dark:text-[#F2C14E]/20',
  },
  {
    key: 'silver',
    rank: '2',
    roman: 'II',
    stops: ['#E2E8F0', '#94A3B8', '#526074'],
    ribbonColor: '#7E8CA0',
    glowClass: 'bg-[#94A3B8]/18 dark:bg-[#CBD5E1]/10',
    lineClass: 'bg-gradient-to-r from-[#94A3B8] via-[#64748B] to-transparent',
    romanClass: 'text-[#64748B]/20 dark:text-[#CBD5E1]/20',
  },
  {
    key: 'bronze',
    rank: '3',
    roman: 'III',
    stops: ['#F0B88A', '#C47338', '#834317'],
    ribbonColor: '#B8652B',
    glowClass: 'bg-[#D07D42]/18 dark:bg-[#D07D42]/12',
    lineClass: 'bg-gradient-to-r from-[#D07D42] via-[#A95922] to-transparent',
    romanClass: 'text-[#A95922]/20 dark:text-[#E09762]/20',
  },
];

/**
 * Custom metallic ribbon medal icon (bg-free) rendered with Gold / Silver / Bronze gradients.
 */
const NominationMedalIcon = ({ id, rank, stops, ribbonColor }) => {
  const gradId = `medal-grad-${id}`;
  const sheenId = `medal-sheen-${id}`;
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className="w-12 h-12 shrink-0 drop-shadow-[0_4px_10px_rgba(0,0,0,0.08)] dark:drop-shadow-[0_4px_12px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:scale-105"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="8" y1="14" x2="40" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={stops[0]} />
          <stop offset="52%" stopColor={stops[1]} />
          <stop offset="100%" stopColor={stops[2]} />
        </linearGradient>
        <linearGradient id={sheenId} x1="12" y1="16" x2="36" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={stops[0]} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stops[2]} stopOpacity="0.06" />
        </linearGradient>
      </defs>

      {/* Top V-Ribbon */}
      <path
        d="M15 5 L22 18 H15.5 L9.5 6.5 C9 5.6 9.6 5 10.6 5 H15 Z"
        fill={ribbonColor}
        fillOpacity="0.28"
        stroke={`url(#${gradId})`}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M33 5 L26 18 H32.5 L38.5 6.5 C39 5.6 38.4 5 37.4 5 H33 Z"
        fill={ribbonColor}
        fillOpacity="0.28"
        stroke={`url(#${gradId})`}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Medallion Outer Disc */}
      <circle
        cx="24"
        cy="30"
        r="13.5"
        fill={`url(#${sheenId})`}
        stroke={`url(#${gradId})`}
        strokeWidth="2.1"
      />
      {/* Delicate Inner Embossed Ring */}
      <circle
        cx="24"
        cy="30"
        r="9.8"
        stroke={`url(#${gradId})`}
        strokeWidth="1.15"
        strokeOpacity="0.7"
      />

      {/* Center Rank Numeral */}
      <text
        x="24"
        y="34.5"
        textAnchor="middle"
        fill={`url(#${gradId})`}
        fontSize="13.5"
        fontWeight="800"
        fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
      >
        {rank}
      </text>
    </svg>
  );
};

const CONCEPT_PHOTOS = [
  { src: '/media/zones/awards.webp', objectPosition: 'object-center' },
  { src: '/media/about1.webp', objectPosition: 'object-center' },
  { src: '/media/zones/tasting.webp', objectPosition: 'object-center' },
  { src: '/media/zones/concerts.webp', objectPosition: 'object-[50%_32%]' },
];

const HERITAGE_STAT_LABELS = {
  uz: { years: 'yillik tarix', varieties: 'qovun navlari' },
  ru: { years: 'лет истории', varieties: 'сортов дынь' },
  en: { years: 'years of heritage', varieties: 'melon varieties' },
  es: { years: 'años de historia', varieties: 'variedades de melón' },
  fr: { years: "ans d'histoire", varieties: 'variétés de melons' },
  zh: { years: '年种植历史', varieties: '种甜瓜品种' },
  ja: { years: '年の歴史', varieties: '種類のメロン品種' },
};

export const NominationPage = () => {
  const { t, i18n } = useTranslation();
  const [activeConceptIdx, setActiveConceptIdx] = useState(0);
  const [mobileOpenIdx, setMobileOpenIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 1024px)').matches
      : true
  );
  const langCode = (i18n.language || 'uz').slice(0, 2).toLowerCase();
  const heritageLabels = HERITAGE_STAT_LABELS[langCode] || HERITAGE_STAT_LABELS.uz;

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia('(min-width: 1024px)');
    const handleChange = (e) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const splitLabelValue = (text) => {
    const str = String(text || '');
    const idx = str.indexOf(':');
    const label = idx === -1 ? '' : str.slice(0, idx).trim();
    const rawValue = idx === -1 ? str : str.slice(idx + 1).trim();

    // Extract optional trailing parenthetical note (e.g. TBA date note) as clean muted subtext
    const parenMatch = rawValue.match(/^(.+?)\s*[（(]([^()（）]+)[)）]\s*$/);
    if (parenMatch) {
      return {
        label,
        value: parenMatch[1].trim(),
        sub: parenMatch[2].trim(),
      };
    }

    return { label, value: rawValue, sub: null };
  };

  const rawConceptHighlights = t('nominations.info.highlights', {
    returnObjects: true,
  });
  const conceptHighlights = Array.isArray(rawConceptHighlights)
    ? rawConceptHighlights
    : [];

  const conceptLightboxPhotos = useMemo(
    () =>
      CONCEPT_PHOTOS.map((photo, idx) => ({
        src: photo.src,
        alt: conceptHighlights[idx]?.title || t('nominations.info.title'),
      })),
    [conceptHighlights, t]
  );

  const handleConceptClick = (idx) => {
    setActiveConceptIdx(idx);
    if (!isDesktop) {
      setMobileOpenIdx((prev) => (prev === idx ? null : idx));
    } else {
      setMobileOpenIdx(idx);
    }
  };

  const infoMetrics = [
    {
      id: 'location',
      icon: MapPin,
      useAccent: true,
      ...splitLabelValue(t('nominations.info.location')),
    },
    {
      id: 'date',
      icon: CalendarDays,
      useAccent: false,
      ...splitLabelValue(t('nominations.info.date')),
    },
    {
      id: 'participants',
      icon: Users,
      useAccent: true,
      ...splitLabelValue(t('nominations.info.participants')),
    },
    {
      id: 'prize',
      icon: Award,
      useAccent: false,
      ...splitLabelValue(t('nominations.info.prize')),
    },
  ];

  return (
    <div className="relative overflow-hidden min-h-[75vh]">
      {/* Layered Khiva Ornamental Background */}
      <div
        className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
        aria-hidden="true"
      >
        <KhivaTilePattern
          id="nomination-page-tile-full"
          fullBleed
          className="absolute inset-0 w-full h-full text-primary dark:text-accent opacity-[0.045] dark:opacity-[0.06]"
        />
        <GirihPattern
          id="nomination-page-girih-1"
          className="absolute -top-16 -right-24 w-[420px] h-[420px] opacity-[0.17] dark:opacity-[0.34]"
        />
        <KhivaTilePattern
          id="nomination-page-tile-1"
          className="absolute top-[360px] -left-24 w-[360px] h-[360px] text-primary dark:text-accent opacity-[0.15] dark:opacity-[0.22]"
        />
        <GirihPattern
          id="nomination-page-girih-2"
          className="absolute top-[980px] -right-24 w-[420px] h-[420px] opacity-[0.15] dark:opacity-[0.32]"
        />
        <GirihPattern
          id="nomination-page-girih-3"
          className="absolute top-[1620px] -left-20 w-[380px] h-[380px] opacity-[0.15] dark:opacity-[0.30]"
        />
        <div className="absolute top-[380px] left-1/2 -translate-x-1/2 w-[520px] h-[420px] bg-accent/10 dark:bg-accent/[0.05] rounded-full blur-[150px]" />
      </div>

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-20 relative z-10">
        {/* Clean Page Header */}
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
              {t('navlinks.nomination')}
            </h1>
            <TitleOrnament
              side="right"
              className="w-12 sm:w-24 lg:w-28 h-5 sm:h-6 text-primary/80 dark:text-accent/85 shrink-0"
            />
          </div>

          <p className="text-base sm:text-lg text-muted leading-relaxed max-w-2xl mx-auto">
            {t('nominations.introduction.part1')}
          </p>
        </motion.header>

        <div className="space-y-16 sm:space-y-20">
          {/* Nominations Official Announcement Notice */}
          <motion.section
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            aria-labelledby="nominations-announcement-heading"
            className="py-6 sm:py-10 text-center"
          >
            <div className="max-w-2xl mx-auto flex flex-col items-center space-y-5">
              {/* Top ornamental hairline */}
              <div
                className="w-full max-w-xs flex items-center gap-3"
                aria-hidden="true"
              >
                <span className="h-px flex-1 bg-gradient-to-r from-transparent via-accent/60 to-accent/80" />
                <span className="w-2 h-2 rotate-45 bg-accent/85 shrink-0" />
                <span className="h-px flex-1 bg-gradient-to-l from-transparent via-accent/60 to-accent/80" />
              </div>

              {/* Date Pill with Calendar Icon */}
              <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-accent/15 text-[#9C660D] dark:text-accent text-xs sm:text-sm font-extrabold uppercase tracking-wider">
                <CalendarDays className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
                <span>{t('nominations_page.announcement_badge', '5-avgust')}</span>
              </div>

              <h2
                id="nominations-announcement-heading"
                className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-content tracking-tight leading-snug"
              >
                {t(
                  'nominations_page.announcement_title',
                  "Nominatsiyalar 5-avgust kuni komissiya a'zolari tomonidan e'lon qilinadi"
                )}
              </h2>

              <p className="text-sm sm:text-base text-muted leading-relaxed max-w-xl">
                {t(
                  'nominations_page.announcement_subtitle',
                  "Asosiy mukofotlar va nominatsiyalar ro'yxati rasmiy tasdiqlangandan so'ng shu sahifada joylashtiriladi."
                )}
              </p>

              {/* Bottom subtle divider */}
              <div
                className="w-28 h-px bg-gradient-to-r from-transparent via-border to-transparent pt-1"
                aria-hidden="true"
              />
            </div>
          </motion.section>

          {/* SECTION 3: Gold, Silver & Bronze Nominations / Certificates */}
          <section className="space-y-8" aria-labelledby="tiers-heading">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <h2
                  id="tiers-heading"
                  className="text-xl sm:text-2xl font-extrabold text-content"
                >
                  {t('nominations_page.tiers_title')}
                </h2>
                <div className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
              </div>
              <p className="text-sm text-muted max-w-2xl">
                {t('nominations_page.tiers_subtitle')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
              {TIER_CARDS.map((tier, idx) => (
                <motion.div
                  key={tier.key}
                  variants={fadeUp}
                  custom={0.06 * idx}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  className="group relative rounded-3xl overflow-hidden bg-card p-7 sm:p-8 shadow-[0_10px_34px_-12px_rgba(20,24,15,0.08)] dark:shadow-[0_14px_38px_-10px_rgba(0,0,0,0.52)] hover:shadow-[0_18px_44px_-12px_rgba(20,24,15,0.13)] dark:hover:shadow-[0_20px_46px_-10px_rgba(0,0,0,0.65)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-6"
                >
                  {/* Soft Metallic Corner Glow (No Hard Borders or Top Bars) */}
                  <div
                    className={`pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full blur-3xl transition-opacity duration-500 opacity-75 group-hover:opacity-100 ${tier.glowClass}`}
                    aria-hidden="true"
                  />

                  {/* Top Row: Background-Free Metallic Medal Icon + Subtle Roman Watermark */}
                  <div className="relative z-10 flex items-start justify-between gap-4">
                    <NominationMedalIcon
                      id={tier.key}
                      rank={tier.rank}
                      stops={tier.stops}
                      ribbonColor={tier.ribbonColor}
                    />
                    <span
                      className={`font-display font-black text-3xl sm:text-4xl leading-none select-none tracking-tight ${tier.romanClass}`}
                      aria-hidden="true"
                    >
                      {tier.roman}
                    </span>
                  </div>

                  {/* Title, Metallic Accent Rule & Description */}
                  <div className="relative z-10 space-y-3">
                    <div className="space-y-2.5">
                      <h3 className="text-lg sm:text-xl font-extrabold text-content tracking-tight leading-snug">
                        {t(`nominations.card_title.${tier.key}`)}
                      </h3>
                      <div
                        className={`h-[2px] w-10 group-hover:w-16 rounded-full transition-[width] duration-300 ease-out ${tier.lineClass}`}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-xs sm:text-sm text-muted leading-relaxed">
                      {t(`nominations.card_desc.${tier.key}`)}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* SECTION 4: Official Concept, Prize Fund & Melon Heritage Info */}
          <section className="space-y-8" aria-labelledby="info-section-heading">
            <div className="flex items-center gap-3">
              <h2
                id="info-section-heading"
                className="text-xl sm:text-2xl font-extrabold text-content"
              >
                {t('nominations_page.info_section_title')}
              </h2>
              <div className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
            </div>

            {/* 4 Key Metrics Editorial Line Strip (Single Horizontal Row on Desktop with Generous Column Breathing Room) */}
            <motion.dl
              variants={fadeUp}
              custom={0.05}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-6 sm:gap-y-10 lg:gap-y-0 py-2"
            >
              {infoMetrics.map((metric, idx) => {
                const Icon = metric.icon;
                const isFirst = idx === 0;
                const isLast = idx === infoMetrics.length - 1;
                const isRowStartOnSm = idx % 2 === 0;

                return (
                  <div key={metric.id} className="min-w-0 space-y-3">
                    <dt className="flex items-center text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-muted">
                      {/* Short leading line before the icon at row starts */}
                      <span
                        className={`h-px shrink-0 bg-gradient-to-r from-transparent to-[#B87D14]/45 dark:to-accent/45 mr-2.5 ${
                          isFirst
                            ? 'block w-6'
                            : isRowStartOnSm
                              ? 'block w-6 lg:hidden'
                              : 'block w-6 sm:hidden'
                        }`}
                        aria-hidden="true"
                      />

                      <span className="inline-flex items-center gap-2 shrink-0">
                        <Icon
                          className="w-4 h-4 text-[#B87D14] dark:text-accent shrink-0 stroke-[2]"
                          aria-hidden="true"
                        />
                        {metric.label && (
                          <span className="whitespace-nowrap">{metric.label}</span>
                        )}
                      </span>

                      {/* Continuous horizontal connector line stretching across wide spacing to the next column's icon */}
                      <span
                        className={`h-px flex-1 ml-3 ${
                          isLast
                            ? 'bg-gradient-to-r from-[#B87D14]/40 dark:from-accent/40 to-transparent'
                            : idx === 1
                              ? 'bg-gradient-to-r from-[#B87D14]/40 dark:from-accent/40 to-transparent lg:bg-none lg:bg-[#B87D14]/35 dark:lg:bg-accent/35 lg:mr-3.5'
                              : 'bg-gradient-to-r from-[#B87D14]/40 dark:from-accent/40 to-transparent sm:bg-none sm:bg-[#B87D14]/35 dark:sm:bg-accent/35 sm:mr-3.5'
                        }`}
                        aria-hidden="true"
                      />
                    </dt>

                    <dd
                      className={`text-base sm:text-[17px] font-extrabold text-content leading-snug ${
                        isFirst
                          ? 'pl-[34px] sm:pr-8 lg:pr-9 xl:pr-11'
                          : isLast
                            ? 'pl-[34px] sm:pl-0 pr-2'
                            : isRowStartOnSm
                              ? 'pl-[34px] lg:pl-0 sm:pr-8 lg:pr-9 xl:pr-11'
                              : 'pl-[34px] sm:pl-0 sm:pr-4 lg:pr-9 xl:pr-11'
                      }`}
                    >
                      {metric.value}
                      {metric.sub && (
                        <span className="block text-xs font-medium text-muted/85 leading-relaxed mt-1.5">
                          {metric.sub}
                        </span>
                      )}
                    </dd>
                  </div>
                );
              })}
            </motion.dl>

            {/* Interactive Festival Concept Showcase (Left List + Right Synchronized Photo) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-4">
              {/* Left (6 cols): Interactive Concept Highlights List */}
              <motion.div
                variants={fadeUp}
                custom={0.05}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                className="lg:col-span-6 space-y-5"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#B87D14] dark:text-accent shrink-0">
                    <Landmark className="w-4 h-4 stroke-[2]" aria-hidden="true" />
                    <span>{t('nominations.info.title')}</span>
                  </span>
                  <span
                    className="h-px flex-1 bg-gradient-to-r from-[#B87D14]/35 dark:from-accent/35 to-transparent"
                    aria-hidden="true"
                  />
                </div>

                {conceptHighlights.length > 0 ? (
                  <ul className="relative">
                    {conceptHighlights.map((item, idx) => {
                      const isMobileOpen = mobileOpenIdx === idx;
                      const isActive = isDesktop ? activeConceptIdx === idx : isMobileOpen;
                      const isFirst = idx === 0;
                      const isLast = idx === conceptHighlights.length - 1;
                      const mobilePhoto = CONCEPT_PHOTOS[idx] || CONCEPT_PHOTOS[0];
                      return (
                        <li key={idx} className="relative">
                          {/* Vertical connecting line strictly BETWEEN dots (stops cleanly before & after each dot + ring) */}
                          {!isFirst && (
                            <span
                              className="pointer-events-none absolute left-[7px] top-0 h-[15px] w-px bg-[#B87D14]/30 dark:bg-accent/30"
                              aria-hidden="true"
                            />
                          )}
                          {!isLast && (
                            <span
                              className="pointer-events-none absolute left-[7px] top-[44px] bottom-0 w-px bg-[#B87D14]/30 dark:bg-accent/30"
                              aria-hidden="true"
                            />
                          )}

                          <button
                            type="button"
                            onMouseEnter={() => {
                              if (isDesktop) setActiveConceptIdx(idx);
                            }}
                            onFocus={() => {
                              if (isDesktop) setActiveConceptIdx(idx);
                            }}
                            onClick={() => handleConceptClick(idx)}
                            aria-current={isDesktop && isActive ? 'true' : undefined}
                            aria-expanded={!isDesktop ? isMobileOpen : undefined}
                            className="group relative w-full text-left pt-4 pb-3.5 lg:py-4 flex items-start gap-3.5 sm:gap-4 cursor-pointer focus-ring rounded-xl transition-colors"
                          >
                            {/* Larger Dot with Expanding Ring on Active / Hover */}
                            <span
                              className={`relative z-10 w-[15px] h-[15px] rounded-full mt-1.5 shrink-0 transition-all duration-300 ${
                                isActive
                                  ? 'bg-[#B87D14] dark:bg-accent ring-[6px] ring-[#B87D14]/25 dark:ring-accent/30 scale-110'
                                  : 'bg-[#B87D14]/45 dark:bg-accent/45 ring-0 ring-[#B87D14]/20 dark:ring-accent/25 lg:group-hover:bg-[#B87D14] dark:lg:group-hover:bg-accent lg:group-hover:ring-[6px]'
                              }`}
                              aria-hidden="true"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <h3
                                  className={`text-sm sm:text-base font-extrabold leading-snug transition-colors duration-200 ${
                                    isActive
                                      ? 'text-primary dark:text-accent'
                                      : 'text-content lg:group-hover:text-primary dark:lg:group-hover:text-accent'
                                  }`}
                                >
                                  {item.title}
                                </h3>
                                <ChevronDown
                                  className={`lg:hidden w-4 h-4 mt-0.5 shrink-0 transition-transform duration-300 ${
                                    isMobileOpen
                                      ? 'rotate-180 text-[#B87D14] dark:text-accent'
                                      : 'text-muted/60'
                                  }`}
                                  aria-hidden="true"
                                />
                              </div>
                              <p
                                className={`text-xs sm:text-sm leading-relaxed mt-1 transition-colors duration-200 ${
                                  isActive ? 'text-content/85' : 'text-muted'
                                }`}
                              >
                                {item.text}
                              </p>
                            </div>
                          </button>

                          {/* Mobile / Tablet Inline Expanding Photo (sibling of accordion toggle; tapping photo opens fullscreen lightbox) */}
                          <div
                            style={{
                              transition:
                                'grid-template-rows 520ms cubic-bezier(0.4, 0, 0.2, 1), opacity 420ms cubic-bezier(0.4, 0, 0.2, 1), padding-bottom 420ms cubic-bezier(0.4, 0, 0.2, 1)',
                            }}
                            className={`lg:hidden grid pl-[29px] sm:pl-[31px] ${
                              isMobileOpen
                                ? 'grid-rows-[1fr] opacity-100 pb-3'
                                : 'grid-rows-[0fr] opacity-0 pb-0 pointer-events-none'
                            }`}
                            aria-hidden={!isMobileOpen}
                          >
                            <div className="overflow-hidden">
                              <button
                                type="button"
                                tabIndex={isMobileOpen ? 0 : -1}
                                onClick={() => setLightboxIdx(idx)}
                                aria-label={item.title}
                                className="group/photo relative block aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#14180F] shadow-lg shadow-black/10 dark:shadow-black/45 cursor-zoom-in focus-ring"
                              >
                                <img
                                  src={mobilePhoto.src}
                                  alt={item.title}
                                  loading="lazy"
                                  style={{
                                    transition:
                                      'transform 650ms cubic-bezier(0.4, 0, 0.2, 1)',
                                  }}
                                  className={`w-full h-full object-cover ${mobilePhoto.objectPosition} ${
                                    isMobileOpen ? 'scale-100' : 'scale-105'
                                  }`}
                                />
                                <span
                                  className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm text-white/95 flex items-center justify-center shadow-sm transition-transform duration-200 group-hover/photo:scale-105"
                                  aria-hidden="true"
                                >
                                  <Maximize2 className="w-3.5 h-3.5 stroke-[2.2]" />
                                </span>
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <div className="space-y-4">
                    <p className="text-sm sm:text-base text-content/90 leading-relaxed">
                      {t('nominations.info.desc1')}
                    </p>
                    <p className="text-sm sm:text-base text-muted leading-relaxed">
                      {t('nominations.info.desc2')}
                    </p>
                  </div>
                )}
              </motion.div>

              {/* Right (6 cols, Desktop): Synchronized Crossfading Editorial Photo Frame */}
              <motion.div
                variants={fadeUp}
                custom={0.12}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                className={
                  conceptHighlights.length > 0
                    ? 'hidden lg:block lg:col-span-6'
                    : 'lg:col-span-6'
                }
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setLightboxIdx(activeConceptIdx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setLightboxIdx(activeConceptIdx);
                    }
                  }}
                  aria-label={
                    conceptHighlights[activeConceptIdx]?.title ||
                    t('nominations.info.title')
                  }
                  className="group/frame relative aspect-[4/3] sm:aspect-[16/11] lg:aspect-[5/4] rounded-3xl overflow-hidden bg-[#14180F] shadow-xl shadow-black/10 dark:shadow-black/50 cursor-zoom-in focus-ring"
                >
                  {CONCEPT_PHOTOS.map((photo, idx) => {
                    const isActive = activeConceptIdx === idx;
                    return (
                      <img
                        key={photo.src}
                        src={photo.src}
                        alt={conceptHighlights[idx]?.title || t('nominations.info.title')}
                        loading="lazy"
                        style={{
                          transition:
                            'opacity 550ms cubic-bezier(0.4, 0, 0.2, 1), transform 700ms cubic-bezier(0.4, 0, 0.2, 1)',
                        }}
                        className={`absolute inset-0 w-full h-full object-cover ${photo.objectPosition} ${
                          isActive
                            ? 'opacity-100 scale-100 z-10'
                            : 'opacity-0 scale-105 z-0 pointer-events-none'
                        }`}
                      />
                    );
                  })}

                  {/* Fullscreen expand icon in top-right */}
                  <span
                    className="pointer-events-none absolute top-4 right-4 z-30 w-9 h-9 rounded-full bg-black/45 backdrop-blur-sm text-white/95 flex items-center justify-center opacity-80 group-hover/frame:opacity-100 group-hover/frame:scale-105 transition-all duration-200"
                    aria-hidden="true"
                  >
                    <Maximize2 className="w-4 h-4 stroke-[2.2]" />
                  </span>

                  {/* Soft bottom gradient & active caption with clickable indicators */}
                  <div
                    className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                    aria-hidden="true"
                  />

                  <div className="absolute inset-x-0 bottom-0 z-30 p-5 sm:p-6 flex items-end justify-between gap-4">
                    <p className="min-w-0 text-sm sm:text-base font-extrabold text-white leading-snug line-clamp-2 drop-shadow-sm">
                      {conceptHighlights[activeConceptIdx]?.title || t('nominations.info.title')}
                    </p>

                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-1.5 shrink-0 pb-0.5"
                    >
                      {CONCEPT_PHOTOS.map((_, idx) => {
                        const isActive = activeConceptIdx === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setActiveConceptIdx(idx)}
                            aria-label={conceptHighlights[idx]?.title || `Photo ${idx + 1}`}
                            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer focus-ring ${
                              isActive
                                ? 'w-6 bg-accent'
                                : 'w-1.5 bg-white/45 hover:bg-white/80'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Bottom Row: Big Golden Heritage Stats (Left, Card-Free) + Standalone Participate CTA Card (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-8 sm:pt-10 border-t border-border/65">
              {/* Left (7 cols): Qovunchilik Tarixi with 3000+ & 160+ Golden Editorial Stats */}
              <motion.div
                variants={fadeUp}
                custom={0.06}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                className="lg:col-span-7 space-y-5"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#B87D14] dark:text-accent shrink-0">
                    <Sprout className="w-4 h-4 stroke-[2]" aria-hidden="true" />
                    <span>
                      {t('nominations.info.history_title').replace(/:$/, '')}
                    </span>
                  </span>
                  <span
                    className="h-px flex-1 bg-gradient-to-r from-[#B87D14]/35 dark:from-accent/35 to-transparent"
                    aria-hidden="true"
                  />
                </div>

                {/* Big Golden Editorial Numbers */}
                <div className="flex items-center gap-6 sm:gap-10">
                  <div>
                    <div className="font-display text-3xl sm:text-4xl font-black text-[#B87D14] dark:text-accent tracking-tight leading-none tabular-nums">
                      3000+
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-muted mt-1">
                      {heritageLabels.years}
                    </div>
                  </div>

                  <div className="h-9 sm:h-10 w-px bg-border/75 shrink-0" aria-hidden="true" />

                  <div>
                    <div className="font-display text-3xl sm:text-4xl font-black text-[#B87D14] dark:text-accent tracking-tight leading-none tabular-nums">
                      160+
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-muted mt-1">
                      {heritageLabels.varieties}
                    </div>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-muted leading-relaxed max-w-2xl">
                  {t('nominations.info.history_desc')}
                </p>
              </motion.div>

              {/* Right (5 cols): Standalone Elevated Participate CTA Card */}
              <motion.div
                variants={fadeUp}
                custom={0.12}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                className="lg:col-span-5"
              >
                <div className="rounded-3xl bg-card p-6 sm:p-8 shadow-[0_8px_30px_-10px_rgba(20,24,15,0.08)] dark:shadow-[0_10px_34px_-10px_rgba(0,0,0,0.48)] space-y-4">
                  <div className="space-y-1.5">
                    <h3 className="text-base sm:text-lg font-extrabold text-content">
                      {t('nominations_page.participate_cta_title')}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted leading-relaxed">
                      {t('nominations_page.participate_cta_desc')}
                    </p>
                  </div>

                  <Link
                    to="/contact"
                    className="group inline-flex items-center gap-2.5 pr-4 pl-1.5 py-1.5 rounded-full bg-body hover:bg-accent text-xs sm:text-sm font-bold text-content hover:text-accent-foreground transition-all w-fit focus-ring"
                  >
                    <span className="w-7 h-7 rounded-full flex items-center justify-center bg-accent/20 text-[#B87D14] dark:text-accent group-hover:bg-black/10 group-hover:text-accent-foreground transition-colors">
                      <ArrowRight
                        className="w-3.5 h-3.5 stroke-[2.2] transition-transform duration-300 ease-out group-hover:-rotate-45"
                        aria-hidden="true"
                      />
                    </span>
                    <span>{t('nominations_page.participate_btn')}</span>
                  </Link>
                </div>
              </motion.div>
            </div>
          </section>
        </div>
      </div>
      <ImageLightboxModal
        photos={conceptLightboxPhotos}
        activeIndex={lightboxIdx}
        onChangeIndex={setLightboxIdx}
        onClose={() => setLightboxIdx(null)}
        showThumbnails={false}
      />
    </div>
  );
};
