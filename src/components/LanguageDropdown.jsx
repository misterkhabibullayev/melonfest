import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { FlagIcon } from './FlagIcon';
import { MobileBottomSheet, useIsMobile } from './MobileBottomSheet';

export const LanguageDropdown = ({ isOverHero = false }) => {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const closeTimerRef = useRef(null);
  const isMobile = useIsMobile();

  const isDesktopMouse = (e) =>
    !isMobile &&
    e.pointerType === 'mouse' &&
    typeof window !== 'undefined' &&
    window.innerWidth >= 1024 &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const cancelScheduledClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handlePointerEnter = (e) => {
    if (!isDesktopMouse(e)) return;
    cancelScheduledClose();
    setIsOpen(true);
  };

  const handlePointerLeave = (e) => {
    if (!isDesktopMouse(e)) return;
    cancelScheduledClose();
    closeTimerRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 150);
  };

  useEffect(() => {
    return () => cancelScheduledClose();
  }, []);

  // Normalize current language code (e.g., 'en-US' -> 'en')
  const currentLangCode = (i18n.language || 'en').slice(0, 2);
  const currentLang =
    siteConfig.languages.find((l) => l.code === currentLangCode) ||
    siteConfig.languages[0];

  useEffect(() => {
    if (isMobile) return;
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobile]);

  const handleSelectLang = (targetLang) => {
    i18n.changeLanguage(targetLang.code);
    localStorage.setItem('i18nextLng', targetLang.code);
    setIsOpen(false);
  };

  return (
    <div
      className="relative"
      ref={dropdownRef}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <button
        type="button"
        onClick={(e) => {
          if (
            !isMobile &&
            e.detail > 0 &&
            window.innerWidth >= 1024 &&
            window.matchMedia('(hover: hover) and (pointer: fine)').matches
          ) {
            setIsOpen(true);
            return;
          }
          setIsOpen((prev) => !prev);
        }}
        className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-bold border transition-colors cursor-pointer focus-ring shrink-0 ${
          isOpen
            ? 'bg-accent text-accent-foreground border-accent'
            : 'border-border text-content hover:bg-accent hover:text-accent-foreground hover:border-accent'
        }`}
        title={t('ui.change_language', 'Tilni tanlash')}
        aria-label={t('ui.change_language', 'Tilni tanlash')}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <FlagIcon code={currentLang.code} className="w-5 h-5 shrink-0" />
        <span className="sm:hidden tracking-wide">{currentLang.short}</span>
        <span className="hidden sm:inline tracking-wide">{currentLang.label}</span>
      </button>

      {/* Desktop / Tablet Anchored Popover (pt-2 hover bridge prevents accidental close across gap) */}
      {isOpen && !isMobile && (
        <div className="hidden sm:block absolute right-0 top-full pt-2 z-[200]">
          <div
            className="w-44 max-w-[calc(100vw-2rem)] max-h-80 overflow-y-auto p-1.5 rounded-2xl bg-card border border-border shadow-2xl shadow-black/10 dark:shadow-black/60 animate-in fade-in zoom-in-95 duration-150"
            role="listbox"
            aria-label={t('ui.change_language', 'Mavjud tillar')}
          >
            <div className="space-y-1">
              {siteConfig.languages.map((item) => {
                const isSelected = currentLang.code === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => handleSelectLang(item)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all text-left cursor-pointer focus-ring ${
                      isSelected
                        ? 'bg-accent text-accent-foreground font-bold border border-accent'
                        : 'text-content hover:bg-body border border-transparent'
                    }`}
                    role="option"
                    title={item.label}
                    aria-label={item.label}
                    aria-selected={isSelected}
                  >
                    <div className="flex items-center gap-2.5">
                      <FlagIcon code={item.code} className="w-5 h-5 shrink-0" />
                      <span className="font-medium">{item.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Sheet Drawer */}
      <MobileBottomSheet
        isOpen={isOpen && isMobile}
        onClose={() => setIsOpen(false)}
        title={t('ui.change_language', 'Tilni tanlash')}
        closeLabel={t('section.close', 'Yopiş')}
      >
        <div
          className="space-y-1.5"
          role="listbox"
          aria-label={t('ui.change_language', 'Tilni tanlash')}
        >
          {siteConfig.languages.map((item) => {
            const isSelected = currentLang.code === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => handleSelectLang(item)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm transition-all text-left cursor-pointer focus-ring border ${
                  isSelected
                    ? 'bg-accent/20 dark:bg-accent/15 border-accent text-content font-bold'
                    : 'bg-body/60 dark:bg-white/[0.03] border-border/70 text-content hover:bg-body font-medium'
                }`}
                role="option"
                aria-selected={isSelected}
              >
                <div className="flex items-center gap-3">
                  <FlagIcon code={item.code} className="w-6 h-6 shrink-0" />
                  <span>{item.label}</span>
                  <span className="text-[11px] font-mono text-muted uppercase">
                    {item.short}
                  </span>
                </div>

                {isSelected && (
                  <span className="w-6 h-6 rounded-full bg-accent text-accent-foreground flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 stroke-[2.8]" aria-hidden="true" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </MobileBottomSheet>
    </div>
  );
};
