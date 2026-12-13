import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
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
  ChevronLeft,
  ChevronRight,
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
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { siteConfig } from '../config/siteConfig';
import {
  GirihPattern,
  KhivaTilePattern,
  TitleOrnament,
} from '../components/DecorativePattern';
import { MobileBottomSheet, useIsMobile } from '../components/MobileBottomSheet';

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
  const isMobile = useIsMobile();
  const [activeKey, setActiveKey] = useState(null);

  const activeIndex = useMemo(
    () => CONTENT_SECTIONS.findIndex((s) => s.key === activeKey),
    [activeKey]
  );
  const activeSection = activeIndex >= 0 ? CONTENT_SECTIONS[activeIndex] : null;

  // Desktop modal scroll lock & keyboard navigation (Esc / Left / Right)
  useEffect(() => {
    if (!activeKey || isMobile) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveKey(null);
      } else if (e.key === 'ArrowRight' && activeIndex >= 0) {
        const next = CONTENT_SECTIONS[(activeIndex + 1) % CONTENT_SECTIONS.length];
        setActiveKey(next.key);
      } else if (e.key === 'ArrowLeft' && activeIndex >= 0) {
        const prev =
          CONTENT_SECTIONS[
            (activeIndex - 1 + CONTENT_SECTIONS.length) % CONTENT_SECTIONS.length
          ];
        setActiveKey(prev.key);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeKey, activeIndex, isMobile]);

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

  const quickInfoCards = [
    {
      id: 'location',
      icon: MapPin,
      label: t('contents.additional_info.items.location', 'Manzil:').replace(/:$/, ''),
      value: t('contents.additional_info.values.location', 'Xiva şahar, Arda Xiva'),
      useAccent: true,
    },
    {
      id: 'date',
      icon: CalendarDays,
      label: t('contents.additional_info.items.date', 'Sana:').replace(/:$/, ''),
      value: displayDate,
      sub: !siteConfig.festivalSchedule?.exactDate
        ? t('contents_page.date_tba_note')
        : null,
      useAccent: false,
    },
    {
      id: 'time',
      icon: Clock,
      label: t('contents.additional_info.items.time', 'Vaqt:').replace(/:$/, ''),
      value: displayHours,
      useAccent: true,
    },
    {
      id: 'prize',
      icon: Award,
      label: t('contents.additional_info.items.prize', 'Asosiy mukofot:').replace(/:$/, ''),
      value: t('contents.additional_info.values.prize', 'Chevrolet Tracker'),
      useAccent: false,
    },
  ];

  // Build active modal detail content
  const activeDetail = useMemo(() => {
    if (!activeSection) return null;
    const itemData = t(`contents.menuItems.${activeSection.key}`, {
      returnObjects: true,
    });
    if (!itemData || typeof itemData !== 'object') return null;

    const info = itemData.detailedInfo || {};
    const details = Array.isArray(info.details)
      ? info.details.filter((d) => typeof d === 'string' && d.trim())
      : [];
    const notes = extractNoteTexts(info.note);

    return {
      ...activeSection,
      title: itemData.title || '',
      shortDesc: itemData.shortDesc || '',
      description: info.description || '',
      details,
      notes,
    };
  }, [activeSection, t]);

  const handleNavigateSection = (dir) => {
    if (activeIndex < 0) return;
    const nextIdx =
      (activeIndex + dir + CONTENT_SECTIONS.length) % CONTENT_SECTIONS.length;
    setActiveKey(CONTENT_SECTIONS[nextIdx].key);
  };

  const renderModalBody = (detail) => {
    if (!detail) return null;
    return (
      <div className="space-y-5">
        {detail.description && (
          <p className="text-sm sm:text-base text-content/90 leading-relaxed font-medium">
            {detail.description}
          </p>
        )}

        {detail.details.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-primary dark:text-accent">
              {t('contents_page.details_heading', 'Key Details')}
            </h4>
            <ul className="space-y-2.5">
              {detail.details.map((line, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-2xl bg-body/80 dark:bg-body/55 px-4 py-3 text-xs sm:text-sm text-content/85 leading-relaxed"
                >
                  <CheckCircle2
                    className="w-4 h-4 text-primary dark:text-accent shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {detail.notes.length > 0 && (
          <div className="space-y-2">
            {detail.notes.map((noteText, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 rounded-2xl bg-accent/12 border border-accent/30 px-4 py-3 text-xs sm:text-sm text-content/90 leading-relaxed"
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
        {detail.key === '1' && (
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <a
              href={siteConfig.arda_khiva_map_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-accent-foreground text-xs font-bold transition-colors focus-ring"
            >
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('contact.open_in_maps', 'Open in Maps')}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <a
              href={siteConfig.khiva_360}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-body hover:bg-primary/10 border border-border text-content text-xs font-bold transition-colors focus-ring"
            >
              <Compass className="w-3.5 h-3.5 text-primary dark:text-accent" aria-hidden="true" />
              <span>{t('contact.virtual_tour', 'Khiva 360°')}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
            </a>
          </div>
        )}

        {detail.key === '6' && (
          <div className="pt-2">
            <Link
              to="/nomination"
              onClick={() => setActiveKey(null)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-accent-foreground text-xs font-bold transition-colors focus-ring"
            >
              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('about_page.zones.nomination_link', 'Explore Nominations')}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        )}

        {/* Prev / Next Section Switcher */}
        <div className="flex items-center justify-between gap-3 pt-4 border-t border-border/70">
          <button
            type="button"
            onClick={() => handleNavigateSection(-1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-body hover:bg-primary/10 text-xs font-bold text-content transition-colors cursor-pointer focus-ring"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t('ui.prev', 'Previous')}</span>
          </button>

          <span className="text-xs font-timer font-bold text-muted tabular-nums">
            0{detail.num} / 0{CONTENT_SECTIONS.length}
          </span>

          <button
            type="button"
            onClick={() => handleNavigateSection(1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-body hover:bg-primary/10 text-xs font-bold text-content transition-colors cursor-pointer focus-ring"
          >
            <span>{t('ui.next', 'Next')}</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="relative overflow-hidden min-h-[75vh]">
        {/* Layered Khiva Ornamental Background */}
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
            className="absolute top-[16%] -left-24 w-[360px] h-[360px] text-primary dark:text-accent opacity-[0.15] dark:opacity-[0.22]"
          />
          <GirihPattern
            id="contents-page-girih-2"
            className="absolute top-[52%] -right-24 w-[420px] h-[420px] opacity-[0.15] dark:opacity-[0.32]"
          />
          <GirihPattern
            id="contents-page-girih-3"
            className="absolute -bottom-24 -left-20 w-[380px] h-[380px] opacity-[0.15] dark:opacity-[0.30]"
          />
          <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[500px] h-[420px] bg-accent/10 dark:bg-accent/[0.05] rounded-full blur-[150px]" />
        </div>

        <div className="container max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-20 relative z-10">
          {/* Clean Page Title Header */}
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

          <div className="space-y-16 sm:space-y-20">
            {/* Quick Info Strip (4 Borderless Elevated Cards) */}
            <section aria-label={t('contents.additional_info.title')}>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {quickInfoCards.map((card, idx) => {
                  const Icon = card.icon;
                  return (
                    <motion.div
                      key={card.id}
                      variants={fadeUp}
                      custom={0.04 * idx}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true, amount: 0.2 }}
                      className="rounded-2xl bg-card p-5 shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] flex items-start gap-4"
                    >
                      <span
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                          card.useAccent
                            ? 'bg-accent/15 text-[#B87D14] dark:text-accent'
                            : 'bg-primary/15 text-primary'
                        }`}
                      >
                        <Icon className="w-5 h-5 stroke-[2]" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 space-y-1">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-muted">
                          {card.label}
                        </div>
                        <div className="text-sm sm:text-base font-extrabold text-content leading-snug">
                          {card.value}
                        </div>
                        {card.sub && (
                          <p className="text-[11px] text-muted/85 leading-snug">
                            {card.sub}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </section>

            {/* 9 Interactive Contents Sections — Variant A (3-Column Grid + Modal/BottomSheet) */}
            <section className="space-y-7" aria-labelledby="contents-sections-heading">
              <div className="flex items-center gap-3">
                <h2
                  id="contents-sections-heading"
                  className="text-xl sm:text-2xl font-extrabold text-content"
                >
                  {t('contents_page.sections_title')}
                </h2>
                <div className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {CONTENT_SECTIONS.map((section, idx) => {
                  const Icon = section.icon;
                  const title = t(
                    `contents.menuItems.${section.key}.title`,
                    `Section ${section.num}`
                  );
                  const shortDesc = t(
                    `contents.menuItems.${section.key}.shortDesc`,
                    ''
                  );
                  const useAccent = idx % 2 === 0;

                  return (
                    <motion.button
                      key={section.key}
                      type="button"
                      variants={fadeUp}
                      custom={Math.min(idx * 0.04, 0.28)}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true, amount: 0.15 }}
                      onClick={() => setActiveKey(section.key)}
                      className="group text-left w-full rounded-2xl bg-card p-6 shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] hover:shadow-[0_14px_34px_-10px_rgba(0,0,0,0.12)] dark:hover:shadow-[0_16px_38px_-8px_rgba(0,0,0,0.65)] transition-shadow duration-300 flex flex-col justify-between gap-5 cursor-pointer focus-ring"
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-3">
                          <span
                            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${
                              useAccent
                                ? 'bg-accent/15 text-[#B87D14] dark:text-accent'
                                : 'bg-primary/15 text-primary'
                            }`}
                          >
                            <Icon className="w-5 h-5 stroke-[1.9]" aria-hidden="true" />
                          </span>

                          <span className="text-xs font-timer font-bold text-muted/65 tabular-nums">
                            0{section.num}
                          </span>
                        </div>

                        <div className="space-y-2">
                          <h3 className="text-base sm:text-lg font-extrabold text-content group-hover:text-primary dark:group-hover:text-accent leading-snug transition-colors">
                            {title}
                          </h3>
                          {shortDesc && (
                            <p className="text-xs sm:text-sm text-muted leading-relaxed line-clamp-2">
                              {shortDesc}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <span className="inline-flex items-center gap-2 pl-3.5 pr-1.5 py-1.5 rounded-full bg-body border border-border group-hover:bg-accent group-hover:border-accent text-xs font-bold text-content group-hover:text-accent-foreground transition-all duration-200 w-fit">
                          <span>{t('contents_page.details_btn', 'Details')}</span>
                          <span
                            className="w-6 h-6 rounded-full bg-accent/20 text-[#B87D14] dark:text-accent group-hover:bg-black/10 group-hover:text-accent-foreground flex items-center justify-center transition-colors"
                            aria-hidden="true"
                          >
                            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 ease-out group-hover:-rotate-45" />
                          </span>
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </section>

            {/* 8 Additional Festival Elements */}
            {extraElements.length > 0 && (
              <section className="space-y-7" aria-labelledby="extra-elements-heading">
                <div className="flex items-center gap-3">
                  <h2
                    id="extra-elements-heading"
                    className="text-xl sm:text-2xl font-extrabold text-content"
                  >
                    {t('contents.additional_elements.title')}
                  </h2>
                  <div className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {extraElements.map((label, idx) => {
                    const meta = EXTRA_ELEMENT_META[idx] || { icon: Sparkles };
                    const Icon = meta.icon;
                    const isAccent = idx % 2 === 0;

                    const inner = (
                      <>
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            isAccent
                              ? 'bg-accent/15 text-[#B87D14] dark:text-accent'
                              : 'bg-primary/15 text-primary'
                          }`}
                        >
                          <Icon className="w-5 h-5 stroke-[1.9]" aria-hidden="true" />
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-content leading-snug flex-1">
                          {label}
                        </span>
                        {(meta.to || meta.href) && (
                          <ArrowUpRight
                            className="w-4 h-4 text-muted group-hover:text-primary dark:group-hover:text-accent shrink-0 transition-colors"
                            aria-hidden="true"
                          />
                        )}
                      </>
                    );

                    const cardClasses =
                      'group rounded-2xl bg-card p-4 sm:p-5 shadow-[0_4px_20px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_24px_-6px_rgba(0,0,0,0.4)] hover:shadow-lg transition-shadow duration-300 flex items-center gap-3.5 focus-ring';

                    if (meta.to) {
                      return (
                        <Link key={idx} to={meta.to} className={cardClasses}>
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
                          className={cardClasses}
                        >
                          {inner}
                        </a>
                      );
                    }

                    return (
                      <div key={idx} className={cardClasses}>
                        {inner}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Official Organizing Committee Contact Strip (using real siteConfig numbers) */}
            <section
              aria-labelledby="contents-contacts-heading"
              className="rounded-3xl bg-card p-6 sm:p-8 shadow-[0_4px_28px_-8px_rgba(0,0,0,0.07)] dark:shadow-[0_8px_32px_-8px_rgba(0,0,0,0.45)] flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            >
              <div className="space-y-2 max-w-xl">
                <h2
                  id="contents-contacts-heading"
                  className="text-xl sm:text-2xl font-extrabold text-content"
                >
                  {t('contents_page.official_contacts_title')}
                </h2>
                <p className="text-sm text-muted leading-relaxed">
                  {t('contents_page.official_contacts_desc')}
                </p>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2">
                  {siteConfig.phone.map((rawPhone) => (
                    <a
                      key={rawPhone}
                      href={`tel:${rawPhone}`}
                      className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-content hover:text-primary dark:hover:text-accent transition-colors font-timer tabular-nums focus-ring rounded"
                    >
                      <Phone className="w-4 h-4 text-primary dark:text-accent shrink-0" aria-hidden="true" />
                      <span>{formatPhoneDisplay(rawPhone)}</span>
                    </a>
                  ))}
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-content hover:text-primary dark:hover:text-accent transition-colors focus-ring rounded"
                  >
                    <Mail className="w-4 h-4 text-[#B87D14] dark:text-accent shrink-0" aria-hidden="true" />
                    <span>{siteConfig.email}</span>
                  </a>
                </div>
              </div>

              <div className="shrink-0">
                <Link
                  to="/contact"
                  className="group inline-flex items-center gap-2.5 pr-4 pl-2 py-1.5 rounded-full bg-body border border-border hover:bg-accent hover:border-accent text-xs sm:text-sm font-bold text-content hover:text-accent-foreground transition-all focus-ring"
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
            </section>
          </div>
        </div>
      </div>

      {/* Mobile Detail Bottom Sheet */}
      {isMobile && (
        <MobileBottomSheet
          isOpen={Boolean(activeDetail)}
          onClose={() => setActiveKey(null)}
          title={activeDetail ? `0${activeDetail.num}. ${activeDetail.title}` : ''}
          subtitle={activeDetail?.shortDesc}
          closeLabel={t('section.close', 'Close')}
        >
          {renderModalBody(activeDetail)}
        </MobileBottomSheet>
      )}

      {/* Desktop Centered Detail Modal */}
      {!isMobile &&
        typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {activeDetail && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setActiveKey(null)}
                className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-sm hidden sm:flex items-center justify-center p-4 sm:p-6"
                role="dialog"
                aria-modal="true"
                aria-label={activeDetail.title}
              >
                <motion.div
                  key={activeDetail.key}
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 12 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-2xl max-h-[85vh] rounded-3xl bg-card border border-border shadow-2xl flex flex-col overflow-hidden"
                >
                  {/* Sticky Modal Header */}
                  <div className="px-6 py-5 border-b border-border flex items-start justify-between gap-4 shrink-0">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <span className="w-11 h-11 rounded-2xl bg-accent/15 text-[#B87D14] dark:text-accent flex items-center justify-center shrink-0">
                        <activeDetail.icon className="w-5 h-5 stroke-[2]" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[11px] font-timer font-bold uppercase tracking-wider text-primary dark:text-accent">
                          0{activeDetail.num} / 0{CONTENT_SECTIONS.length}
                        </div>
                        <h3 className="text-lg sm:text-xl font-extrabold text-content leading-snug">
                          {activeDetail.title}
                        </h3>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveKey(null)}
                      aria-label={t('section.close', 'Close')}
                      className="w-9 h-9 rounded-full bg-body hover:bg-primary/10 border border-border text-muted hover:text-content flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-ring"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Scrollable Detail Content */}
                  <div className="p-6 overflow-y-auto">
                    {renderModalBody(activeDetail)}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
};
