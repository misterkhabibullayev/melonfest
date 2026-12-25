import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Play } from 'lucide-react';
import { PromoVideoModal } from './PromoVideoModal';

export const HeroSection = () => {
  const { t } = useTranslation();
  const [videoOpen, setVideoOpen] = useState(false);

  return (
    <>
      <section
        aria-label={t('hero.bg_alt')}
        className="sticky top-0 z-10 flex min-h-[100svh] w-full flex-col overflow-hidden bg-[#07181D] text-white"
      >
        {/* Full-Bleed Background Video */}
        <video
          src="/media/videos/herovideo.mp4"
          poster="/media/about2.webp"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Atmospheric Scrim: preserves crisp contrast for transparent header, hero copy & bottom bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#06181D]/78 via-[#06181D]/20 to-[#06181D]/95"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#06181D]/70 via-[#06181D]/20 to-transparent"
        />

        {/* Foreground Container: Header clearance at top, Y-axis centered Hero copy in middle, 4-column strip at bottom */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 pt-28 pb-8 sm:px-6 sm:pt-32 sm:pb-10 lg:pt-36">
          <div className="flex flex-1 items-center py-6 sm:py-10">
            <div className="max-w-3xl">
              <h1 className="font-display text-3xl sm:text-5xl lg:text-[58px] font-bold leading-[1.08] tracking-[-0.02em] text-[#FAF8F3] text-balance">
                {t('main.title')}
              </h1>

              {/* Primary Brand Gold accent bar anchoring headline to lead copy */}
              <div
                aria-hidden="true"
                className="mt-5 h-[3px] w-16 rounded-full bg-[#EAB343]"
              />

              <p className="mt-4 max-w-xl text-sm sm:text-base lg:text-lg leading-relaxed text-[#E8F1F1]">
                {t('hero.subtitle')}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/about"
                  title={t('hero.about_us_title')}
                  className="btn-brand-primary inline-flex h-12 items-center gap-2.5 rounded-full px-6 text-sm sm:text-[15px] font-semibold"
                >
                  <span>{t('hero.about_us')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <Link
                  to="/gallery"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-[#F5C962]/55 bg-[#06181D]/30 px-6 text-sm sm:text-[15px] font-medium text-white backdrop-blur-[2px] transition-colors hover:border-[#F5C962] hover:bg-[#EAB343]/20"
                >
                  <span>{t('navlinks.gallery')}</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom 4-Column Architectural Strip: 3 Festival Facts + Interactive Video Reel Trigger */}
          <div className="border-t border-[#F5C962]/30 pt-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:items-center lg:gap-6">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-2 w-2 shrink-0 rotate-45 bg-[#EAB343]"
                />
                <div>
                  <p className="text-sm font-semibold text-[#F5C962]">
                    {t('hero.badge_date_title')}
                  </p>
                  <p className="mt-0.5 text-xs text-white/85">
                    {t('hero.badge_date_sub')}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-2 w-2 shrink-0 rotate-45 bg-[#EAB343]"
                />
                <div>
                  <p className="text-sm font-semibold text-[#F5C962]">
                    {t('hero.badge_varieties_title')}
                  </p>
                  <p className="mt-0.5 text-xs text-white/85">
                    {t('hero.badge_varieties_sub')}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-2 w-2 shrink-0 rotate-45 bg-[#EAB343]"
                />
                <div>
                  <p className="text-sm font-semibold text-[#F5C962]">
                    {t('hero.badge_entry_title')}
                  </p>
                  <p className="mt-0.5 text-xs text-white/85">
                    {t('hero.badge_entry_sub')}
                  </p>
                </div>
              </div>

              <div className="lg:justify-self-end">
                <button
                  type="button"
                  onClick={() => setVideoOpen(true)}
                  title={t('hero.about_festival_title')}
                  className="group inline-flex w-full sm:w-auto items-center gap-3 rounded-full border border-[#F5C962]/45 bg-[#06181D]/45 py-2 pl-2.5 pr-4 text-left backdrop-blur-[2px] transition-colors hover:border-[#F5C962] hover:bg-[#EAB343]/15"
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAB343] text-[#13221C] transition-transform duration-200 group-hover:scale-105 group-hover:bg-[#F5C962]">
                    <Play className="h-4 w-4 fill-current translate-x-[1px]" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-[#F5C962] leading-tight">
                      {t('hero.about_festival')}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-white/85 leading-tight">
                      {t('hero.about_festival_title')}
                    </span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PromoVideoModal isOpen={videoOpen} onClose={() => setVideoOpen(false)} />
    </>
  );
};
