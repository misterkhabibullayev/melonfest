import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Link2,
  X,
} from 'lucide-react';
import { MobileBottomSheet, useIsMobile } from './MobileBottomSheet';

/* ===== Official Authentic Circular App Icons (56x56 rounded-full) ===== */

const TelegramCircleLogo = () => (
  <img
    src="/media/logo/telegram.svg"
    alt="Telegram"
    className="w-14 h-14 rounded-full object-cover block"
    draggable={false}
  />
);

const InstagramCircleLogo = () => {
  const gradId = useId();
  return (
    <svg viewBox="0 0 64 64" className="w-14 h-14 rounded-full block" aria-hidden="true">
      <defs>
        <radialGradient id={gradId} cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#FDF497" />
          <stop offset="10%" stopColor="#FDF497" />
          <stop offset="45%" stopColor="#FD5949" />
          <stop offset="68%" stopColor="#D6249F" />
          <stop offset="100%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="32" fill={`url(#${gradId})`} />
      <rect
        x="18"
        y="18"
        width="28"
        height="28"
        rx="8"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3"
      />
      <circle
        cx="32"
        cy="32"
        r="6.8"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3"
      />
      <circle cx="40.2" cy="23.8" r="1.9" fill="#FFFFFF" />
    </svg>
  );
};

const FacebookCircleLogo = () => (
  <img
    src="/media/logo/facebook.svg"
    alt="Facebook"
    className="w-14 h-14 rounded-full object-cover block"
    draggable={false}
  />
);

const WhatsAppCircleLogo = () => {
  const gradId = useId();
  return (
    <svg viewBox="0 0 64 64" className="w-14 h-14 rounded-full block" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#60D669" />
          <stop offset="100%" stopColor="#20B038" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="32" fill={`url(#${gradId})`} />
      <path
        fill="#FFFFFF"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M44.7 19.3A17.8 17.8 0 0 0 32.08 14C22.22 14 14.2 22.02 14.2 31.88c0 3.15.82 6.23 2.38 8.94L14 50l9.44-2.48a17.8 17.8 0 0 0 8.64 2.2h.01c9.85 0 17.88-8.02 17.88-17.88 0-4.78-1.86-9.27-5.27-12.54Zm-12.62 27.4h-.01a14.8 14.8 0 0 1-7.55-2.07l-.54-.32-5.6 1.47 1.5-5.46-.35-.56a14.8 14.8 0 0 1-2.28-7.88c0-8.19 6.66-14.85 14.86-14.85 3.96 0 7.69 1.54 10.5 4.35a14.76 14.76 0 0 1 4.34 10.5c0 8.2-6.66 14.82-14.87 14.82Zm8.15-11.12c-.45-.22-2.64-1.3-3.05-1.45-.41-.15-.71-.22-1 .23-.3.44-1.15 1.45-1.41 1.75-.26.3-.52.33-.97.11-.45-.22-1.89-.7-3.6-2.22-1.33-1.19-2.23-2.65-2.49-3.1-.26-.45-.03-.69.2-.91.2-.2.45-.52.67-.78.22-.26.3-.45.45-.74.15-.3.07-.56-.04-.78-.11-.23-1-2.42-1.37-3.31-.36-.87-.73-.75-1-.76h-.86c-.3 0-.78.11-1.19.56-.41.44-1.56 1.52-1.56 3.71 0 2.2 1.6 4.32 1.82 4.62.22.3 3.15 4.81 7.63 6.75 1.07.46 1.9.74 2.55.94 1.07.34 2.04.29 2.81.18.86-.13 2.64-1.08 3.01-2.12.37-1.04.37-1.93.26-2.12-.11-.18-.41-.3-.86-.52Z"
      />
    </svg>
  );
};

