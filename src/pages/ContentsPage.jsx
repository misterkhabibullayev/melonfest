import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Crown,
  Download,
  Expand,
  ExternalLink,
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
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { siteConfig } from '../config/siteConfig';
import {
  GirihPattern,
  KhivaTilePattern,
  TitleOrnament,
} from '../components/DecorativePattern';
import {
  ARTIST_DAYS,
  CRAFT_PHOTOS,
  FESTIVAL_ARTISTS,
  MERCH_PHOTOS,
  VENUE_PHOTOS,
  formatAugustDay,
  getAllDaysLabel,
} from '../data/contentsMedia';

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

const ArtistPortraitCard = ({ artist, dayLabel, onOpen }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const showPhoto = Boolean(artist.image) && !imgFailed;

  const initials = useMemo(() => {
    const words = artist.name.trim().split(/\s+/);
    return words
      .slice(0, 2)
      .map((w) => w[0] || '')
      .join('')
      .toUpperCase();
  }, [artist.name]);

  return (
    <button
      type="button"
      onClick={onOpen}
      disabled={!showPhoto}
      aria-label={`${artist.name} — ${dayLabel}`}
      className="group relative aspect-square w-full text-left rounded-2xl overflow-hidden bg-[#181E12] shadow-sm shadow-black/10 dark:shadow-black/40 cursor-pointer disabled:cursor-default focus-ring"
    >
      {showPhoto ? (
        <img
          src={artist.image}
          alt={artist.name}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:scale-105"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-[#2B371F] via-[#1C2414] to-[#12170D] flex flex-col items-center justify-center gap-2 pb-8">
          <Mic2
            className="w-7 h-7 text-accent/80 stroke-[1.6]"
            aria-hidden="true"
          />
          <span className="font-display text-xl font-black tracking-wider text-white/75">
            {initials}
          </span>
        </div>
      )}

      {/* Soft editorial bottom scrim */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1009]/92 via-[#0D1009]/30 to-transparent"
        aria-hidden="true"
      />

      {/* Top-Left Performance Date Pill */}
      <div className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md text-[10px] sm:text-[11px] font-bold text-accent tracking-wide">
        <CalendarDays className="w-3 h-3 shrink-0" aria-hidden="true" />
        <span>{dayLabel}</span>
      </div>

      {/* Top-Right Subtle Expand Hint on Hover */}
      {showPhoto && (
        <span
          className="pointer-events-none absolute top-2.5 right-2.5 z-10 w-7 h-7 rounded-full bg-black/45 backdrop-blur-md text-white/90 opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all duration-200 flex items-center justify-center"
          aria-hidden="true"
        >
          <Expand className="w-3.5 h-3.5" />
        </span>
      )}

      {/* Bottom Artist Name */}
      <div className="absolute inset-x-0 bottom-0 z-10 p-3 sm:p-3.5">
        <h4 className="text-xs sm:text-sm font-extrabold text-white leading-snug line-clamp-2 drop-shadow-sm">
          {artist.name}
        </h4>
      </div>
    </button>
  );
};

export const ContentsPage = () => {
  const { t, i18n } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const [openKey, setOpenKey] = useState('1');
  const [selectedArtistDay, setSelectedArtistDay] = useState('all');
  const [lightboxState, setLightboxState] = useState(null); // { photos: [], index: 0 }
  const touchStartXRef = useRef(null);
  const thumbRefs = useRef({});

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
        // Section #8 has a dedicated structured artist lineup, so ignore its legacy single-date stub note
        const notes =
          section.key === '8' ? [] : extractNoteTexts(info.note);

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

  const visibleArtists = useMemo(() => {
    if (selectedArtistDay === 'all') return FESTIVAL_ARTISTS;
    return FESTIVAL_ARTISTS.filter((a) => a.day === selectedArtistDay);
  }, [selectedArtistDay]);

  const artistLightboxPhotos = useMemo(
    () =>
      visibleArtists.map((artist) => ({
        src: artist.image,
        alt: artist.name,
        caption: formatAugustDay(artist.day, i18n.language),
      })),
    [visibleArtists, i18n.language]
  );

  const artistCountByDay = useMemo(() => {
    const counts = { all: FESTIVAL_ARTISTS.length };
    ARTIST_DAYS.forEach((d) => {
      counts[d] = FESTIVAL_ARTISTS.filter((a) => a.day === d).length;
    });
    return counts;
  }, []);

  const toggleSection = (key) => {
    setOpenKey((prev) => (prev === key ? null : key));
  };

  const openLightbox = useCallback((photos, index) => {
    setLightboxState({ photos, index });
  }, []);

  const navigateLightbox = useCallback((dir) => {
    setLightboxState((prev) => {
      if (!prev || !prev.photos.length) return prev;
      const nextIndex = (prev.index + dir + prev.photos.length) % prev.photos.length;
      return { ...prev, index: nextIndex };
    });
  }, []);

  const handleDownloadLightboxPhoto = useCallback(async (photo) => {
    if (!photo?.src) return;
    const filename =
      photo.src.split('/').pop()?.split('?')[0] || 'qovun-sayli-photo.webp';
    try {
      const response = await fetch(photo.src);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(photo.src, '_blank', 'noopener,noreferrer');
    }
  }, []);

  // Auto-scroll active thumbnail into view in Lightbox strip
  useEffect(() => {
    if (!lightboxState) return;
    const el = thumbRefs.current[lightboxState.index];
    if (el) {
      el.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [lightboxState]);

  // Lightbox scroll lock & keyboard navigation
  useEffect(() => {
    if (!lightboxState) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxState(null);
      else if (e.key === 'ArrowRight') navigateLightbox(1);
      else if (e.key === 'ArrowLeft') navigateLightbox(-1);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxState, navigateLightbox]);

  return (
    <>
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

            {/* ================= 2. 9 MAIN SECTIONS — RICH EDITORIAL ACCORDION ================= */}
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
                  const useSingleColDetails = section.details.length > 6;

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
                            <div className="px-5 sm:px-6 sm:pl-[88px] pb-6 sm:pb-7 pt-4 border-t border-border/50 space-y-6">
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
                                  <ul
                                    className={
                                      useSingleColDetails
                                        ? 'space-y-3'
                                        : 'grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5'
                                    }
                                  >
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
                                <div className="space-y-2">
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

                              {/* Section #1: Authentic Venue & Entrance Photo Grid (4 photos + lightbox) */}
                              {section.key === '1' && (
                                <div className="space-y-5">
                                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                                    {VENUE_PHOTOS.map((photo, pIdx) => (
                                      <button
                                        key={photo.src}
                                        type="button"
                                        onClick={() => openLightbox(VENUE_PHOTOS, pIdx)}
                                        className="group/photo relative aspect-[4/3] rounded-2xl overflow-hidden bg-body cursor-pointer focus-ring"
                                        aria-label={photo.alt}
                                      >
                                        <img
                                          src={photo.src}
                                          alt={photo.alt}
                                          loading="lazy"
                                          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover/photo:scale-105"
                                        />
                                        <span
                                          className="pointer-events-none absolute inset-0 bg-black/0 group-hover/photo:bg-black/25 transition-colors duration-300 flex items-center justify-center"
                                          aria-hidden="true"
                                        >
                                          <Expand className="w-4 h-4 text-white opacity-0 group-hover/photo:opacity-100 scale-90 group-hover/photo:scale-100 transition-all duration-300" />
                                        </span>
                                      </button>
                                    ))}
                                  </div>

                                  <div className="flex flex-wrap items-center gap-5">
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
                                </div>
                              )}

                              {/* Section #5: Craft & Participants Showcase Photos (4 photos + lightbox) */}
                              {section.key === '5' && (
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                                  {CRAFT_PHOTOS.map((photo, pIdx) => (
                                    <button
                                      key={photo.src}
                                      type="button"
                                      onClick={() => openLightbox(CRAFT_PHOTOS, pIdx)}
                                      className="group/photo relative aspect-[4/3] rounded-2xl overflow-hidden bg-body cursor-pointer focus-ring"
                                      aria-label={photo.alt}
                                    >
                                      <img
                                        src={photo.src}
                                        alt={photo.alt}
                                        loading="lazy"
                                        className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover/photo:scale-105"
                                      />
                                      <span
                                        className="pointer-events-none absolute inset-0 bg-black/0 group-hover/photo:bg-black/25 transition-colors duration-300 flex items-center justify-center"
                                        aria-hidden="true"
                                      >
                                        <Expand className="w-4 h-4 text-white opacity-0 group-hover/photo:opacity-100 scale-90 group-hover/photo:scale-100 transition-all duration-300" />
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              )}

                              {/* Section #6: Official Nominations Announcement Notice & Link */}
                              {section.key === '6' && (
                                <div className="space-y-4">
                                  <div className="flex items-start gap-2.5 text-xs sm:text-sm font-semibold text-content/90 leading-relaxed">
                                    <CalendarDays
                                      className="w-4 h-4 text-[#B87D14] dark:text-accent shrink-0 mt-0.5"
                                      aria-hidden="true"
                                    />
                                    <span>
                                      {t(
                                        'nominations_page.announcement_title',
                                        "Nominatsiyalar 5-avgust kuni komissiya a'zolari tomonidan e'lon qilinadi"
                                      )}
                                    </span>
                                  </div>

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

                              {/* Section #8: Scheduled Artists Lineup with Day Filter Tabs (7, 8, 9 August) */}
                              {section.key === '8' && (
                                <div className="space-y-5">
                                  {/* Clean Day Filter Tabs */}
                                  <div
                                    className="flex flex-wrap items-center gap-2"
                                    role="tablist"
                                    aria-label={section.title}
                                  >
                                    {['all', ...ARTIST_DAYS].map((dayValue) => {
                                      const isSelected = selectedArtistDay === dayValue;
                                      const label =
                                        dayValue === 'all'
                                          ? getAllDaysLabel(i18n.language)
                                          : formatAugustDay(dayValue, i18n.language);
                                      return (
                                        <button
                                          key={dayValue}
                                          type="button"
                                          role="tab"
                                          aria-selected={isSelected}
                                          onClick={() => setSelectedArtistDay(dayValue)}
                                          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer focus-ring ${
                                            isSelected
                                              ? 'bg-accent text-accent-foreground shadow-xs'
                                              : 'bg-body hover:bg-primary/10 text-muted hover:text-content'
                                          }`}
                                        >
                                          <span>{label}</span>
                                          <span
                                            className={`font-timer text-[10px] tabular-nums ${
                                              isSelected
                                                ? 'text-accent-foreground/80'
                                                : 'text-muted/70'
                                            }`}
                                          >
                                            {artistCountByDay[dayValue]}
                                          </span>
                                        </button>
                                      );
                                    })}
                                  </div>

                                  {/* Artist Portrait Grid */}
                                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-3.5">
                                    {visibleArtists.map((artist, artistIdx) => (
                                      <ArtistPortraitCard
                                        key={artist.id}
                                        artist={artist}
                                        dayLabel={formatAugustDay(artist.day, i18n.language)}
                                        onOpen={() => openLightbox(artistLightboxPhotos, artistIdx)}
                                      />
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Section #9: Official Festival Apparel & Merch Showcase (3 studio frames + lightbox) */}
                              {section.key === '9' && (
                                <div className="grid grid-cols-3 gap-2.5 sm:gap-4 max-w-2xl">
                                  {MERCH_PHOTOS.map((photo, pIdx) => (
                                    <button
                                      key={photo.src}
                                      type="button"
                                      onClick={() => openLightbox(MERCH_PHOTOS, pIdx)}
                                      className="group/photo relative aspect-square rounded-2xl overflow-hidden bg-white p-3 sm:p-4 flex items-center justify-center shadow-xs cursor-pointer focus-ring"
                                      aria-label={photo.alt}
                                    >
                                      <img
                                        src={photo.src}
                                        alt={photo.alt}
                                        loading="lazy"
                                        className="w-full h-full object-contain transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover/photo:scale-105"
                                      />
                                      <span
                                        className="pointer-events-none absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/5 text-black/60 opacity-0 group-hover/photo:opacity-100 transition-opacity duration-200 flex items-center justify-center"
                                        aria-hidden="true"
                                      >
                                        <Expand className="w-3.5 h-3.5" />
                                      </span>
                                    </button>
                                  ))}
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

      {/* Enhanced Portal Photo Lightbox with Download, Open Full, Touch Swipe & Thumbnail Strip (matches GalleryPage) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {lightboxState && lightboxState.photos[lightboxState.index] && (() => {
              const activePhoto = lightboxState.photos[lightboxState.index];
              const totalPhotos = lightboxState.photos.length;
              return (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setLightboxState(null)}
                  onTouchStart={(e) => {
                    touchStartXRef.current = e.touches[0]?.clientX ?? null;
                  }}
                  onTouchEnd={(e) => {
                    if (touchStartXRef.current === null) return;
                    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
                    const delta = endX - touchStartXRef.current;
                    touchStartXRef.current = null;
                    if (Math.abs(delta) > 50 && totalPhotos > 1) {
                      navigateLightbox(delta < 0 ? 1 : -1);
                    }
                  }}
                  className="fixed inset-0 z-[9500] bg-black/90 backdrop-blur-md flex flex-col justify-between p-3 sm:p-6"
                  role="dialog"
                  aria-modal="true"
                  aria-label={activePhoto.alt}
                >
                  {/* Top Bar: Counter + Open Full + Download + Close */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center justify-between gap-3 z-20"
                  >
                    <div className="px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-white font-timer text-xs sm:text-sm font-bold tabular-nums">
                      {lightboxState.index + 1} / {totalPhotos}
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={activePhoto.src}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors focus-ring"
                        aria-label={t('gallery_page.open_full', "To'liq o'lchamda ochish")}
                        title={t('gallery_page.open_full', "To'liq o'lchamda ochish")}
                      >
                        <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      </a>

                      <button
                        type="button"
                        onClick={() => handleDownloadLightboxPhoto(activePhoto)}
                        className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer focus-ring"
                        aria-label={t('gallery_page.download', 'Yuklab olish')}
                        title={t('gallery_page.download', 'Yuklab olish')}
                      >
                        <Download className="w-4 h-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setLightboxState(null)}
                        className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer focus-ring"
                        aria-label={t('section.close', 'Yopish')}
                        title={t('section.close', 'Yopish')}
                      >
                        <X className="w-5 h-5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Center Photo Stage */}
                  <div className="relative flex-1 flex flex-col items-center justify-center my-3 sm:my-4 min-h-0 gap-3">
                    {totalPhotos > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigateLightbox(-1);
                          }}
                          aria-label={t('ui.prev', 'Oldingi')}
                          className="absolute left-1 sm:left-3 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/50 sm:bg-white/10 hover:bg-accent hover:text-accent-foreground border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer focus-ring"
                        >
                          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigateLightbox(1);
                          }}
                          aria-label={t('ui.next', 'Keyingi')}
                          className="absolute right-1 sm:right-3 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/50 sm:bg-white/10 hover:bg-accent hover:text-accent-foreground border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer focus-ring"
                        >
                          <ChevronRight className="w-5 h-5" aria-hidden="true" />
                        </button>
                      </>
                    )}

                    <motion.div
                      key={`${lightboxState.index}-${activePhoto.src}`}
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.2 }}
                      onClick={(e) => e.stopPropagation()}
                      className="relative max-w-[90vw] sm:max-w-5xl max-h-full rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-black flex items-center justify-center"
                    >
                      <img
                        src={activePhoto.src}
                        alt={activePhoto.alt}
                        className="max-w-[90vw] sm:max-w-5xl max-h-[66vh] sm:max-h-[70vh] w-auto h-auto object-contain block"
                      />
                    </motion.div>

                    {/* Caption + Date Pill */}
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="flex flex-wrap items-center justify-center gap-2 text-center px-3"
                    >
                      <span className="text-xs sm:text-sm font-bold text-white/95">
                        {activePhoto.alt}
                      </span>
                      {activePhoto.caption && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-accent/20 text-accent text-[11px] font-bold">
                          <CalendarDays className="w-3 h-3" aria-hidden="true" />
                          <span>{activePhoto.caption}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Bottom Thumbnail Strip */}
                  {totalPhotos > 1 && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="z-20 flex items-center justify-center"
                    >
                      <div className="flex items-center gap-2 max-w-full overflow-x-auto no-scrollbar py-1.5 px-2 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
                        {lightboxState.photos.map((photo, idx) => {
                          const isCurrent = idx === lightboxState.index;
                          return (
                            <button
                              key={`${idx}-${photo.src}`}
                              ref={(el) => {
                                if (el) thumbRefs.current[idx] = el;
                              }}
                              type="button"
                              onClick={() =>
                                setLightboxState((prev) =>
                                  prev ? { ...prev, index: idx } : prev
                                )
                              }
                              aria-label={photo.alt}
                              className={`relative w-14 h-10 sm:w-16 sm:h-11 rounded-lg overflow-hidden shrink-0 transition-all cursor-pointer focus-ring ${
                                isCurrent
                                  ? 'ring-2 ring-accent opacity-100 scale-105'
                                  : 'opacity-45 hover:opacity-85'
                              }`}
                            >
                              <img
                                src={photo.src}
                                alt=""
                                loading="lazy"
                                className="w-full h-full object-cover object-top"
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })()}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
};
