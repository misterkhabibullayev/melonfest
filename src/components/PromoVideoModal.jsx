import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Film, X } from 'lucide-react';
import { PROMO_VIDEO_LANGUAGES } from '../data/festivalMedia';
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap';

export const PromoVideoModal = ({ isOpen, onClose }) => {
  const { t, i18n } = useTranslation();
  const modalRef = useRef(null);

  const initialLang = (() => {
    const code = String(i18n.language || 'uz')
      .slice(0, 2)
      .toLowerCase();
    const matched = PROMO_VIDEO_LANGUAGES.find((item) => item.code === code);
    return matched ? matched.code : 'uz';
  })();

  const [selectedLang, setSelectedLang] = useState(initialLang);

  useDialogFocusTrap(isOpen, modalRef, { onClose });

  useEffect(() => {
    if (isOpen) {
      setSelectedLang(initialLang);
    }
  }, [isOpen, initialLang]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const activeVideo =
    PROMO_VIDEO_LANGUAGES.find((item) => item.code === selectedLang) ||
    PROMO_VIDEO_LANGUAGES[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={t('hero.about_festival')}
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#051216]/85 backdrop-blur-md"
        aria-hidden="true"
      />

      <div
        ref={modalRef}
        className="relative z-10 w-full max-w-4xl overflow-hidden rounded-2xl border border-[#F5C962]/30 bg-[#0A1A1F] text-white shadow-2xl"
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5 min-w-0">
            <Film className="h-4 w-4 shrink-0 text-[#F5C962]" aria-hidden="true" />
            <span className="truncate text-sm font-semibold text-white">
              {t('hero.about_festival')}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('section.close')}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Video Frame */}
        <div className="relative aspect-video w-full bg-black">
          <video
            key={activeVideo.src}
            src={activeVideo.src}
            poster="/media/about2.webp"
            controls
            autoPlay
            playsInline
            className="h-full w-full object-contain"
          />
        </div>

        {/* 10-Language Promo Track Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-white/10 bg-[#081519] px-4 py-3 sm:px-5">
          {PROMO_VIDEO_LANGUAGES.map((track) => {
            const isSelected = track.code === activeVideo.code;
            return (
              <button
                key={track.code}
                type="button"
                onClick={() => setSelectedLang(track.code)}
                aria-pressed={isSelected}
                className={[
                  'rounded-full px-3 py-1 text-xs font-medium transition-colors',
                  isSelected
                    ? 'bg-[#EAB343] text-[#13221C] font-semibold'
                    : 'border border-white/15 text-white/80 hover:border-[#F5C962]/60 hover:text-white',
                ].join(' ')}
              >
                {track.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