const RedditCircleLogo = () => (
  <svg viewBox="0 0 64 64" className="w-14 h-14 rounded-full block" aria-hidden="true">
    <circle cx="32" cy="32" r="32" fill="#FF4500" />
    <path
      fill="#FFFFFF"
      d="M49.5 32c0-2.1-1.7-3.8-3.8-3.8-1 0-1.9.4-2.6 1.1-2.6-1.8-6.1-3-10-3.2l1.7-8 5.6 1.2c.1 1.4 1.3 2.6 2.7 2.6 1.5 0 2.7-1.2 2.7-2.7s-1.2-2.7-2.7-2.7c-1.1 0-2 .6-2.4 1.5l-6.2-1.3a.7.7 0 0 0-.8.5l-1.9 9c-4 .1-7.6 1.3-10.2 3.2a3.8 3.8 0 0 0-2.6-1.1 3.8 3.8 0 0 0-1.6 7.3c-.1.4-.1.8-.1 1.1 0 5.8 6.8 10.6 15.2 10.6 8.4 0 15.2-4.7 15.2-10.6 0-.4 0-.8-.1-1.1 1.3-.6 2.3-1.9 2.3-3.5Zm-24 2.7a2.5 2.5 0 1 1 5 0 2.5 2.5 0 0 1-5 0Zm13.9 6.6c-1.7 1.7-5 1.8-5.9 1.8h-.1c-.9 0-4.2-.1-5.9-1.8a.65.65 0 0 1 .9-.9c1.1 1.1 3.4 1.4 5 1.4h.1c1.6 0 3.9-.3 5-1.4a.65.65 0 0 1 .9.9Zm-.4-4.1a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z"
    />
  </svg>
);

const XCircleLogo = () => (
  <svg viewBox="0 0 64 64" className="w-14 h-14 rounded-full block" aria-hidden="true">
    <circle cx="32" cy="32" r="32" fill="#0F1419" />
    <path
      fill="#FFFFFF"
      d="M36.3 29.7 48.2 16h-2.8L35 27.9 26.8 16h-9.5l12.5 18.1L17.3 48h2.8l10.9-12.6L39.7 48h9.5L36.3 29.7Zm-3.9 4.5-1.3-1.8-10-14.2h4.3l8.1 11.4 1.3 1.8 10.5 14.9h-4.3l-8.6-12.1Z"
    />
  </svg>
);

const LinkedInCircleLogo = () => (
  <svg viewBox="0 0 64 64" className="w-14 h-14 rounded-full block" aria-hidden="true">
    <circle cx="32" cy="32" r="32" fill="#0A66C2" />
    <path
      fill="#FFFFFF"
      d="M23.5 27.5h-5.3V45h5.3V27.5Zm-2.65-8.5a3.1 3.1 0 1 0 0 6.2 3.1 3.1 0 0 0 0-6.2ZM46 34.7c0-5-2.7-7.7-6.9-7.7-3.1 0-4.6 1.7-5.4 3v-2.5h-5.2c.1 1.6 0 17.5 0 17.5h5.2v-9.8c0-.5 0-1.1.2-1.4.4-1.1 1.4-2.2 3.1-2.2 2.2 0 3.1 1.7 3.1 4.1V45H46V34.7Z"
    />
  </svg>
);

/* Official Google Messages Blue Circle Icon */
const GoogleMessagesLogo = () => {
  const gradId = useId();
  return (
    <svg viewBox="0 0 64 64" className="w-14 h-14 rounded-full block" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#3B8BFF" />
          <stop offset="100%" stopColor="#1A73E8" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="32" fill={`url(#${gradId})`} />
      {/* Iconic Google Messages layered speech bubble */}
      <path
        fill="#FFFFFF"
        d="M44.8 19.5H19.2c-2.6 0-4.7 2.1-4.7 4.7v15.4c0 2.6 2.1 4.7 4.7 4.7h4.2v4.8c0 .8.9 1.3 1.6.8l7.3-5.6h12.5c2.6 0 4.7-2.1 4.7-4.7V24.2c0-2.6-2.1-4.7-4.7-4.7Z"
      />
      <rect x="21.5" y="26.5" width="21" height="2.7" rx="1.35" fill="#1A73E8" />
      <rect x="21.5" y="31.5" width="16.5" height="2.7" rx="1.35" fill="#1A73E8" />
      <rect x="21.5" y="36.5" width="11.5" height="2.7" rx="1.35" fill="#7AB3FF" />
    </svg>
  );
};

/* Official Gmail 4-Color Circle Icon */
const GmailCircleLogo = () => (
  <svg viewBox="0 0 64 64" className="w-14 h-14 rounded-full block border border-border/60" aria-hidden="true">
    <circle cx="32" cy="32" r="32" fill="#FFFFFF" />
    <g transform="translate(14, 18) scale(1.5)">
      <path fill="#4285F4" d="M2 16.5A1.5 1.5 0 0 0 3.5 18H6v-8.5L1.5 6.2v10.3h.5Z" />
      <path fill="#34A853" d="M18 18h2.5a1.5 1.5 0 0 0 1.5-1.5V6.2L17.5 9.5V18h.5Z" />
      <path fill="#FBBC04" d="M18 3.8v5.7L22 6.2V4.5a2 2 0 0 0-3.2-1.6l-.8.9Z" />
      <path fill="#EA4335" d="M6 9.5V3.8l6 4.5 6-4.5v5.7l-6 4.5-6-4.5Z" />
      <path fill="#C5221F" d="M2 4.5v1.7l4 3.3V3.8l-.8-.9A2 2 0 0 0 2 4.5Z" />
    </g>
  </svg>
);

