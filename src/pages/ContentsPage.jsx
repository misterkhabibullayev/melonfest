import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Building2,
  CalendarDays,
  Camera,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  Crown,
  Globe2,
  Info,
  Mail,
  MapPin,
  Mic2,
  Music,
  Palette,
  Phone,
  Sparkles,
  Trophy,
  Users,
  Utensils,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { siteConfig } from '../config/siteConfig';
import {
  GirihPattern,
  KhivaTilePattern,
  TitleOrnament,
} from '../components/DecorativePattern';

const CONTENT_SECTIONS = [
  { num: 1, key: '1', icon: MapPin },
  { num: 2, key: '2', icon: CalendarDays },
  { num: 3, key: '3', icon: Building2 },
  { num: 4, key: '4', icon: Globe2 },
  { num: 5, key: '5', icon: Users },
  { num: 6, key: '6', icon: Trophy },
  { num: 7, key: '7', icon: Music },
  { num: 8, key: '8', icon: Mic2 },
  { num: 9, key: '9', icon: Palette },
];

const EXTRA_ELEMENT_META = [
  { icon: Utensils },
  { icon: Music },
  { icon: Palette },
  { icon: Globe2 },
  { icon: Camera, to: '/gallery' },
  { icon: Crown, to: '/nomination' },
  { icon: Sparkles },
  { icon: Compass, href: siteConfig.khiva_360 },
];

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.48, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

const formatPhoneDisplay = (raw) => {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('998')) {
    return `+${digits.slice(0, 3)} ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 10)} ${digits.slice(10, 12)}`;
  }
  return raw;
};

/**
 * Normalizes `detailedInfo.note` across all 7 locales (can be string, `{ text }`, or nested object).
 */
const extractNoteTexts = (note) => {
  if (!note) return [];
  if (typeof note === 'string') {
    return note.trim() ? [note.trim()] : [];
  }
  if (typeof note === 'object') {
    if (typeof note.text === 'string' && note.text.trim()) {
      return [note.text.trim()];
    }
    const collected = [];
    Object.values(note).forEach((val) => {
      if (typeof val === 'string' && val.trim()) {
        collected.push(val.trim());
      } else if (val && typeof val === 'object') {
        const parts = Object.values(val).filter(
          (v) => typeof v === 'string' && v.trim()
        );
        if (parts.length > 0) collected.push(parts.join(' — '));
      }
    });
    return collected;
  }
  return [];
};

