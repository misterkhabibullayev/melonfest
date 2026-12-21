import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Globe2,
  Music,
  Palette,
  Sparkles,
  Sprout,
  Trophy,
} from 'lucide-react';
import { motion } from 'framer-motion';

const ZONE_VISUALS = {
  tasting: {
    image: '/media/zones/tasting.webp',
    icon: Sprout,
    objectPosition: 'object-center',
  },
  awards: {
    image: '/media/zones/awards.webp',
    icon: Trophy,
    objectPosition: 'object-center',
  },
  concerts: {
    image: '/media/zones/concerts.webp',
    icon: Music,
    objectPosition: 'object-[50%_38%]',
  },
  crafts: {
    image: '/media/zones/crafts.webp',
    icon: Palette,
    objectPosition: 'object-[50%_62%]',
  },
  tourism: {
    image: '/media/zones/tourism.webp',
    icon: Globe2,
    objectPosition: 'object-[50%_42%]',
  },
  family: {
    image: '/media/zones/family.webp',
    icon: Sparkles,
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
      {/* Desktop (lg+): 6-Slat Cinematic Expanding Photo Gallery */}
      <div className="hidden lg:flex h-[470px] xl:h-[515px] gap-2.5 xl:gap-3">
        {zones.map((zone, idx) => {
          const isActive = activeIndex === idx;
          const visual =
            ZONE_VISUALS[zone.id] ||
            ZONE_VISUALS[FALLBACK_KEYS[idx % FALLBACK_KEYS.length]];
          const Icon = visual.icon;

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
                flexGrow: isActive ? 3.5 : 0.9,
              }}
              className="group relative basis-0 min-w-0 rounded-[26px] overflow-hidden bg-[#14120D] cursor-pointer transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-md shadow-black/10 dark:shadow-black/45 focus-ring select-none"
            >
              {/* Full-Bleed Khiva Festival Photograph */}
              <img
                src={visual.image}
                alt={zone.title}
                loading="lazy"
                className={`absolute inset-0 w-full h-full object-cover ${visual.objectPosition} transition-transform duration-700 ease-out ${
                  isActive ? 'scale-[1.03]' : 'scale-100 group-hover:scale-[1.04]'
                }`}
              />

              {/* Multi-Stop Editorial Dark Scrim for High-Contrast Readability */}
              <div
                className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                  isActive
                    ? 'bg-gradient-to-t from-[#0F0C07]/95 via-[#0F0C07]/40 to-black/10 opacity-100'
                    : 'bg-gradient-to-t from-[#0F0C07]/90 via-[#0F0C07]/25 to-black/15 opacity-95'
                }`}
                aria-hidden="true"
              />

              {/* Subtle Golden Edge Highlight on Active Slat */}
              <div
                className={`pointer-events-none absolute inset-0 rounded-[26px] ring-1 ring-inset transition-colors duration-500 ${
                  isActive ? 'ring-accent/45' : 'ring-white/10'
                }`}
                aria-hidden="true"
              />

              {/* Content Layer */}
              <div className="relative z-10 h-full flex flex-col justify-end p-4 xl:p-6">
                <div className="space-y-2.5">
                  <Icon
                    className={`text-accent stroke-[2] transition-all duration-300 ${
                      isActive ? 'w-6 h-6' : 'w-5 h-5 opacity-90'
                    }`}
                    aria-hidden="true"
                  />

                  <h3
                    className={`font-extrabold text-white tracking-tight transition-all duration-500 ${
                      isActive
                        ? 'text-xl xl:text-2xl leading-snug'
                        : 'text-[13px] xl:text-sm leading-tight line-clamp-2'
                    }`}
                  >
                    {zone.title}
                  </h3>

                  {/* Description & Optional CTA reveal smoothly ONLY on the expanded panel */}
                  <div
                    className={`overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive
                        ? 'max-h-40 opacity-100 translate-y-0'
                        : 'max-h-0 opacity-0 translate-y-2 pointer-events-none'
                    }`}
                  >
                    <p className="text-xs xl:text-sm text-white/85 leading-relaxed max-w-md pt-0.5">
                      {zone.desc}
                    </p>

                    {zone.id === 'awards' && (
                      <div className="pt-3.5">
                        <Link
                          to="/nomination"
                          onClick={(e) => e.stopPropagation()}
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
            </div>
          );
        })}
      </div>

      {/* Mobile & Tablet (< lg): Vertical Interactive Expanding Photo Strips */}
      <div className="lg:hidden space-y-2.5">
        {zones.map((zone, idx) => {
          const isActive = activeIndex === idx;
          const visual =
            ZONE_VISUALS[zone.id] ||
            ZONE_VISUALS[FALLBACK_KEYS[idx % FALLBACK_KEYS.length]];
          const Icon = visual.icon;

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
              className={`relative rounded-2xl overflow-hidden bg-[#14120D] cursor-pointer transition-[height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-sm focus-ring ${
                isActive ? 'h-[320px] sm:h-[360px]' : 'h-[86px] sm:h-[96px]'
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
                <div className="flex items-center gap-3">
                  <Icon
                    className="w-5 h-5 text-accent stroke-[2] shrink-0"
                    aria-hidden="true"
                  />
                  <h3
                    className={`font-extrabold text-white tracking-tight leading-snug ${
                      isActive ? 'text-lg sm:text-xl' : 'text-sm sm:text-base'
                    }`}
                  >
                    {zone.title}
                  </h3>
                </div>

                {isActive && (
                  <div className="pt-2 space-y-3">
                    <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                      {zone.desc}
                    </p>

                    {zone.id === 'awards' && (
                      <Link
                        to="/nomination"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-accent hover:text-white transition-colors focus-ring rounded-md"
                      >
                        <span>{t('about_page.zones.nomination_link')}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    )}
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