export const ShareModal = ({ isOpen, onClose, url, title }) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const scrollRowRef = useRef(null);

  const [copied, setCopied] = useState(false);
  const [hintToast, setHintToast] = useState('');
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '');
  const shareText = title || (typeof document !== 'undefined' ? document.title : '');

  const updateScrollState = useCallback(() => {
    const el = scrollRowRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setCopied(false);
      setHintToast('');
      setCanPrev(false);
      setCanNext(true);
      return;
    }

    // Measure scroll overflow right after modal opens
    const rafId = requestAnimationFrame(updateScrollState);
    window.addEventListener('resize', updateScrollState);

    if (isMobile) {
      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', updateScrollState);
      };
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateScrollState);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isMobile, onClose, updateScrollState]);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      return true;
    } catch {
      try {
        const input = document.createElement('input');
        input.value = shareUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        input.remove();
        return true;
      } catch {
        return false;
      }
    }
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard();
    if (ok) {
      setCopied(true);
      setHintToast('');
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleInstagramShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: shareText, url: shareUrl });
        return;
      } catch {
        // Fallback below
      }
    }
    await copyToClipboard();
    setCopied(true);
    setHintToast(t('news_page.ig_copied_hint', 'Link copied — paste it in Instagram'));
    window.open('https://www.instagram.com/', '_blank', 'noopener,noreferrer');
    setTimeout(() => {
      setCopied(false);
      setHintToast('');
    }, 3200);
  };

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(shareText);

  const shareChannels = [
    {
      id: 'telegram',
      label: 'Telegram',
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
      Logo: TelegramCircleLogo,
    },
    {
      id: 'instagram',
      label: 'Instagram',
      onClick: handleInstagramShare,
      Logo: InstagramCircleLogo,
    },
    {
      id: 'facebook',
      label: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      Logo: FacebookCircleLogo,
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`,
      Logo: WhatsAppCircleLogo,
    },
    {
      id: 'reddit',
      label: 'Reddit',
      href: `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedText}`,
      Logo: RedditCircleLogo,
    },
    {
      id: 'x',
      label: 'X',
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`,
      Logo: XCircleLogo,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      Logo: LinkedInCircleLogo,
    },
    {
      id: 'messages',
      label: t('news_page.messages', 'Messages'),
      href: `sms:?body=${encodeURIComponent(`${shareText} ${shareUrl}`)}`,
      Logo: GoogleMessagesLogo,
      isSelf: true,
    },
    {
      id: 'email',
      label: 'Gmail',
      href: `mailto:?subject=${encodedText}&body=${encodeURIComponent(`${shareText}\n\n${shareUrl}`)}`,
      Logo: GmailCircleLogo,
      isSelf: true,
    },
  ];

  const scrollIcons = (dir) => {
    scrollRowRef.current?.scrollBy({ left: dir * 240, behavior: 'smooth' });
  };

  const modalTitle = t('news_page.share', 'Share');

  const bodyContent = (
    <div className="space-y-5">
      {/* Clean Article Title Context */}
      {shareText && (
        <p className="text-xs sm:text-sm font-semibold text-content/85 leading-snug line-clamp-2 border-l-2 border-accent pl-3 py-0.5">
          {shareText}
        </p>
      )}

      {/* Horizontal Swiper matching MelonsSection — flush edge logos + conditional Prev/Next arrows */}
      <div className="relative">
        {/* Left Fade Scrim (only when scrolled right) */}
        <div
          className={`pointer-events-none hidden sm:block absolute left-0 top-0 bottom-0 w-14 z-10 bg-gradient-to-r from-card via-card/85 to-transparent transition-opacity duration-200 ${
            canPrev ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden="true"
        />

        {/* Right Fade Scrim (only when more logos ahead) */}
        <div
          className={`pointer-events-none hidden sm:block absolute right-0 top-0 bottom-0 w-14 z-10 bg-gradient-to-l from-card via-card/85 to-transparent transition-opacity duration-200 ${
            canNext ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden="true"
        />

        {/* Left Prev Button — hidden until user scrolls right */}
        <button
          type="button"
          onClick={() => scrollIcons(-1)}
          disabled={!canPrev}
          aria-label={t('ui.prev', 'Previous')}
          className="hidden sm:flex absolute left-0 top-[34px] -translate-y-1/2 z-20 w-9 h-9 rounded-full border border-border/90 bg-card/95 backdrop-blur-md text-content hover:bg-accent hover:text-accent-foreground hover:border-accent disabled:opacity-0 disabled:pointer-events-none items-center justify-center transition-all duration-200 cursor-pointer focus-ring shadow-md shadow-black/10"
        >
          <ChevronLeft className="w-4 h-4 stroke-[2.3]" aria-hidden="true" />
        </button>

        {/* Right Next Button — hidden when scrolled all the way to the end */}
        <button
          type="button"
          onClick={() => scrollIcons(1)}
          disabled={!canNext}
          aria-label={t('ui.next', 'Next')}
          className="hidden sm:flex absolute right-0 top-[34px] -translate-y-1/2 z-20 w-9 h-9 rounded-full border border-border/90 bg-card/95 backdrop-blur-md text-content hover:bg-accent hover:text-accent-foreground hover:border-accent disabled:opacity-0 disabled:pointer-events-none items-center justify-center transition-all duration-200 cursor-pointer focus-ring shadow-md shadow-black/10"
        >
          <ChevronRight className="w-4 h-4 stroke-[2.3]" aria-hidden="true" />
        </button>

        {/* Flush Edge-to-Edge Scrollable Logo Track */}
        <div
          ref={scrollRowRef}
          onScroll={updateScrollState}
          className="flex items-start gap-4 overflow-x-auto no-scrollbar py-1.5 px-0.5 scroll-smooth snap-x"
        >
          {shareChannels.map((item) => {
            const Logo = item.Logo;
            const inner = (
              <>
                <span className="rounded-full transition-transform duration-200 group-hover/item:scale-105 block">
                  <Logo />
                </span>
                <span className="text-[11px] font-semibold text-content/80 group-hover/item:text-content text-center leading-tight max-w-[70px] transition-colors">
                  {item.label}
                </span>
              </>
            );

            if (item.onClick) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className="group/item flex flex-col items-center gap-2 shrink-0 w-[68px] snap-start cursor-pointer focus-ring rounded-xl py-0.5"
                >
                  {inner}
                </button>
              );
            }

            return (
              <a
                key={item.id}
                href={item.href}
                target={item.isSelf ? undefined : '_blank'}
                rel={item.isSelf ? undefined : 'noopener noreferrer'}
                className="group/item flex flex-col items-center gap-2 shrink-0 w-[68px] snap-start focus-ring rounded-xl py-0.5"
              >
                {inner}
              </a>
            );
          })}
        </div>
      </div>

      {/* Inline Instagram copy hint if triggered */}
      {hintToast && (
        <p className="text-xs font-semibold text-primary dark:text-accent text-center">
          {hintToast}
        </p>
      )}

      {/* Bottom Copy Link Row */}
      <div className="flex items-center gap-2 p-1.5 pl-3.5 rounded-2xl bg-body border border-border">
        <Link2 className="w-4 h-4 text-muted shrink-0" aria-hidden="true" />
        <input
          type="text"
          readOnly
          value={shareUrl}
          onFocus={(e) => e.currentTarget.select()}
          aria-label={t('news_page.copy_url_label', 'Page link')}
          className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-content/85 font-mono truncate outline-none"
        />
        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer focus-ring ${
            copied
              ? 'bg-primary text-primary-foreground'
              : 'bg-accent hover:bg-accent-hover text-accent-foreground'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('news_page.link_copied', 'Copied')}</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('contact.copy', 'Copy')}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  // Mobile: Bottom Sheet rising from bottom
  if (isMobile) {
    return (
      <MobileBottomSheet
        isOpen={isOpen}
        onClose={onClose}
        title={modalTitle}
        closeLabel={t('section.close', 'Close')}
      >
        {bodyContent}
      </MobileBottomSheet>
    );
  }

  // Desktop: Clean Compact Centered Modal
  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-sm hidden sm:flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={modalTitle}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-card border border-border shadow-2xl overflow-hidden"
          >
            {/* Header: "Ulashish" + Close X */}
            <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-3">
              <h3 className="text-base sm:text-lg font-extrabold text-content">
                {modalTitle}
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label={t('section.close', 'Close')}
                className="w-8 h-8 rounded-full bg-body hover:bg-primary/10 border border-border text-muted hover:text-content flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-ring"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6">{bodyContent}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
