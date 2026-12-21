import React, { useState } from 'react';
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

export const ZonesVisualShowcase = ({ zones = [] }) => {
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);

  if (!zones.length) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Desktop (lg+): 6-Slat Smooth Expanding Gallery — No Icons, Left Vertical Titles, Zero Text Reflow */}
      <div className="hidden lg:flex h-[490px] xl:h-[530px] gap-2.5 xl:gap-3">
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
              onMouseEnter={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
              onClick={() => setActiveIndex(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveIndex(idx);
                }
              }}
              style={{
                flexGrow: isActive ? 3.25 : 0.92,
              }}
              className="group relative basis-0 min-w-0 rounded-[26px] overflow-hidden bg-[#14120D] cursor-pointer transition-[flex-grow] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] shadow-md shadow-black/10 dark:shadow-black/45 focus-ring select-none will-change-[flex-grow]"
            >
              {/* Full-Bleed Khiva Festival Photograph */}
              <img
                src={visual.image}
                alt={zone.title}
                loading="lazy"
                className={`absolute inset-0 w-full h-full object-cover ${visual.objectPosition} transition-transform duration-[950ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isActive ? 'scale-[1.03]' : 'scale-100 group-hover:scale-[1.04]'
                }`}
              />

              {/* Multi-Stop Editorial Dark Scrim */}
              <div
                className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
                  isActive
                    ? 'bg-gradient-to-t from-[#0F0C07]/95 via-[#0F0C07]/40 to-black/10 opacity-100'
                    : 'bg-gradient-to-t from-[#0F0C07]/90 via-[#0F0C07]/35 to-black/15 opacity-95'
                }`}
                aria-hidden="true"
              />

              {/* Subtle Golden Edge Highlight on Active Slat */}
              <div
                className={`pointer-events-none absolute inset-0 rounded-[26px] ring-1 ring-inset transition-colors duration-700 ${
                  isActive ? 'ring-accent/45' : 'ring-white/10'
                }`}
                aria-hidden="true"
              />

              {/* Collapsed State: Vertical Title aligned on the LEFT side of the image (No Icon, No Truncation) */}
              <div
                className={`pointer-events-none absolute inset-0 z-10 flex items-end justify-start pl-4 xl:pl-5 pb-6 transition-opacity ease-out ${
                  isActive
                    ? 'opacity-0 duration-150 delay-0'
                    : 'opacity-100 duration-300 delay-200'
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

              {/* Expanded State: Fixed-Width Container visible immediately while opening, smoothly unveiled by overflow-hidden */}
              <div
                className={`absolute left-0 bottom-0 z-10 p-6 xl:p-7 transition-opacity ease-out ${
                  isActive
                    ? 'opacity-100 duration-300 delay-0'
                    : 'opacity-0 duration-200 delay-0 pointer-events-none'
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

      {/* Mobile & Tablet (< lg): Vertical Interactive Expanding Photo Strips (No Icons) */}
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
              onClick={() => setActiveIndex(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveIndex(idx);
                }
              }}
              className={`relative rounded-2xl overflow-hidden bg-[#14120D] cursor-pointer transition-[height] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-sm focus-ring ${
                isActive ? 'h-[320px] sm:h-[360px]' : 'h-[82px] sm:h-[92px]'
              }`}
            >
              <img
                src={visual.image}
                alt={zone.title}
                loading="lazy"
                className={`absolute inset-0 w-full h-full object-cover ${visual.objectPosition} transition-transform duration-700 ease-out ${
                  isActive ? 'scale-[1.03]' : 'scale-100'
                }`}
              />

              <div
                className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                  isActive
                    ? 'bg-gradient-to-t from-[#0F0C07]/95 via-[#0F0C07]/45 to-black/15'
                    : 'bg-gradient-to-r from-[#0F0C07]/85 via-[#0F0C07]/55 to-[#0F0C07]/25'
                }`}
                aria-hidden="true"
              />

              <div className="relative z-10 h-full flex flex-col justify-end p-4 sm:p-5">
                <h3
                  className={`font-extrabold text-white tracking-tight leading-snug ${
                    isActive ? 'text-lg sm:text-xl' : 'text-sm sm:text-base'
                  }`}
                >
                  {zone.title}
                </h3>

                <div
                  className={`transition-opacity ease-out ${
                    isActive
                      ? 'opacity-100 duration-300 delay-0 pt-2 space-y-3'
                      : 'opacity-0 duration-150 delay-0 h-0 overflow-hidden'
                  }`}
                  aria-hidden={!isActive}
                >
                  <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                    {zone.desc}
                  </p>

                  {zone.id === 'awards' && (
                    <Link
                      to="/nomination"
                      onClick={(e) => e.stopPropagation()}
                      tabIndex={isActive ? 0 : -1}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-accent hover:text-white transition-colors focus-ring rounded-md"
                    >
                      <span>{t('about_page.zones.nomination_link')}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};