export const ContentsPage = () => {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const [openKey, setOpenKey] = useState('1');

  const rawExtraElements = t('contents.additional_elements.items', {
    returnObjects: true,
  });
  const extraElements = Array.isArray(rawExtraElements) ? rawExtraElements : [];

  // Centralized date display (supports future backend/admin exactDate override)
  const displayDate =
    siteConfig.festivalSchedule?.exactDate ||
    t('contents.additional_info.values.date', 'Iyul – Avgust');
  const displayHours =
    siteConfig.festivalSchedule?.hours ||
    t('contents.additional_info.values.time', '10:00 – 22:00');

  const quickFacts = [
    {
      id: 'location',
      icon: MapPin,
      label: t('contents.additional_info.items.location', 'Manzil:').replace(/:$/, ''),
      value: t('contents.additional_info.values.location', 'Xiva şahar, Arda Xiva'),
    },
    {
      id: 'date',
      icon: CalendarDays,
      label: t('contents.additional_info.items.date', 'Sana:').replace(/:$/, ''),
      value: displayDate,
      sub: !siteConfig.festivalSchedule?.exactDate
        ? t('contents_page.date_tba_note')
        : null,
    },
    {
      id: 'time',
      icon: Clock,
      label: t('contents.additional_info.items.time', 'Vaqt:').replace(/:$/, ''),
      value: displayHours,
    },
    {
      id: 'prize',
      icon: Award,
      label: t('contents.additional_info.items.prize', 'Asosiy mukofot:').replace(/:$/, ''),
      value: t('contents.additional_info.values.prize', 'Hali e’lon qilinmagan'),
    },
  ];

  // Normalize all 9 accordion sections once per language
  const accordionSections = useMemo(
    () =>
      CONTENT_SECTIONS.map((section) => {
        const itemData = t(`contents.menuItems.${section.key}`, {
          returnObjects: true,
        });
        const safeData =
          itemData && typeof itemData === 'object' ? itemData : {};
        const info = safeData.detailedInfo || {};
        const details = Array.isArray(info.details)
          ? info.details.filter((d) => typeof d === 'string' && d.trim())
          : [];
        const notes = extractNoteTexts(info.note);

        return {
          ...section,
          title: safeData.title || `Section ${section.num}`,
          shortDesc: safeData.shortDesc || '',
          description: info.description || '',
          details,
          notes,
        };
      }),
    [t]
  );

  const toggleSection = (key) => {
    setOpenKey((prev) => (prev === key ? null : key));
  };

  return (
    <div className="relative overflow-hidden min-h-[75vh]">
      {/* Layered Khiva Ornamental Background — Fixed-Pixel Vertical Anchors so Accordion Resize Never Shifts Pattern */}
      <div
        className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
        aria-hidden="true"
      >
        <KhivaTilePattern
          id="contents-page-tile-full"
          fullBleed
          className="absolute inset-0 w-full h-full text-primary dark:text-accent opacity-[0.045] dark:opacity-[0.06]"
        />
        <GirihPattern
          id="contents-page-girih-1"
          className="absolute -top-16 -right-24 w-[420px] h-[420px] opacity-[0.17] dark:opacity-[0.34]"
        />
        <KhivaTilePattern
          id="contents-page-tile-1"
          className="absolute top-[340px] -left-24 w-[360px] h-[360px] text-primary dark:text-accent opacity-[0.15] dark:opacity-[0.22]"
        />
        <GirihPattern
          id="contents-page-girih-2"
          className="absolute top-[920px] -right-24 w-[420px] h-[420px] opacity-[0.15] dark:opacity-[0.32]"
        />
        <GirihPattern
          id="contents-page-girih-3"
          className="absolute top-[1460px] -left-20 w-[380px] h-[380px] opacity-[0.15] dark:opacity-[0.30]"
        />
        <div className="absolute top-[380px] left-1/2 -translate-x-1/2 w-[500px] h-[420px] bg-accent/10 dark:bg-accent/[0.05] rounded-full blur-[150px]" />
      </div>

      <div className="container max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-20 relative z-10">
        {/* Clean Page Title Header */}
        <motion.header
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="text-center max-w-4xl mx-auto space-y-4 mb-12 sm:mb-16"
        >
          <div className="flex items-center justify-center gap-3 sm:gap-4">
            <TitleOrnament
              side="left"
              className="w-12 sm:w-24 lg:w-28 h-5 sm:h-6 text-primary/80 dark:text-accent/85 shrink-0"
            />
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-content leading-tight">
              {t('navlinks.content')}
            </h1>
            <TitleOrnament
              side="right"
              className="w-12 sm:w-24 lg:w-28 h-5 sm:h-6 text-primary/80 dark:text-accent/85 shrink-0"
            />
          </div>

          <p className="text-base sm:text-lg text-muted leading-relaxed max-w-2xl mx-auto">
            {t('contents_page.subtitle')}
          </p>
        </motion.header>

        <div className="space-y-20 sm:space-y-24">
          {/* ================= 1. QUICK INFO EDITORIAL LINE STRIP (BORDERLESS, CONNECTED HAIRLINE) ================= */}
          <motion.section
            variants={fadeUp}
            custom={0.06}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            aria-label={t('contents.additional_info.title')}
          >
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-7 sm:gap-y-8 lg:gap-y-0">
              {quickFacts.map((fact, idx) => {
                const Icon = fact.icon;
                const isFirst = idx === 0;
                const isLast = idx === quickFacts.length - 1;
                const isRowStartOnSm = idx % 2 === 0;

                return (
                  <div key={fact.id} className="min-w-0 space-y-2.5">
                    <dt className="flex items-center text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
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
                        <span className="whitespace-nowrap">{fact.label}</span>
                      </span>

                      {/* Continuous horizontal connector line stretching to the next column's icon */}
                      <span
                        className={`h-px flex-1 ml-3 ${
                          isLast
                            ? 'bg-gradient-to-r from-[#B87D14]/40 dark:from-accent/40 to-transparent'
                            : idx === 1
                              ? 'bg-gradient-to-r from-[#B87D14]/40 dark:from-accent/40 to-transparent lg:bg-none lg:bg-[#B87D14]/35 dark:lg:bg-accent/35 lg:mr-3'
                              : 'bg-gradient-to-r from-[#B87D14]/40 dark:from-accent/40 to-transparent sm:bg-none sm:bg-[#B87D14]/35 dark:sm:bg-accent/35 sm:mr-3'
                        }`}
                        aria-hidden="true"
                      />
                    </dt>

                    <dd
                      className={`text-base sm:text-lg font-extrabold text-content leading-snug pr-4 ${
                        isFirst
                          ? 'pl-[34px]'
                          : isRowStartOnSm
                            ? 'pl-[34px] lg:pl-0'
                            : 'pl-[34px] sm:pl-0'
                      }`}
                    >
                      {fact.value}
                      {fact.sub && (
                        <span className="block text-[11px] font-medium text-muted/85 leading-snug mt-1">
                          {fact.sub}
                        </span>
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </motion.section>

          {/* ================= 2. 9 MAIN SECTIONS — BACKGROUND-FREE EDITORIAL ACCORDION ================= */}
          <section className="space-y-8" aria-labelledby="contents-sections-heading">
            <div className="flex items-center gap-4">
              <h2
                id="contents-sections-heading"
                className="text-xl sm:text-2xl font-extrabold text-content tracking-tight"
              >
                {t('contents_page.sections_title')}
              </h2>
              <div className="h-px flex-1 bg-gradient-to-r from-border/80 to-transparent" />
              <span className="text-xs font-timer font-bold text-muted/75 tabular-nums">
                01 — 0{accordionSections.length}
              </span>
            </div>

            <div className="space-y-3">
              {accordionSections.map((section) => {
                const Icon = section.icon;
                const isOpen = openKey === section.key;
                const triggerId = `contents-accordion-trigger-${section.key}`;
                const panelId = `contents-accordion-panel-${section.key}`;

                return (
                  <div
                    key={section.key}
                    className={`rounded-2xl transition-all duration-300 ${
                      isOpen
                        ? 'bg-card shadow-[0_8px_30px_-10px_rgba(20,24,15,0.09)] dark:shadow-[0_10px_34px_-8px_rgba(0,0,0,0.52)]'
                        : 'bg-card/85 hover:bg-card shadow-[0_2px_16px_-6px_rgba(20,24,15,0.05)] dark:shadow-[0_4px_20px_-6px_rgba(0,0,0,0.35)]'
                    }`}
                  >
                    <h3 className="m-0">
                      <button
                        id={triggerId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleSection(section.key)}
                        className="group w-full px-5 sm:px-6 py-4 sm:py-5 flex items-start sm:items-center justify-between gap-4 sm:gap-6 text-left cursor-pointer focus-ring rounded-2xl transition-colors"
                      >
                        <div className="flex items-start sm:items-center gap-3.5 sm:gap-5 min-w-0 flex-1">
                          {/* Monospace Number */}
                          <span
                            className={`font-timer text-xs sm:text-sm font-bold tabular-nums pt-1 sm:pt-0 w-6 shrink-0 transition-colors duration-300 ${
                              isOpen
                                ? 'text-[#B87D14] dark:text-accent'
                                : 'text-muted/65 group-hover:text-[#B87D14] dark:group-hover:text-accent'
                            }`}
                          >
                            0{section.num}
                          </span>

                          {/* Borderless Uniform Gold Icon */}
                          <Icon
                            className="w-5 h-5 text-[#B87D14] dark:text-accent shrink-0 mt-0.5 sm:mt-0 stroke-[1.9] transition-transform duration-300 group-hover:scale-110"
                            aria-hidden="true"
                          />

                          {/* Title + Subtle Closed Preview */}
                          <div className="min-w-0 flex-1 space-y-1">
                            <span
                              className={`block text-base sm:text-lg font-extrabold leading-snug tracking-tight transition-colors duration-200 ${
                                isOpen
                                  ? 'text-primary dark:text-accent'
                                  : 'text-content group-hover:text-primary dark:group-hover:text-accent'
                              }`}
                            >
                              {section.title}
                            </span>

                            {section.shortDesc && !isOpen && (
                              <span className="block text-xs sm:text-sm text-muted leading-relaxed line-clamp-1">
                                {section.shortDesc}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Chevron Toggle (borderless & transparent when idle, accent pill when open) */}
                        <span
                          className={`shrink-0 mt-0.5 sm:mt-0 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                            isOpen
                              ? 'bg-accent text-accent-foreground rotate-180'
                              : 'bg-transparent text-muted group-hover:text-content rotate-0'
                          }`}
                          aria-hidden="true"
                        >
                          <ChevronDown className="w-4 h-4 stroke-[2.2]" />
                        </span>
                      </button>
                    </h3>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={triggerId}
                          initial={
                            shouldReduceMotion
                              ? { opacity: 1 }
                              : { height: 0, opacity: 0 }
                          }
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={
                            shouldReduceMotion
                              ? { opacity: 0 }
                              : { height: 0, opacity: 0 }
                          }
                          transition={{
                            duration: shouldReduceMotion ? 0.1 : 0.36,
                            ease: [0.4, 0, 0.2, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 sm:px-6 sm:pl-[88px] pb-5 sm:pb-6 pt-4 border-t border-border/50 space-y-5">
                            {section.description && (
                              <p className="text-sm sm:text-base text-content/90 leading-relaxed max-w-3xl">
                                {section.description}
                              </p>
                            )}

                            {section.details.length > 0 && (
                              <div className="space-y-3">
                                <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#B87D14] dark:text-accent">
                                  {t('contents_page.details_heading', 'Key Details')}
                                </div>
                                <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5">
                                  {section.details.map((line, lineIdx) => (
                                    <li
                                      key={lineIdx}
                                      className="flex items-start gap-2.5 text-xs sm:text-sm text-content/85 leading-relaxed"
                                    >
                                      <CheckCircle2
                                        className="w-4 h-4 text-[#B87D14] dark:text-accent shrink-0 mt-0.5 stroke-[2]"
                                        aria-hidden="true"
                                      />
                                      <span>{line}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {section.notes.length > 0 && (
                              <div className="space-y-2 pt-1">
                                {section.notes.map((noteText, noteIdx) => (
                                  <div
                                    key={noteIdx}
                                    className="flex items-start gap-2.5 text-xs sm:text-sm text-muted leading-relaxed"
                                  >
                                    <Info
                                      className="w-4 h-4 text-[#B87D14] dark:text-accent shrink-0 mt-0.5"
                                      aria-hidden="true"
                                    />
                                    <span>{noteText}</span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Contextual Quick Actions for Location (#1) and Nominations (#6) */}
                            {section.key === '1' && (
                              <div className="flex flex-wrap items-center gap-5 pt-1">
                                <a
                                  href={siteConfig.arda_khiva_map_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="group/link inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-primary dark:text-accent hover:underline underline-offset-4 focus-ring rounded"
                                >
                                  <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                                  <span>{t('contact.open_in_maps', 'Open in Maps')}</span>
                                  <ArrowUpRight
                                    className="w-3.5 h-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                                    aria-hidden="true"
                                  />
                                </a>

                                <a
                                  href={siteConfig.khiva_360}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="group/link inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-content hover:text-primary dark:hover:text-accent hover:underline underline-offset-4 transition-colors focus-ring rounded"
                                >
                                  <Compass
                                    className="w-4 h-4 text-[#B87D14] dark:text-accent shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>{t('contact.virtual_tour', 'Khiva 360°')}</span>
                                  <ArrowUpRight
                                    className="w-3.5 h-3.5 text-muted group-hover/link:text-primary dark:group-hover/link:text-accent transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                                    aria-hidden="true"
                                  />
                                </a>
                              </div>
                            )}

                            {section.key === '6' && (
                              <div className="pt-1">
                                <Link
                                  to="/nomination"
                                  className="group/link inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-primary dark:text-accent hover:underline underline-offset-4 focus-ring rounded"
                                >
                                  <Trophy className="w-4 h-4 shrink-0" aria-hidden="true" />
                                  <span>
                                    {t(
                                      'about_page.zones.nomination_link',
                                      'Explore Nominations'
                                    )}
                                  </span>
                                  <ArrowRight
                                    className="w-3.5 h-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5"
                                    aria-hidden="true"
                                  />
                                </Link>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ================= 3. ADDITIONAL FESTIVAL ELEMENTS — OPTION A: 2-COLUMN EDITORIAL CATALOG LIST ================= */}
          {extraElements.length > 0 && (
            <section className="space-y-7" aria-labelledby="extra-elements-heading">
              <div className="flex items-center gap-4">
                <h2
                  id="extra-elements-heading"
                  className="text-xl sm:text-2xl font-extrabold text-content tracking-tight"
                >
                  {t('contents.additional_elements.title')}
                </h2>
                <div className="h-px flex-1 bg-gradient-to-r from-border/80 to-transparent" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 xl:gap-x-14">
                {extraElements.map((label, idx) => {
                  const meta = EXTRA_ELEMENT_META[idx] || { icon: Sparkles };
                  const Icon = meta.icon;
                  const isLink = Boolean(meta.to || meta.href);

                  const inner = (
                    <>
                      <Icon
                        className="w-5 h-5 text-[#B87D14] dark:text-accent shrink-0 stroke-[1.9] transition-transform duration-300 group-hover:scale-110"
                        aria-hidden="true"
                      />
                      <span
                        className={`text-sm sm:text-base font-bold leading-snug flex-1 transition-colors ${
                          isLink
                            ? 'text-content group-hover:text-primary dark:group-hover:text-accent'
                            : 'text-content'
                        }`}
                      >
                        {label}
                      </span>
                      {isLink ? (
                        <ArrowUpRight
                          className="w-4 h-4 text-[#B87D14] dark:text-accent shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      ) : (
                        <span className="text-[11px] font-timer font-bold text-muted/55 tabular-nums shrink-0">
                          0{idx + 1}
                        </span>
                      )}
                    </>
                  );

                  const rowClasses =
                    'group py-4 sm:py-5 border-b border-border/65 flex items-center gap-3.5 focus-ring';

                  if (meta.to) {
                    return (
                      <Link key={idx} to={meta.to} className={rowClasses}>
                        {inner}
                      </Link>
                    );
                  }

                  if (meta.href) {
                    return (
                      <a
                        key={idx}
                        href={meta.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={rowClasses}
                      >
                        {inner}
                      </a>
                    );
                  }

                  return (
                    <div key={idx} className={rowClasses}>
                      {inner}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* ================= 4. OFFICIAL ORGANIZING COMMITTEE — OPEN 2-COLUMN EDITORIAL BAND ================= */}
          <motion.section
            variants={fadeUp}
            custom={0.08}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            aria-labelledby="contents-contacts-heading"
            className="border-t border-border/75 pt-10 sm:pt-12"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start lg:items-center">
              {/* Left: Heading, Description & Contact Page Link */}
              <div className="lg:col-span-6 space-y-4">
                <h2
                  id="contents-contacts-heading"
                  className="text-xl sm:text-2xl font-extrabold text-content tracking-tight"
                >
                  {t('contents_page.official_contacts_title')}
                </h2>
                <p className="text-sm sm:text-base text-muted leading-relaxed max-w-xl">
                  {t('contents_page.official_contacts_desc')}
                </p>

                <div className="pt-1">
                  <Link
                    to="/contact"
                    className="group inline-flex items-center gap-2.5 pr-4 pl-2 py-1.5 rounded-full bg-card/85 hover:bg-accent text-xs sm:text-sm font-bold text-content hover:text-accent-foreground transition-all focus-ring shadow-xs"
                  >
                    <span className="w-8 h-8 rounded-full flex items-center justify-center bg-accent/20 text-[#B87D14] dark:text-accent group-hover:bg-black/10 group-hover:text-accent-foreground transition-colors">
                      <ArrowRight
                        className="w-4 h-4 stroke-[2.2] transition-transform duration-300 ease-out group-hover:-rotate-45"
                        aria-hidden="true"
                      />
                    </span>
                    <span>{t('contents_page.contact_page_btn')}</span>
                  </Link>
                </div>
              </div>

              {/* Right: Direct Scannable Phone Numbers & Email (Card-Free) */}
              <div className="lg:col-span-6 lg:border-l lg:border-border/65 lg:pl-10 space-y-4">
                {siteConfig.phone.map((rawPhone) => (
                  <a
                    key={rawPhone}
                    href={`tel:${rawPhone}`}
                    className="group flex items-center gap-3.5 text-base sm:text-xl font-bold text-content hover:text-primary dark:hover:text-accent transition-colors font-timer tabular-nums focus-ring rounded w-fit"
                  >
                    <Phone
                      className="w-5 h-5 text-[#B87D14] dark:text-accent shrink-0 transition-transform duration-200 group-hover:scale-110"
                      aria-hidden="true"
                    />
                    <span>{formatPhoneDisplay(rawPhone)}</span>
                  </a>
                ))}

                <a
                  href={`mailto:${siteConfig.email}`}
                  className="group flex items-center gap-3.5 text-sm sm:text-base font-bold text-content hover:text-primary dark:hover:text-accent transition-colors focus-ring rounded w-fit pt-1"
                >
                  <Mail
                    className="w-5 h-5 text-[#B87D14] dark:text-accent shrink-0 transition-transform duration-200 group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <span>{siteConfig.email}</span>
                </a>
              </div>
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  );
};
