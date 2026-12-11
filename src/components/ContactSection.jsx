import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  Globe,
  Clock,
  Copy,
  Check,
  Navigation,
  Compass,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { siteConfig } from '../config/siteConfig';
import { GirihPattern, KhivaTilePattern, TitleOrnament } from './DecorativePattern';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

const formatPhoneDisplay = (raw) => {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('998')) {
    return `+${digits.slice(0, 3)} ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 10)} ${digits.slice(10, 12)}`;
  }
  return raw;
};

const isOfficeOpenNow = () => {
  try {
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const tashkent = new Date(utcMs + 5 * 3600000);
    const day = tashkent.getDay(); // 1..5 Mon-Fri
    const hour = tashkent.getHours();
    return day >= 1 && day <= 5 && hour >= 9 && hour < 18;
  } catch {
    return false;
  }
};

const InstagramIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

const TelegramIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M21.426 3.574a1.25 1.25 0 0 0-1.3-.18L2.86 10.45a1.2 1.2 0 0 0 .08 2.25l4.38 1.46 1.68 5.26a1 1 0 0 0 1.65.41l2.44-2.36 4.46 3.3a1.25 1.25 0 0 0 1.96-.75l2.8-15.1a1.25 1.25 0 0 0-.884-1.346ZM9.36 14.37l8.36-6.23-6.52 7.56-.34 2.7-1.15-3.6-.35-.43Z" />
  </svg>
);

const YouTubeIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.94 2c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58ZM9.75 15.02V8.98L15.4 12l-5.65 3.02Z" />
  </svg>
);

const FacebookIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
  </svg>
);

