import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const ZONE_VISUALS = {
  tasting: {
    image: '/media/zones/tasting.webp',
    objectPosition: 'object-center',
  },
  awards: {
    image: '/media/zones/awards.webp',
    objectPosition: 'object-center',
  },
  concerts: {
    image: '/media/zones/concerts.webp',
    objectPosition: 'object-[50%_38%]',
  },
  crafts: {
    image: '/media/zones/crafts.webp',
    objectPosition: 'object-[50%_62%]',
  },
  tourism: {
    image: '/media/zones/tourism.webp',
    objectPosition: 'object-[50%_42%]',
  },
  family: {
    image: '/media/zones/family.webp',
    objectPosition: 'object-[50%_45%]',
  },
};

const FALLBACK_KEYS = ['tasting', 'awards', 'concerts', 'crafts', 'tourism', 'family'];

const SILKY_EASE = 'cubic-bezier(0.4, 0, 0.2, 1)';

export const ZonesVisualShowcase = ({ zones = [] }) => {
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);
  const hoverTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, []);

  const scheduleActivate = (idx) => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      setActiveIndex(idx);
    }, 40);
  };

  const activateImmediately = (idx) => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    setActiveIndex(idx);
  };

  if (!zones.length) return null;

  const desktopGridColumns = zones
    .map((_, idx) => (idx === activeIndex ? '3.4fr' : '0.95fr'))
    .join(' ');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Desktop (lg+): Synchronized CSS Grid 6-Slat Gallery — Silky Open/Close, Zero Reflow */}
      <div
        className="hidden lg:grid h-[490px] xl:h-[530px] gap-2.5 xl:gap-3"
        style={{
          gridTemplateColumns: desktopGridColumns,
          transition: `grid-template-columns 720ms ${SILKY_EASE}`,
        }}
        onMouseLeave={() => {
          if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
        }}
      >
        {zones.map((zone, idx) => {
          const isActive = activeIndex === idx;
          const visual =
            ZONE_VISUALS[zone.id] ||
            ZONE_VISUALS[FALLBACK_KEYS[idx % FALLBACK_KEYS.length]];

          return (
            <div
              key={zone.id || idx}
              role="button"
              tabIndex={0}
              aria-expanded={isActive}
              onMouseEnter={() => scheduleActivate(idx)}
              onFocus={() => activateImmediately(idx)}
              onClick={() => activateImmediately(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  activateImmediately(idx);
                }
              }}
              className="group relative min-w-0 h-full rounded-[26px] overflow-hidden bg-[#14120D] cursor-pointer shadow-md shadow-black/10 dark:shadow-black/45 focus-ring select-none"
            >
              {/* Full-Bleed Khiva Festival Photograph with Synchronized Smooth Scale & Tone */}
              <img
                src={visual.image}
                alt={zone.title}
                loading="lazy"
                style={{
                  transition: `transform 780ms ${SILKY_EASE}, filter 650ms ${SILKY_EASE}`,
                }}
                className={`absolute inset-0 w-full h-full object-cover ${visual.objectPosition} will-change-transform ${
                  isActive
                    ? 'scale-[1.03] brightness-100'
                    : 'scale-100 brightness-[0.88] group-hover:brightness-95'
                }`}
              />

              {/* Unified Editorial Dark Scrim (constant gradient + smooth opacity overlay to prevent gradient snap) */}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F0C07]/95 via-[#0F0C07]/38 to-black/10"
                aria-hidden="true"
              />
              <div
                style={{ transition: `opacity 650ms ${SILKY_EASE}` }}
                className={`pointer-events-none absolute inset-0 bg-[#0F0C07]/25 ${
                  isActive ? 'opacity-0' : 'opacity-100'
                }`}
                aria-hidden="true"
              />

              {/* Subtle Golden Edge Highlight on Active Slat */}
              <div
                style={{ transition: `box-shadow 650ms ${SILKY_EASE}` }}
                className={`pointer-events-none absolute inset-0 rounded-[26px] ring-1 ring-inset ${
                  isActive ? 'ring-accent/45' : 'ring-white/10'
                }`}
                aria-hidden="true"
              />

              {/* Collapsed State: Vertical Title aligned on the LEFT side (No Icon, No Truncation) */}
              <div
                style={{
                  transition: isActive
                    ? `opacity 260ms ${SILKY_EASE}, transform 360ms ${SILKY_EASE}`
                    : `opacity 460ms ${SILKY_EASE} 180ms, transform 480ms ${SILKY_EASE} 140ms`,
                }}
                className={`pointer-events-none absolute inset-0 z-10 flex items-end justify-start pl-4 xl:pl-5 pb-6 ${
                  isActive
                    ? 'opacity-0 -translate-x-2'
                    : 'opacity-100 translate-x-0'
                }`}
                aria-hidden={isActive}
              >
                <span
                  style={{
                    writingMode: 'vertical-rl',
                    transform: 'rotate(180deg)',
                  }}
                  className="text-[13px] xl:text-[14px] font-bold tracking-wide text-white/95 leading-none whitespace-nowrap drop-shadow-sm"
                >
                  {zone.title}
                </span>
              </div>

              {/* Expanded State: Fixed-Width Container gliding smoothly while opening & closing */}
              <div
                style={{
                  transition: isActive
                    ? `opacity 520ms ${SILKY_EASE} 60ms, transform 560ms ${SILKY_EASE} 40ms`
                    : `opacity 280ms ${SILKY_EASE}, transform 320ms ${SILKY_EASE}`,
                }}
                className={`absolute left-0 bottom-0 z-10 p-6 xl:p-7 ${
                  isActive
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-2.5 pointer-events-none'
                }`}
                aria-hidden={!isActive}
              >
                <div className="w-[360px] xl:w-[440px] space-y-2.5">
                  <h3 className="text-xl xl:text-2xl font-extrabold text-white tracking-tight leading-snug">
                    {zone.title}
                  </h3>

                  <p className="text-xs xl:text-sm text-white/85 leading-relaxed">
                    {zone.desc}
                  </p>

                  {zone.id === 'awards' && (
                    <div className="pt-2">
                      <Link
                        to="/nomination"
                        onClick={(e) => e.stopPropagation()}
                        tabIndex={isActive ? 0 : -1}
                        className="inline-flex items-center gap-2 text-xs xl:text-sm font-bold text-accent hover:text-white transition-colors focus-ring rounded-md"
                      >
                        <span>{t('about_page.zones.nomination_link')}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile & Tablet (< lg): Smooth Expanding Vertical Photo Strips */}
      <div className="lg:hidden space-y-2.5">
        {zones.map((zone, idx) => {
          const isActive = activeIndex === idx;
          const visual =
            ZONE_VISUALS[zone.id] ||
            ZONE_VISUALS[FALLBACK_KEYS[idx % FALLBACK_KEYS.length]];

          return (
            <div
              key={zone.id || idx}
              role="button"
              tabIndex={0}
              aria-expanded={isActive}
              onClick={() => activateImmediately(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  activateImmediately(idx);
                }
              }}
              style={{
                transition: `height 640ms ${SILKY_EASE}`,
              }}
              className={`relative rounded-2xl overflow-hidden bg-[#14120D] cursor-pointer shadow-sm focus-ring ${
                isActive ? 'h-[320px] sm:h-[360px]' : 'h-[82px] sm:h-[92px]'
              }`}
            >
              <img
                src={visual.image}
                alt={zone.title}
                loading="lazy"
                style={{
                  transition: `transform 680ms ${SILKY_EASE}, filter 580ms ${SILKY_EASE}`,
                }}
                className={`absolute inset-0 w-full h-full object-cover ${visual.objectPosition} ${
                  isActive ? 'scale-[1.03] brightness-100' : 'scale-100 brightness-[0.86]'
                }`}
              />

              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F0C07]/95 via-[#0F0C07]/45 to-black/15"
                aria-hidden="true"
              />
              <div
                style={{ transition: `opacity 540ms ${SILKY_EASE}` }}
                className={`pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0F0C07]/75 via-[#0F0C07]/40 to-transparent ${
                  isActive ? 'opacity-0' : 'opacity-100'
                }`}
                aria-hidden="true"
              />

              {/* Collapsed Mobile Title */}
              <div
                style={{
                  transition: isActive
                    ? `opacity 240ms ${SILKY_EASE}`
                    : `opacity 400ms ${SILKY_EASE} 160ms`,
                }}
                className={`pointer-events-none absolute inset-0 z-10 flex items-center px-4 sm:px-5 ${
                  isActive ? 'opacity-0' : 'opacity-100'
                }`}
                aria-hidden={isActive}
              >
                <h3 className="text-sm sm:text-base font-extrabold text-white tracking-tight leading-snug">
                  {zone.title}
                </h3>
              </div>

              {/* Expanded Mobile Content */}
              <div
                style={{
                  transition: isActive
                    ? `opacity 460ms ${SILKY_EASE} 80ms, transform 500ms ${SILKY_EASE} 60ms`
                    : `opacity 240ms ${SILKY_EASE}, transform 280ms ${SILKY_EASE}`,
                }}
                className={`absolute inset-x-0 bottom-0 z-10 p-4 sm:p-5 space-y-2 ${
                  isActive
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-2 pointer-events-none'
                }`}
                aria-hidden={!isActive}
              >
                <h3 className="text-lg sm:text-xl font-extrabold text-white tracking-tight leading-snug">
                  {zone.title}
                </h3>

                <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                  {zone.desc}
                </p>

                {zone.id === 'awards' && (
                  <div className="pt-1">
                    <Link
                      to="/nomination"
                      onClick={(e) => e.stopPropagation()}
                      tabIndex={isActive ? 0 : -1}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-accent hover:text-white transition-colors focus-ring rounded-md"
                    >
                      <span>{t('about_page.zones.nomination_link')}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};
