import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  Copy,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  User,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { siteConfig } from '../config/siteConfig';
import { sendContactMessage } from '../services/api';
import {
  GirihPattern,
  KhivaTilePattern,
  TitleOrnament,
} from '../components/DecorativePattern';
import { PhoneCountryInput } from '../components/PhoneCountryInput';

const MAX_MESSAGE_LENGTH = 500;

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

const normalizePhoneForApi = (raw) => {
  const trimmed = String(raw || '').trim();
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';
  if (trimmed.startsWith('+')) return `+${digits}`;
  if (digits.length === 9) return `+998${digits}`;
  return `+${digits}`;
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

const INPUT_CLASS =
  'w-full pl-10 pr-4 py-3 rounded-2xl bg-white dark:bg-[#161C10] border border-[#DDE2D4] dark:border-[#2E3A20] hover:border-[#C2CBAF] dark:hover:border-[#3E4F2C] focus:border-primary dark:focus:border-accent focus:ring-4 focus:ring-primary/10 dark:focus:ring-accent/15 text-sm text-content placeholder:text-muted/60 shadow-[0_1px_2px_rgba(0,0,0,0.03)] outline-none transition-all';

export const ContactPage = () => {
  const { t, i18n } = useTranslation();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [selectedTopicIdx, setSelectedTopicIdx] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [submittedOkMsg, setSubmittedOkMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedKey, setCopiedKey] = useState(null);
  const [showExtraPhones, setShowExtraPhones] = useState(false);
  const phoneDropdownRef = useRef(null);

  useEffect(() => {
    if (!showExtraPhones) return;
    const handlePointerDown = (event) => {
      if (phoneDropdownRef.current && !phoneDropdownRef.current.contains(event.target)) {
        setShowExtraPhones(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setShowExtraPhones(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showExtraPhones]);

  const isOpen = useMemo(() => isOfficeOpenNow(), []);

  const primaryPhone = siteConfig.phone[0];
  const extraPhones = siteConfig.phone.slice(1);

  const rawTopics = t('contact_page.topics', { returnObjects: true });
  const quickTopics = Array.isArray(rawTopics) ? rawTopics : [];

  const socialItems = [
    {
      id: 'instagram',
      label: 'Instagram',
      href: siteConfig.socials.instagram,
      icon: InstagramIcon,
      hoverClass:
        'hover:bg-gradient-to-tr hover:from-[#FCAF45] hover:via-[#E1306C] hover:to-[#833AB4] hover:text-white',
    },
    {
      id: 'telegram',
      label: 'Telegram',
      href: siteConfig.socials.telegram,
      icon: TelegramIcon,
      hoverClass: 'hover:bg-[#229ED9] hover:text-white',
    },
    {
      id: 'youtube',
      label: 'YouTube',
      href: siteConfig.socials.youtube,
      icon: YouTubeIcon,
      hoverClass: 'hover:bg-[#FF0000] hover:text-white',
    },
    {
      id: 'facebook',
      label: 'Facebook',
      href: siteConfig.socials.facebook,
      icon: FacebookIcon,
      hoverClass: 'hover:bg-[#1877F2] hover:text-white',
    },
  ];

  const handleCopy = async (key, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handlePickTopic = (idx, starter) => {
    setSelectedTopicIdx(idx);
    setErrorMsg('');
    if (!message.trim() || quickTopics.some((q) => q.starter.trim() === message.trim())) {
      setMessage(starter);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = fullName.trim();
    const cleanPhone = normalizePhoneForApi(phone);
    const cleanMessage = message.trim();

    if (cleanName.length < 2) {
      setErrorMsg(t('contact_page.error_name'));
      return;
    }

    const phoneDigits = cleanPhone.replace(/\D/g, '');
    const isInvalidUz = cleanPhone.startsWith('+998') && phoneDigits.length !== 12;
    if (phoneDigits.length < 9 || phoneDigits.length > 15 || isInvalidUz) {
      setErrorMsg(t('contact_page.error_phone'));
      return;
    }

    if (cleanMessage.length < 5) {
      setErrorMsg(t('contact_page.error_message'));
      return;
    }

    setSubmitting(true);
    try {
      const response = await sendContactMessage({
        lang: i18n.language,
        full_name: cleanName,
        phone: cleanPhone,
        message: cleanMessage,
      });
      setSubmittedOkMsg(response?.ok || t('contact_page.success_title'));
      setFullName('');
      setPhone('');
      setMessage('');
      setSelectedTopicIdx(null);
    } catch (err) {
      setErrorMsg(err?.message || t('contact_page.error_network'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSuccess = () => {
    setSubmittedOkMsg('');
    setErrorMsg('');
  };

  return (
    <div className="relative overflow-hidden min-h-[75vh]">
      {/* Layered Khiva Ornamental Background */}
      <div
        className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
        aria-hidden="true"
      >
        <KhivaTilePattern
          id="contact-page-tile-full"
          fullBleed
          className="absolute inset-0 w-full h-full text-primary dark:text-accent opacity-[0.045] dark:opacity-[0.06]"
        />
        <GirihPattern
          id="contact-page-girih-1"
          className="absolute -top-16 -right-24 w-[420px] h-[420px] opacity-[0.17] dark:opacity-[0.34]"
        />
        <KhivaTilePattern
          id="contact-page-tile-1"
          className="absolute top-[20%] -left-24 w-[360px] h-[360px] text-primary dark:text-accent opacity-[0.15] dark:opacity-[0.22]"
        />
        <GirihPattern
          id="contact-page-girih-2"
          className="absolute -bottom-24 -right-20 w-[400px] h-[400px] opacity-[0.15] dark:opacity-[0.32]"
        />
        <div className="absolute top-[22%] left-1/2 -translate-x-1/2 w-[500px] h-[420px] bg-accent/10 dark:bg-accent/[0.05] rounded-full blur-[150px]" />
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
              {t('contact.title', t('navlinks.contact'))}
            </h1>
            <TitleOrnament
              side="right"
              className="w-12 sm:w-24 lg:w-28 h-5 sm:h-6 text-primary/80 dark:text-accent/85 shrink-0"
            />
          </div>

          <p className="text-base sm:text-lg text-muted leading-relaxed max-w-2xl mx-auto">
            {t('contact.subtitle')}
          </p>
        </motion.header>

        {/* Balanced 2-Column Composition: Contact Form (Left) + Prominent Map & Direct Contact (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch">
          {/* LEFT (6 cols): Contact Form */}
          <motion.div
            variants={fadeUp}
            custom={0.05}
            initial="hidden"
            animate="visible"
            className="lg:col-span-6 rounded-3xl bg-card p-6 sm:p-8 shadow-[0_4px_28px_-8px_rgba(0,0,0,0.07)] dark:shadow-[0_8px_32px_-8px_rgba(0,0,0,0.45)] flex flex-col justify-between"
          >
            <AnimatePresence mode="wait">
              {submittedOkMsg ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className="my-auto py-12 px-4 text-center space-y-5"
                >
                  <div className="relative mx-auto w-20 h-20 flex items-center justify-center">
                    <span
                      className="absolute inset-0 rounded-full bg-primary/15 blur-md"
                      aria-hidden="true"
                    />
                    <span className="relative w-16 h-16 rounded-full bg-primary/15 text-primary flex items-center justify-center">
                      <CheckCircle2 className="w-8 h-8 stroke-[2]" aria-hidden="true" />
                    </span>
                  </div>

                  <div className="space-y-2 max-w-md mx-auto">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-content">
                      {submittedOkMsg}
                    </h2>
                    <p className="text-sm text-muted leading-relaxed">
                      {t('contact_page.success_desc')}
                    </p>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleResetSuccess}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-accent hover:bg-accent-hover text-accent-foreground text-sm font-bold shadow-sm transition-colors cursor-pointer focus-ring"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>{t('contact_page.send_another')}</span>
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="space-y-1.5">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-content">
                      {t('contact_page.form_title')}
                    </h2>
                    <p className="text-sm text-muted leading-relaxed">
                      {t('contact_page.form_subtitle')}
                    </p>
                  </div>

                  {/* Quick Topic Chips */}
                  {quickTopics.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
                        {t('contact_page.topics_label')}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {quickTopics.map((topic, idx) => {
                          const isActive = selectedTopicIdx === idx;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handlePickTopic(idx, topic.starter)}
                              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer focus-ring ${
                                isActive
                                  ? 'bg-primary text-primary-foreground shadow-sm'
                                  : 'bg-[#F3F5EE] hover:bg-[#E7ECE0] dark:bg-white/[0.06] dark:hover:bg-white/[0.11] text-content/80 hover:text-content'
                              }`}
                            >
                              {topic.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    {/* Full Name */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-full-name"
                        className="block text-xs font-bold text-content"
                      >
                        {t('ui.full_name', 'F.I.Sh.')} <span className="text-urgent">*</span>
                      </label>
                      <div className="relative">
                        <User
                          className="w-4 h-4 text-muted/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          id="contact-full-name"
                          type="text"
                          required
                          autoComplete="name"
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (errorMsg) setErrorMsg('');
                          }}
                          placeholder={t('contact_page.full_name_placeholder')}
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    {/* Phone Number with International Country Picker */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-bold text-content"
                      >
                        {t('ui.phone_number', 'Telefon raqami')} <span className="text-urgent">*</span>
                      </label>
                      <PhoneCountryInput
                        id="contact-phone"
                        value={phone}
                        onChange={(nextVal) => {
                          setPhone(nextVal);
                          if (errorMsg) setErrorMsg('');
                        }}
                        searchPlaceholder={t('contact_page.country_search')}
                        pickerTitle={t('contact_page.country_picker_title')}
                        emptyText={t('contact_page.country_not_found')}
                      />
                    </div>

                    {/* Message */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="contact-message"
                          className="block text-xs font-bold text-content"
                        >
                          {t('ui.message', 'Xabar matni')} <span className="text-urgent">*</span>
                        </label>
                        <span className="text-[11px] font-timer tabular-nums text-muted/80">
                          {message.length} / {MAX_MESSAGE_LENGTH}
                        </span>
                      </div>
                      <div className="relative">
                        <MessageSquare
                          className="w-4 h-4 text-muted/80 absolute left-3.5 top-3.5 pointer-events-none"
                          aria-hidden="true"
                        />
                        <textarea
                          id="contact-message"
                          rows={5}
                          required
                          maxLength={MAX_MESSAGE_LENGTH}
                          value={message}
                          onChange={(e) => {
                            setMessage(e.target.value);
                            if (errorMsg) setErrorMsg('');
                          }}
                          placeholder={t('contact_page.message_placeholder')}
                          className={`${INPUT_CLASS} resize-none leading-relaxed`}
                        />
                      </div>
                    </div>

                    {/* Inline Validation / API Error */}
                    {errorMsg && (
                      <div
                        role="alert"
                        className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-urgent/10 border border-urgent/30 text-xs sm:text-sm font-medium text-urgent"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-2xl bg-accent hover:bg-accent-hover disabled:opacity-65 text-accent-foreground font-extrabold text-sm shadow-md hover:shadow-lg hover:shadow-accent/25 transition-all cursor-pointer focus-ring"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          <span>{t('contact_page.sending')}</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" aria-hidden="true" />
                          <span>{t('ui.send', 'Yuborish')}</span>
                        </>
                      )}
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* RIGHT (6 cols): Prominent Interactive Map + Compact Direct Contact Hub */}
          <motion.div
            variants={fadeUp}
            custom={0.12}
            initial="hidden"
            animate="visible"
            className="lg:col-span-6 flex flex-col gap-5"
          >
            {/* 1. Prominent Interactive Map Card — Cleanly Cropped Without Google Chrome */}
            <div className="relative flex-1 min-h-[320px] sm:min-h-[360px] rounded-3xl overflow-hidden bg-card shadow-[0_4px_28px_-8px_rgba(0,0,0,0.07)] dark:shadow-[0_8px_32px_-8px_rgba(0,0,0,0.45)]">
              <iframe
                src={siteConfig.map_view}
                title={t('contact_page.map_title')}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute -top-[84px] -bottom-[84px] -left-[72px] -right-[72px] w-[calc(100%+144px)] h-[calc(100%+168px)] border-0 block"
                allowFullScreen
              />

              {/* Floating Location Overlay Bar */}
              <div className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4 rounded-2xl bg-card/95 dark:bg-[#192012]/95 backdrop-blur-md px-4 py-3 shadow-[0_8px_28px_-6px_rgba(0,0,0,0.22)] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-accent/20 text-[#9E6A0A] dark:text-accent flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold text-content truncate">
                      {t('contact.address_value')}
                    </div>
                    <div className="text-[11px] sm:text-xs text-muted truncate">
                      {t('contact.address_detail')}
                    </div>
                  </div>
                </div>

                <a
                  href={siteConfig.arda_khiva_map_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-accent hover:bg-accent-hover text-accent-foreground text-xs font-bold shadow-sm transition-colors focus-ring shrink-0"
                >
                  <span>{t('contact.open_in_maps', 'Open in Maps')}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* 2. Clean, Uncluttered Official Contact Card */}
            <div className="rounded-3xl bg-card p-5 sm:p-6 shadow-[0_4px_28px_-8px_rgba(0,0,0,0.07)] dark:shadow-[0_8px_32px_-8px_rgba(0,0,0,0.45)] space-y-5">
              {/* Top Row: Title + Live Status & Work Hours */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-content">
                  {t('contact_page.info_title')}
                </h2>

                <div className="flex items-center gap-2">
                  {isOpen && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/15 text-primary text-[11px] font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" aria-hidden="true" />
                      <span>{t('contact.open_now', 'Oçiq')}</span>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted font-medium">
                    <Clock className="w-3.5 h-3.5 text-primary dark:text-accent shrink-0" aria-hidden="true" />
                    <span className="font-timer tabular-nums">
                      {siteConfig.work_hours.start}–{siteConfig.work_hours.end}
                    </span>
                  </span>
                </div>
              </div>

              {/* Clean 2-Column Primary Contact Grid (1 Primary Phone + Stacked Dropdown & Email) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Primary Phone + Floating Stacked Dropdown */}
                <div ref={phoneDropdownRef} className="relative">
                  <div className="rounded-2xl bg-[#F6F7F3] dark:bg-white/[0.04] px-3.5 py-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted mb-1">
                        <Phone className="w-3 h-3 text-primary dark:text-accent shrink-0" aria-hidden="true" />
                        <span>{t('contact_page.phone_label')}</span>
                      </div>
                      <a
                        href={`tel:${primaryPhone}`}
                        className="text-xs sm:text-sm font-bold text-content hover:text-primary dark:hover:text-accent font-timer tabular-nums transition-colors block truncate focus-ring rounded"
                      >
                        {formatPhoneDisplay(primaryPhone)}
                      </a>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopy(primaryPhone, formatPhoneDisplay(primaryPhone))}
                        aria-label={t('contact.copy', 'Copy')}
                        title={copiedKey === primaryPhone ? t('contact.copied') : t('contact.copy')}
                        className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer focus-ring ${
                          copiedKey === primaryPhone
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted hover:text-content hover:bg-white dark:hover:bg-white/10'
                        }`}
                      >
                        {copiedKey === primaryPhone ? (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>

                      {extraPhones.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setShowExtraPhones((v) => !v)}
                          aria-expanded={showExtraPhones}
                          aria-haspopup="menu"
                          title={t('contact_page.more_phones')}
                          className={`h-7 px-1.5 rounded-lg inline-flex items-center gap-0.5 text-[11px] font-bold transition-colors cursor-pointer focus-ring ${
                            showExtraPhones
                              ? 'bg-primary/15 text-primary'
                              : 'text-muted hover:text-content hover:bg-white dark:hover:bg-white/10'
                          }`}
                        >
                          <span>+{extraPhones.length}</span>
                          <ChevronDown
                            className={`w-3 h-3 transition-transform duration-200 ${
                              showExtraPhones ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Stacked Extra Phone Numbers Dropdown (stays strictly under Phone) */}
                  <AnimatePresence initial={false}>
                    {showExtraPhones && extraPhones.length > 0 && (
                      <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: -6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.98 }}
                        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 rounded-2xl bg-card p-1.5 shadow-[0_14px_34px_-8px_rgba(0,0,0,0.16)] dark:shadow-[0_16px_38px_-8px_rgba(0,0,0,0.65)] ring-1 ring-black/[0.05] dark:ring-white/[0.08]"
                      >
                        <div className="flex flex-col gap-1">
                          {extraPhones.map((rawPhone) => {
                            const formatted = formatPhoneDisplay(rawPhone);
                            const isCopied = copiedKey === rawPhone;
                            return (
                              <div
                                key={rawPhone}
                                role="menuitem"
                                className="flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 hover:bg-[#F6F7F3] dark:hover:bg-white/[0.06] transition-colors"
                              >
                                <a
                                  href={`tel:${rawPhone}`}
                                  className="inline-flex items-center gap-2 min-w-0 text-xs sm:text-[13px] font-bold text-content hover:text-primary dark:hover:text-accent font-timer tabular-nums transition-colors focus-ring rounded truncate"
                                >
                                  <Phone
                                    className="w-3.5 h-3.5 text-primary/80 dark:text-accent/80 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span className="truncate">{formatted}</span>
                                </a>
                                <button
                                  type="button"
                                  onClick={() => handleCopy(rawPhone, formatted)}
                                  aria-label={t('contact.copy', 'Copy')}
                                  title={isCopied ? t('contact.copied') : t('contact.copy')}
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer focus-ring shrink-0 ${
                                    isCopied
                                      ? 'bg-primary text-primary-foreground'
                                      : 'text-muted hover:text-content hover:bg-white dark:hover:bg-white/10'
                                  }`}
                                >
                                  {isCopied ? (
                                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                  )}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Email */}
                <div className="rounded-2xl bg-[#F6F7F3] dark:bg-white/[0.04] px-3.5 py-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted mb-1">
                      <Mail className="w-3 h-3 text-[#B87D14] dark:text-accent shrink-0" aria-hidden="true" />
                      <span>{t('ui.email', 'Email')}</span>
                    </div>
                    <a
                      href={`mailto:${siteConfig.email}`}
                      className="text-xs sm:text-sm font-bold text-content hover:text-primary dark:hover:text-accent transition-colors block truncate focus-ring rounded"
                    >
                      {siteConfig.email}
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy('email', siteConfig.email)}
                    aria-label={t('contact.copy', 'Copy')}
                    title={copiedKey === 'email' ? t('contact.copied') : t('contact.copy')}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer focus-ring shrink-0 ${
                      copiedKey === 'email'
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted hover:text-content hover:bg-white dark:hover:bg-white/10'
                    }`}
                  >
                    {copiedKey === 'email' ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {/* Bottom Bar: Work Days + Socials + Khiva 360 */}
              <div className="pt-4 border-t border-border/70 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {socialItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <a
                        key={item.id}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={item.label}
                        title={item.label}
                        className={`w-9 h-9 rounded-xl bg-[#F3F5EE] dark:bg-white/[0.06] text-content flex items-center justify-center transition-all focus-ring ${item.hoverClass}`}
                      >
                        <Icon className="w-4 h-4" />
                      </a>
                    );
                  })}
                </div>

                <a
                  href={siteConfig.khiva_360}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F3F5EE] hover:bg-[#E7ECE0] dark:bg-white/[0.06] dark:hover:bg-white/[0.11] text-xs font-bold text-content transition-colors focus-ring"
                >
                  <Compass className="w-3.5 h-3.5 text-primary dark:text-accent" aria-hidden="true" />
                  <span>{t('contact.virtual_tour', 'Khiva 360°')}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