export const ContactSection = () => {
  const { t } = useTranslation();
  const [copiedKey, setCopiedKey] = useState(null);

  const primaryPhone = siteConfig.phone[0];
  const formattedPhone = useMemo(() => formatPhoneDisplay(primaryPhone), [primaryPhone]);
  const isOpen = useMemo(() => isOfficeOpenNow(), []);

  const handleCopy = async (key, value) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = value;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      // Ignore clipboard failure silently
    }
  };

  const socialItems = [
    {
      id: 'instagram',
      label: 'Instagram',
      href: siteConfig.socials.instagram,
      icon: InstagramIcon,
      hoverClass:
        'hover:border-[#E1306C]/50 hover:bg-gradient-to-tr hover:from-[#FCAF45] hover:via-[#E1306C] hover:to-[#833AB4] hover:text-white',
    },
    {
      id: 'telegram',
      label: 'Telegram',
      href: siteConfig.socials.telegram,
      icon: TelegramIcon,
      hoverClass: 'hover:border-[#229ED9] hover:bg-[#229ED9] hover:text-white',
    },
    {
      id: 'youtube',
      label: 'YouTube',
      href: siteConfig.socials.youtube,
      icon: YouTubeIcon,
      hoverClass: 'hover:border-[#FF0000] hover:bg-[#FF0000] hover:text-white',
    },
    {
      id: 'facebook',
      label: 'Facebook',
      href: siteConfig.socials.facebook,
      icon: FacebookIcon,
      hoverClass: 'hover:border-[#1877F2] hover:bg-[#1877F2] hover:text-white',
    },
  ];

  return (
    <section
      id="contact"
      className="relative py-16 sm:py-24 bg-body text-content overflow-hidden"
    >
      {/* Subtle top divider */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0"
        aria-hidden="true"
      >
        <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      {/* Subtle Khiva geometric tile watermark */}
      <KhivaTilePattern
        id="contact-tile-bg"
        fullBleed
        className="absolute inset-0 w-full h-full text-primary dark:text-accent opacity-[0.065] dark:opacity-[0.075]"
      />

      {/* Ambient warm glows */}
      <div
        className="pointer-events-none absolute top-24 -left-24 w-96 h-96 bg-primary/10 rounded-full blur-[140px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-12 -right-24 w-96 h-96 bg-accent/15 dark:bg-accent/10 rounded-full blur-[150px]"
        aria-hidden="true"
      />

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Section Header matching site editorial rhythm */}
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
              {t('contact.title', 'Contact Us')}
            </h2>
            <TitleOrnament
              side="right"
              className="w-16 sm:w-28 lg:w-32 h-5 sm:h-6 lg:h-7 text-primary/80 dark:text-accent/85"
            />
          </div>

          <p className="text-sm sm:text-base lg:text-lg text-muted leading-relaxed max-w-2xl mx-auto">
            {t(
              'contact.subtitle',
              'Questions about visiting, participating, or partnering with the festival? Reach our team or get directions to Arda Khiva.'
            )}
          </p>
        </motion.div>

        {/* Full-Width Interactive Map Stage + Floating Editorial Contact Card */}
        <motion.div
          variants={fadeUp}
          custom={0.08}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="relative rounded-[28px] sm:rounded-[32px] overflow-hidden border border-border/90 dark:border-white/10 bg-card shadow-2xl shadow-black/[0.08] dark:shadow-black/55 lg:min-h-[600px] lg:flex lg:items-center"
        >
          {/* Interactive Map Canvas */}
          <div className="relative w-full h-[340px] sm:h-[400px] lg:absolute lg:inset-0 lg:h-full bg-[#1a2216] overflow-hidden">
            <iframe
              src={siteConfig.map_view}
              title={t('arda_khiva_location', 'Arda Khiva location')}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="absolute inset-x-0 -top-[76px] w-full h-[calc(100%+172px)] border-0 dark:brightness-[0.9] dark:contrast-[1.06]"
            />

            {/* Soft edge vignette on desktop behind the floating card — never blocks right-side map interaction */}
            <div
              className="pointer-events-none hidden lg:block absolute inset-y-0 left-0 w-[52%] bg-gradient-to-r from-[#14180F]/45 via-[#14180F]/15 to-transparent"
              aria-hidden="true"
            />

            {/* Top-Right Coordinates & Venue Pill */}
            <div className="pointer-events-none absolute top-4 right-4 z-10 hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#14180F]/75 backdrop-blur-md border border-white/15 text-white shadow-lg">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" aria-hidden="true" />
              <span className="text-xs font-bold tracking-wide">Arda Xiva Park</span>
              <span className="text-white/40" aria-hidden="true">·</span>
              <span className="font-mono text-[11px] text-white/80">41.4041° N, 60.3797° E</span>
            </div>

            {/* Map Action Pills (Bottom-Right on Desktop, Top-Right/Bottom-Right safe on Mobile) */}
            <div className="absolute bottom-11 right-3 sm:bottom-11 sm:right-4 lg:bottom-5 lg:right-5 z-10 flex flex-wrap items-center justify-end gap-2">
              <a
                href={siteConfig.khiva_360}
                target="_blank"
                rel="noopener noreferrer"
                title={t('header.khiva_360_title', '360° virtual tour of Khiva')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#14180F]/80 hover:bg-[#14180F] backdrop-blur-md border border-white/20 text-white text-xs font-bold shadow-lg transition-all duration-200 hover:-translate-y-0.5 focus-ring"
              >
                <Compass className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                <span>{t('contact.virtual_tour', 'Khiva 360°')}</span>
              </a>

              <a
                href={siteConfig.arda_khiva_map_url}
                target="_blank"
                rel="noopener noreferrer"
                title={t('header.open_map', 'Open in Google Maps')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent hover:bg-accent-hover text-accent-foreground text-xs font-extrabold shadow-lg shadow-black/25 transition-all duration-200 hover:-translate-y-0.5 focus-ring"
              >
                <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('contact.open_in_maps', 'Open in Maps')}</span>
                <ExternalLink className="w-3 h-3 opacity-80" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Floating Editorial Contact Card */}
          <motion.div
            variants={fadeUp}
            custom={0.14}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="relative z-20 -mt-7 mx-3 mb-3 sm:-mt-8 sm:mx-5 sm:mb-5 lg:mt-6 lg:mb-6 lg:ml-6 xl:ml-8 lg:mr-0 lg:w-[440px] xl:w-[468px] shrink-0"
          >
            <div className="relative rounded-[24px] bg-card/95 dark:bg-[#182011]/92 backdrop-blur-xl border border-border/90 dark:border-white/12 shadow-[0_24px_56px_-16px_rgba(20,24,15,0.28)] dark:shadow-[0_24px_56px_-12px_rgba(0,0,0,0.72)] overflow-hidden">
              {/* Subtle Corner Girih Watermark */}
              <GirihPattern
                id="contact-card-girih"
                className="absolute -bottom-20 -right-20 w-56 h-56 opacity-[0.06] dark:opacity-[0.18]"
              />

              <div className="relative z-10 p-5 sm:p-7 space-y-5">
                {/* Card Top Bar: Venue Eyebrow + Live Status */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 dark:bg-primary/15 border border-primary/20 text-[11px] font-bold tracking-wide text-primary">
                    <MapPin className="w-3 h-3" aria-hidden="true" />
                    <span>{t('contact.card_eyebrow', 'Arda Khiva • Khorezm')}</span>
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                      isOpen
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
                        : 'bg-body/80 dark:bg-white/[0.06] text-muted border-border'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isOpen ? 'bg-emerald-500 animate-pulse' : 'bg-accent'
                      }`}
                      aria-hidden="true"
                    />
                    <span>
                      {isOpen
                        ? t('contact.open_now', 'Open')
                        : `${siteConfig.work_hours.start} – ${siteConfig.work_hours.end}`}
                    </span>
                  </span>
                </div>

                {/* Card Title */}
                <div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-content tracking-tight leading-snug">
                    {t('contact.card_title', 'Festival Office & Location')}
                  </h3>
                </div>

                {/* Interactive Contact Rows */}
                <div className="space-y-1.5">
                  {/* Address */}
                  <a
                    href={siteConfig.arda_khiva_map_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3.5 p-2.5 -mx-2.5 rounded-2xl hover:bg-primary/[0.06] dark:hover:bg-white/[0.05] transition-colors focus-ring"
                  >
                    <span className="w-10 h-10 rounded-xl bg-primary/10 dark:bg-primary/15 border border-primary/15 text-primary flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                      <MapPin className="w-[18px] h-[18px]" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                        {t('ui.address', 'Address')}
                      </div>
                      <div className="text-sm font-bold text-content group-hover:text-primary transition-colors truncate">
                        {t('contact.address_value', siteConfig.map_title)}
                      </div>
                      <div className="text-xs text-muted truncate">
                        {t('contact.address_detail', 'Arda Khiva Tourist Complex')}
                      </div>
                    </div>
                    <ExternalLink
                      className="w-4 h-4 text-muted opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all shrink-0"
                      aria-hidden="true"
                    />
                  </a>

                  {/* Phone + Copy */}
                  <div className="group flex items-center gap-3.5 p-2.5 -mx-2.5 rounded-2xl hover:bg-primary/[0.06] dark:hover:bg-white/[0.05] transition-colors">
                    <a
                      href={`tel:${primaryPhone}`}
                      className="flex items-center gap-3.5 min-w-0 flex-1 focus-ring rounded-xl"
                      title={t('header.call_phone', 'Call by phone')}
                    >
                      <span className="w-10 h-10 rounded-xl bg-primary/10 dark:bg-primary/15 border border-primary/15 text-primary flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                        <Phone className="w-[18px] h-[18px]" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                          {t('ui.phone', 'Phone Number')}
                        </div>
                        <div className="text-sm font-bold font-mono tracking-tight text-content group-hover:text-primary transition-colors truncate">
                          {formattedPhone}
                        </div>
                      </div>
                    </a>

                    <button
                      type="button"
                      onClick={() => handleCopy('phone', primaryPhone)}
                      aria-label={t('contact.copy', 'Copy')}
                      title={copiedKey === 'phone' ? t('contact.copied', 'Copied') : t('contact.copy', 'Copy')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-all shrink-0 cursor-pointer focus-ring ${
                        copiedKey === 'phone'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                          : 'bg-body/70 dark:bg-white/[0.05] text-muted border-border hover:text-content hover:border-primary/40'
                      }`}
                    >
                      {copiedKey === 'phone' ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span className="hidden sm:inline">{t('contact.copied', 'Copied')}</span>
                        </>
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {/* Email + Copy */}
                  <div className="group flex items-center gap-3.5 p-2.5 -mx-2.5 rounded-2xl hover:bg-primary/[0.06] dark:hover:bg-white/[0.05] transition-colors">
                    <a
                      href={`mailto:${siteConfig.email}`}
                      className="flex items-center gap-3.5 min-w-0 flex-1 focus-ring rounded-xl"
                      title={t('header.send_email', 'Send an email')}
                    >
                      <span className="w-10 h-10 rounded-xl bg-primary/10 dark:bg-primary/15 border border-primary/15 text-primary flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                        <Mail className="w-[18px] h-[18px]" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                          {t('ui.email', 'Email')}
                        </div>
                        <div className="text-sm font-bold text-content group-hover:text-primary transition-colors truncate">
                          {siteConfig.email}
                        </div>
                      </div>
                    </a>

                    <button
                      type="button"
                      onClick={() => handleCopy('email', siteConfig.email)}
                      aria-label={t('contact.copy', 'Copy')}
                      title={copiedKey === 'email' ? t('contact.copied', 'Copied') : t('contact.copy', 'Copy')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-all shrink-0 cursor-pointer focus-ring ${
                        copiedKey === 'email'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                          : 'bg-body/70 dark:bg-white/[0.05] text-muted border-border hover:text-content hover:border-primary/40'
                      }`}
                    >
                      {copiedKey === 'email' ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span className="hidden sm:inline">{t('contact.copied', 'Copied')}</span>
                        </>
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {/* Website + Working Hours (compact paired info) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-0.5">
                    <a
                      href={`https://${siteConfig.web_title}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-3 p-2.5 -mx-2.5 sm:mx-0 rounded-2xl bg-body/55 dark:bg-white/[0.03] hover:bg-primary/[0.07] dark:hover:bg-white/[0.06] border border-border/70 dark:border-white/[0.07] transition-colors focus-ring"
                    >
                      <span className="w-8 h-8 rounded-lg bg-accent/20 text-[#946409] dark:text-accent flex items-center justify-center shrink-0">
                        <Globe className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                          {t('contact.website_label', 'Official Website')}
                        </div>
                        <div className="text-xs font-bold text-content group-hover:text-primary transition-colors truncate">
                          {siteConfig.web_title}
                        </div>
                      </div>
                    </a>

                    <div className="flex items-center gap-3 p-2.5 -mx-2.5 sm:mx-0 rounded-2xl bg-body/55 dark:bg-white/[0.03] border border-border/70 dark:border-white/[0.07]">
                      <span className="w-8 h-8 rounded-lg bg-accent/20 text-[#946409] dark:text-accent flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted truncate">
                          {t('contact.work_days', 'Monday – Friday')}
                        </div>
                        <div className="text-xs font-bold font-mono text-content truncate">
                          {siteConfig.work_hours.start} – {siteConfig.work_hours.end}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Divider */}
                <div className="h-px w-full bg-border/80 dark:bg-white/10" aria-hidden="true" />

                {/* Bottom Bar: Social Links + Send Message CTA */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2" aria-label={t('contact.follow_us', 'Follow Us')}>
                    {socialItems.map(({ id, label, href, icon: Icon, hoverClass }) => (
                      <a
                        key={id}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={label}
                        title={label}
                        className={`w-10 h-10 rounded-full bg-body/80 dark:bg-white/[0.06] border border-border dark:border-white/12 text-content flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 shadow-xs focus-ring ${hoverClass}`}
                      >
                        <Icon className="w-4 h-4" />
                      </a>
                    ))}
                  </div>

                  <Link
                    to="/contact"
                    className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-accent hover:bg-accent-hover text-accent-foreground font-extrabold text-xs sm:text-sm shadow-md shadow-accent/25 transition-all duration-200 focus-ring"
                  >
                    <span>{t('contact.write_us', 'Send a Message')}</span>
                    <ArrowRight
                      className="w-4 h-4 stroke-[2.5] transition-transform duration-300 ease-out group-hover:-rotate-45"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
