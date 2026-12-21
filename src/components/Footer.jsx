import React, { useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Compass,
  ArrowUp,
} from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { KhivaTilePattern } from './DecorativePattern';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

const formatPhoneDisplay = (raw) => {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('998')) {
    return `+${digits.slice(0, 3)} ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 10)} ${digits.slice(10, 12)}`;
  }
  return raw;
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

const FooterLink = ({ to, children }) => (
  <li>
    <Link
      to={to}
      className="group inline-flex items-center gap-2 text-sm text-[#4A533A] hover:text-content dark:text-[#B8C0A6] dark:hover:text-[#F6F8EE] transition-colors duration-200 focus-ring rounded"
    >
      <span
        className="w-1.5 h-1.5 rounded-full bg-primary dark:bg-[#F2C14E] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 shrink-0"
        aria-hidden="true"
      />
      <span className="-ml-3.5 group-hover:ml-0 transition-all duration-200">
        {children}
      </span>
    </Link>
  </li>
);

export const Footer = () => {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const wordmarkGlowRef = useRef(null);
  const footerTileGlowRef = useRef(null);
  const currentYear = new Date().getFullYear();

  const handleFooterMouseMove = (e) => {
    if (shouldReduceMotion) return;

    if (wordmarkGlowRef.current) {
      const rect = wordmarkGlowRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      wordmarkGlowRef.current.style.setProperty('--wm-x', `${x.toFixed(1)}px`);
      wordmarkGlowRef.current.style.setProperty('--wm-y', `${y.toFixed(1)}px`);
      wordmarkGlowRef.current.style.opacity = '1';
    }

    if (footerTileGlowRef.current) {
      const rect = footerTileGlowRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      footerTileGlowRef.current.style.setProperty('--ft-x', `${x.toFixed(1)}px`);
      footerTileGlowRef.current.style.setProperty('--ft-y', `${y.toFixed(1)}px`);
      footerTileGlowRef.current.style.opacity = '1';
    }
  };

  const handleFooterMouseLeave = () => {
    if (wordmarkGlowRef.current) {
      wordmarkGlowRef.current.style.opacity = '0';
    }
    if (footerTileGlowRef.current) {
      footerTileGlowRef.current.style.opacity = '0';
    }
  };

  const primaryPhone = siteConfig.phone[0];
  const formattedPhone = useMemo(() => formatPhoneDisplay(primaryPhone), [primaryPhone]);

  const devPrefix = t('footer.developed_by_prefix', '');
  const devSuffix = t('footer.developed_by_suffix', '');

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const socialItems = [
    {
      id: 'instagram',
      label: 'Instagram',
      href: siteConfig.socials.instagram,
      icon: InstagramIcon,
      hoverClass:
        'hover:border-[#E1306C]/60 hover:bg-gradient-to-tr hover:from-[#FCAF45] hover:via-[#E1306C] hover:to-[#833AB4] hover:text-white',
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
    <footer
      onMouseMove={handleFooterMouseMove}
      onMouseLeave={handleFooterMouseLeave}
      className="relative w-full mt-auto bg-gradient-to-b from-[#FBF4DC] via-[#F6EBC8] to-[#EFE0B5] dark:from-[#161E10] dark:via-[#11170C] dark:to-[#0B0F08] text-content dark:text-[#F2F4E8] border-t border-[#E2D2A3] dark:border-[#F2C14E]/20 overflow-hidden"
    >
      {/* Subtle Golden Filigree Top Hairline */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C99A2E]/50 dark:via-[#F2C14E]/65 to-transparent"
        aria-hidden="true"
      />

      {/* Subtle Base & Cursor-Illuminated Khiva Tile Texture — strictly above the QOVUN SAYLI wordmark */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage: 'linear-gradient(to bottom, black 0%, black 54%, transparent 68%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 54%, transparent 68%)',
        }}
        aria-hidden="true"
      >
        <KhivaTilePattern
          id="footer-tile-bg"
          fullBleed
          className="absolute inset-0 w-full h-full text-[#9A7016] dark:text-[#F2C14E] opacity-[0.065] dark:opacity-[0.045]"
        />

        {!shouldReduceMotion && (
          <div
            ref={footerTileGlowRef}
            className="hidden lg:block absolute inset-0 opacity-0 transition-opacity duration-500 text-[#2E4A16]/45 dark:text-[#F2C14E]/40"
            style={{
              maskImage:
                'radial-gradient(160px circle at var(--ft-x, -999px) var(--ft-y, -999px), black 0%, rgba(0, 0, 0, 0.45) 46%, transparent 76%)',
              WebkitMaskImage:
                'radial-gradient(160px circle at var(--ft-x, -999px) var(--ft-y, -999px), black 0%, rgba(0, 0, 0, 0.45) 46%, transparent 76%)',
            }}
          >
            <KhivaTilePattern
              id="footer-tile-spotlight"
              fullBleed
              className="absolute inset-0 w-full h-full"
            />
          </div>
        )}
      </div>

      {/* Warm Ambient Lighting */}
      <div
        className="pointer-events-none absolute -top-28 right-[8%] w-[440px] h-[320px] rounded-full bg-[#F2C14E]/[0.20] dark:bg-[#F2C14E]/[0.08] blur-[140px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 left-[5%] w-[420px] h-[320px] rounded-full bg-primary/[0.10] dark:bg-[#A6D45A]/[0.07] blur-[150px]"
        aria-hidden="true"
      />

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-16 pb-8 relative z-10">
        {/* ================= MAIN 12-COLUMN ARCHITECTURAL GRID ================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-8 sm:pb-10">
          {/* Col 1-4: Brand Identity & Socials */}
          <motion.div
            variants={fadeUp}
            custom={0.04}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="sm:col-span-2 lg:col-span-4 space-y-5"
          >
            <button
              type="button"
              onClick={scrollToTop}
              className="group inline-flex items-center gap-3.5 text-left focus-ring rounded-2xl cursor-pointer"
              aria-label={t('footer.scroll_to_top', 'Scroll to top')}
            >
              <img
                src="/media/logo.png"
                alt="Qovun sayli logotipi"
                className="h-12 sm:h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
              />
              <div>
                <div className="font-display font-black text-xl tracking-wide text-content dark:text-[#F6F8EE] leading-tight">
                  {siteConfig.title}
                </div>
                <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary dark:text-[#F2C14E] mt-0.5">
                  {t('main.festival', 'Festival')}
                </div>
              </div>
            </button>

            <p className="text-sm text-muted dark:text-[#A9B296] leading-relaxed max-w-sm">
              {t('main.description')}
            </p>

            {/* Social Media Pills */}
            <div
              className="flex items-center gap-2.5 pt-1"
              aria-label={t('contact.follow_us', 'Follow Us')}
            >
              {socialItems.map(({ id, label, href, icon: Icon, hoverClass }) => (
                <a
                  key={id}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className={`w-10 h-10 rounded-full bg-card/85 dark:bg-white/[0.05] border border-[#DFCFA0] dark:border-white/12 text-content dark:text-[#E8ECD6] flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 shadow-xs focus-ring ${hoverClass}`}
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </motion.div>

          {/* Col 5-6: Explore Links */}
          <motion.nav
            variants={fadeUp}
            custom={0.08}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            aria-label={t('footer.pages', 'Explore')}
            className="lg:col-span-2 space-y-4"
          >
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary dark:text-[#F2C14E]">
              {t('footer.pages', 'Explore')}
            </h3>
            <ul className="space-y-3">
              <FooterLink to="/">{t('navlinks.home')}</FooterLink>
              <FooterLink to="/about">{t('navlinks.about')}</FooterLink>
              <FooterLink to="/gallery">{t('navlinks.gallery')}</FooterLink>
              <FooterLink to="/contents">{t('navlinks.content')}</FooterLink>
            </ul>
          </motion.nav>

          {/* Col 7-8: Festival Links */}
          <motion.nav
            variants={fadeUp}
            custom={0.12}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            aria-label={t('footer.festival_links', 'Festival')}
            className="lg:col-span-2 space-y-4"
          >
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary dark:text-[#F2C14E]">
              {t('footer.festival_links', 'Festival')}
            </h3>
            <ul className="space-y-3">
              <FooterLink to="/nomination">{t('navlinks.nomination')}</FooterLink>
              <FooterLink to="/news">{t('navlinks.news')}</FooterLink>
              <FooterLink to="/contact">{t('navlinks.contact')}</FooterLink>
              <li>
                <a
                  href={siteConfig.khiva_360}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={t('header.khiva_360_title', '360° virtual tour of Khiva')}
                  className="group inline-flex items-center gap-2 text-sm text-[#4A533A] hover:text-content dark:text-[#B8C0A6] dark:hover:text-[#F6F8EE] transition-colors duration-200 focus-ring rounded"
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-primary dark:bg-[#F2C14E] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="-ml-3.5 group-hover:ml-0 transition-all duration-200 inline-flex items-center gap-1.5">
                    <span>Khiva 360°</span>
                    <Compass className="w-3.5 h-3.5 text-primary dark:text-[#F2C14E]" aria-hidden="true" />
                  </span>
                </a>
              </li>
            </ul>
          </motion.nav>

          {/* Col 9-12: Frosted Contact Card */}
          <motion.div
            variants={fadeUp}
            custom={0.16}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="sm:col-span-2 lg:col-span-4"
          >
            <div className="rounded-[22px] bg-card/80 dark:bg-white/[0.035] backdrop-blur-md shadow-sm dark:shadow-none p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary dark:text-[#F2C14E]">
                  {t('contact.title', 'Contact Us')}
                </h3>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary dark:text-[#A6D45A]">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary dark:bg-[#A6D45A]" aria-hidden="true" />
                  <span>Arda Xiva</span>
                </span>
              </div>

              <div className="space-y-3.5 text-sm">
                <a
                  href={`tel:${primaryPhone}`}
                  title={t('header.call_phone', 'Call by phone')}
                  className="group flex items-center gap-3 text-content hover:text-primary dark:text-[#D5DCC4] dark:hover:text-white transition-colors focus-ring rounded-lg"
                >
                  <Phone
                    className="w-4 h-4 text-primary dark:text-[#F2C14E] shrink-0 transition-transform duration-200 group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <span className="font-mono font-semibold tracking-tight">{formattedPhone}</span>
                </a>

                <a
                  href={`mailto:${siteConfig.email}`}
                  title={t('header.send_email', 'Send an email')}
                  className="group flex items-center gap-3 text-content hover:text-primary dark:text-[#D5DCC4] dark:hover:text-white transition-colors focus-ring rounded-lg"
                >
                  <Mail
                    className="w-4 h-4 text-primary dark:text-[#F2C14E] shrink-0 transition-transform duration-200 group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <span className="truncate">{siteConfig.email}</span>
                </a>

                <a
                  href={siteConfig.arda_khiva_map_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={t('header.open_map', 'Open in Google Maps')}
                  className="group flex items-start gap-3 text-content hover:text-primary dark:text-[#D5DCC4] dark:hover:text-white transition-colors focus-ring rounded-lg"
                >
                  <MapPin
                    className="w-4 h-4 text-primary dark:text-[#A6D45A] shrink-0 mt-0.5 transition-transform duration-200 group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <span className="leading-snug">
                    {t('contact.address_value', siteConfig.map_title)}
                    <span className="block text-xs text-muted dark:text-[#8F987D] mt-0.5">
                      {t('contact.address_detail', 'Arda Khiva Tourist Complex')}
                    </span>
                  </span>
                </a>

                <div className="flex items-center gap-3 text-muted dark:text-[#A9B296] pt-0.5">
                  <Clock
                    className="w-4 h-4 text-primary/80 dark:text-[#A9B296] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-xs">
                    {t('contact.work_days', 'Monday – Friday')} ·{' '}
                    <span className="font-mono font-semibold text-content dark:text-[#D5DCC4]">
                      {siteConfig.work_hours.start} – {siteConfig.work_hours.end}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ================= ARCHITECTURAL MONUMENTAL WORDMARK ================= */}
        <div
          className="relative pointer-events-none select-none overflow-hidden py-2 sm:py-3 text-center"
          style={{
            maskImage: 'linear-gradient(to bottom, black 25%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 25%, transparent 100%)',
          }}
          aria-hidden="true"
        >
          {/* Base subtle watermark */}
          <div className="font-display font-black uppercase tracking-[0.08em] leading-[0.88] text-[clamp(2.6rem,10.5vw,8.5rem)] text-[#2B3320]/[0.12] dark:text-white/[0.08]">
            QOVUN SAYLI
          </div>

          {/* Cursor-Illuminated Wordmark Layer (Light -> Deep Khiva Green, Dark -> Luminous Gold) */}
          {!shouldReduceMotion && (
            <div
              ref={wordmarkGlowRef}
              className="hidden lg:block absolute inset-0 py-2 sm:py-3 opacity-0 transition-opacity duration-500"
              style={{
                maskImage:
                  'radial-gradient(185px circle at var(--wm-x, -999px) var(--wm-y, -999px), black 0%, rgba(0, 0, 0, 0.55) 45%, transparent 76%)',
                WebkitMaskImage:
                  'radial-gradient(185px circle at var(--wm-x, -999px) var(--wm-y, -999px), black 0%, rgba(0, 0, 0, 0.55) 45%, transparent 76%)',
              }}
            >
              <div className="font-display font-black uppercase tracking-[0.08em] leading-[0.88] text-[clamp(2.6rem,10.5vw,8.5rem)] text-[#3B6116]/75 dark:text-[#F9D56E]/85 drop-shadow-[0_0_12px_rgba(79,122,31,0.35)] dark:drop-shadow-[0_0_14px_rgba(242,193,78,0.5)]">
                QOVUN SAYLI
              </div>
            </div>
          )}
        </div>

        {/* ================= BOTTOM LEGAL & DEVELOPER CREDIT BAR ================= */}
        <div className="relative z-10 pt-6 border-t border-[#DFCFA0]/90 dark:border-white/[0.09] flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted dark:text-[#98A187]">
          <div className="text-center md:text-left">
            © {currentYear} {siteConfig.title}. {t('footer.all_rights_reserved', 'All Rights Reserved')}.
          </div>

          {/* Center: Developer Logo + Localized Credit */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2 text-xs text-muted dark:text-[#A9B296]">
            {devPrefix && <span className="font-medium">{devPrefix}</span>}
            <a
              href="https://limon.uz"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Limon.uz"
              className="inline-flex items-center rounded-md focus-ring"
            >
              {/* Light mode: yellow icon + crisp black text */}
              <img
                src="/media/logo/limon-dark-text.webp"
                alt="Limon.uz"
                loading="lazy"
                className="h-7 sm:h-8 w-auto object-contain block dark:hidden"
              />
              {/* Dark mode: yellow icon + crisp white text */}
              <img
                src="/media/logo/limon.webp"
                alt="Limon.uz"
                loading="lazy"
                className="h-7 sm:h-8 w-auto object-contain hidden dark:block"
              />
            </a>
            {devSuffix && <span className="font-medium">{devSuffix}</span>}
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card/85 hover:bg-accent dark:bg-white/[0.06] dark:hover:bg-[#F2C14E] border border-[#DFCFA0] hover:border-accent dark:border-white/12 dark:hover:border-[#F2C14E] text-xs font-bold text-content hover:text-accent-foreground dark:text-[#E8ECD6] dark:hover:text-[#14180F] transition-all duration-200 cursor-pointer shadow-xs focus-ring"
            title={t('footer.scroll_to_top', 'Scroll to top')}
            aria-label={t('footer.scroll_to_top', 'Scroll to top')}
          >
            <span>{t('footer.back_to_top', 'Back to top')}</span>
            <ArrowUp
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </footer>
  );
};
