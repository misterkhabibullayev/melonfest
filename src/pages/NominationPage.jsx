import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Award,
  CalendarDays,
  Landmark,
  MapPin,
  Medal,
  ShieldCheck,
  Sprout,
  Trophy,
  Users,
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  GirihPattern,
  KhivaTilePattern,
  TitleOrnament,
} from '../components/DecorativePattern';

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
    icon: Trophy,
    iconBoxClass:
      'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    barClass: 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500',
  },
  {
    key: 'silver',
    icon: Medal,
    iconBoxClass:
      'bg-slate-400/20 text-slate-700 dark:text-slate-200',
    barClass: 'bg-gradient-to-r from-slate-300 via-slate-200 to-slate-400',
  },
  {
    key: 'bronze',
    icon: ShieldCheck,
    iconBoxClass:
      'bg-orange-600/15 text-orange-800 dark:text-orange-300',
    barClass: 'bg-gradient-to-r from-orange-400 via-amber-600 to-orange-500',
  },
];

export const NominationPage = () => {
  const { t } = useTranslation();

  const splitLabelValue = (text) => {
    const str = String(text || '');
    const idx = str.indexOf(':');
    if (idx === -1) return { label: '', value: str };
    return {
      label: str.slice(0, idx).trim(),
      value: str.slice(idx + 1).trim(),
    };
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
          className="absolute top-[20%] -left-24 w-[360px] h-[360px] text-primary dark:text-accent opacity-[0.15] dark:opacity-[0.22]"
        />
        <GirihPattern
          id="nomination-page-girih-2"
          className="absolute top-[54%] -right-24 w-[420px] h-[420px] opacity-[0.15] dark:opacity-[0.32]"
        />
        <GirihPattern
          id="nomination-page-girih-3"
          className="absolute -bottom-24 -left-20 w-[380px] h-[380px] opacity-[0.15] dark:opacity-[0.30]"
        />
        <div className="absolute top-[22%] left-1/2 -translate-x-1/2 w-[520px] h-[420px] bg-accent/10 dark:bg-accent/[0.05] rounded-full blur-[150px]" />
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
              {TIER_CARDS.map((tier, idx) => {
                const Icon = tier.icon;
                return (
                  <motion.div
                    key={tier.key}
                    variants={fadeUp}
                    custom={0.06 * idx}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    className="relative rounded-2xl overflow-hidden bg-card p-6 sm:p-7 shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] flex flex-col gap-4"
                  >
                    {/* Top Metallic Accent Strip */}
                    <div
                      className={`absolute top-0 inset-x-0 h-1 ${tier.barClass}`}
                      aria-hidden="true"
                    />

                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${tier.iconBoxClass}`}
                    >
                      <Icon className="w-6 h-6 stroke-[1.9]" aria-hidden="true" />
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-lg font-extrabold text-content">
                        {t(`nominations.card_title.${tier.key}`)}
                      </h3>
                      <p className="text-xs sm:text-sm text-muted leading-relaxed">
                        {t(`nominations.card_desc.${tier.key}`)}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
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

            {/* 4 Key Metrics Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {infoMetrics.map((metric, idx) => {
                const Icon = metric.icon;
                return (
                  <motion.div
                    key={metric.id}
                    variants={fadeUp}
                    custom={0.05 * idx}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    className="rounded-2xl bg-card p-5 shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] flex items-start gap-3.5"
                  >
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        metric.useAccent
                          ? 'bg-accent/15 text-[#B87D14] dark:text-accent'
                          : 'bg-primary/15 text-primary'
                      }`}
                    >
                      <Icon className="w-5 h-5 stroke-[2]" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 space-y-1">
                      {metric.label && (
                        <div className="text-[11px] font-bold uppercase tracking-wider text-muted">
                          {metric.label}
                        </div>
                      )}
                      <div className="text-xs sm:text-sm font-bold text-content leading-snug">
                        {metric.value}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Official Concept + Heritage History 2-Column Editorial Block */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Official Concept Copy */}
              <motion.div
                variants={fadeUp}
                custom={0.05}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                className="lg:col-span-7 rounded-3xl bg-card p-6 sm:p-8 shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] space-y-4"
              >
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary dark:text-accent">
                  <Landmark className="w-4 h-4" aria-hidden="true" />
                  <span>{t('nominations.info.title')}</span>
                </div>
                <p className="text-sm sm:text-base text-content/85 leading-relaxed">
                  {t('nominations.info.desc1')}
                </p>
                <p className="text-sm sm:text-base text-muted leading-relaxed">
                  {t('nominations.info.desc2')}
                </p>
              </motion.div>

              {/* Heritage History + Participate CTA */}
              <motion.div
                variants={fadeUp}
                custom={0.12}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                className="lg:col-span-5 rounded-3xl bg-card p-6 sm:p-8 shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B87D14] dark:text-accent">
                    <Sprout className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {t('nominations.info.history_title').replace(/:$/, '')}
                    </span>
                  </div>
                  <p className="text-sm sm:text-base text-content/85 leading-relaxed">
                    {t('nominations.info.history_desc')}
                  </p>
                </div>

                <div className="pt-5 border-t border-border/70 space-y-3">
                  <div className="space-y-1">
                    <h3 className="text-base font-extrabold text-content">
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
    </div>
  );
};
