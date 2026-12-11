import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  MapPin,
  Landmark,
  Globe2,
  Music,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { GirihPattern, TitleOrnament } from './DecorativePattern';

const highlightIcons = [Landmark, Globe2, Music];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

export const AboutSection = () => {
  const { t } = useTranslation();

  const rawHighlights = t('about.highlights', { returnObjects: true });
  const highlights =
    Array.isArray(rawHighlights) && rawHighlights.length > 0
      ? rawHighlights
      : [
          '3,000+ years of Khorezm melon heritage',
          'Local & international guests and delegations',
          'Live folklore, concerts & melon tastings',
        ];

  return (
    <section
      id="about"
      className="relative py-16 sm:py-24 bg-surface/40 text-content overflow-hidden"
    >
      {/* Tasteful corner & subtle center Khiva historical ornament accents */}
      <GirihPattern
        id="about-girih-tr"
        className="absolute -top-20 -right-20 w-[380px] h-[380px] opacity-[0.14] dark:opacity-[0.38]"
      />
      <GirihPattern
        id="about-girih-center"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] sm:w-[600px] sm:h-[600px] opacity-[0.07] dark:opacity-[0.20]"
      />
      <GirihPattern
        id="about-girih-bl"
        className="absolute -bottom-24 -left-24 w-[360px] h-[360px] opacity-[0.14] dark:opacity-[0.38]"
      />

      {/* Subtle decorative background glow */}
      <div
        className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 bg-primary/10 rounded-full blur-[140px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-0 right-0 w-80 h-80 bg-accent/10 rounded-full blur-[120px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Section Header: Title & Subtitle */}
        <motion.div
          className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-3"
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
        >
          <div className="inline-flex items-center justify-center gap-3 sm:gap-5">
            <TitleOrnament
              side="left"
              className="w-16 sm:w-28 lg:w-36 h-8 sm:h-10 lg:h-12 text-primary/75 dark:text-accent/80"
            />
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-content leading-tight">
              {t('navlinks.about', 'About Us')}
            </h2>
            <TitleOrnament
              side="right"
              className="w-16 sm:w-28 lg:w-36 h-8 sm:h-10 lg:h-12 text-primary/75 dark:text-accent/80"
            />
          </div>

          <p className="text-sm sm:text-base lg:text-lg text-muted leading-relaxed font-normal max-w-2xl mx-auto">
            {t(
              'about.subtitle',
              'A celebration of centuries-old melon-growing artistry, national culture, and warm hospitality in ancient Khiva.'
            )}
          </p>
        </motion.div>

        {/* Clean Airy Editorial Split: Framed Visual Left + Open Story Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left: Offset-Framed Panoramic Visual with Floating Badges */}
          <motion.div
            variants={fadeUp}
            custom={0.06}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="lg:col-span-6 relative px-2 sm:px-3"
          >
            {/* Subtle Khiva golden architectural offset outline */}
            <div
              className="pointer-events-none absolute -bottom-3 left-0 right-5 top-5 sm:-bottom-4 sm:-left-1 sm:right-7 sm:top-6 rounded-[28px] border border-accent/40 dark:border-accent/30 bg-accent/[0.04]"
              aria-hidden="true"
            />

            {/* Main Panoramic Photo */}
            <div className="relative aspect-[16/11] rounded-3xl overflow-hidden border border-border/80 bg-card shadow-xl shadow-black/10 dark:shadow-black/40 group">
              <img
                src="/media/about1.jpg"
                alt={t('about.photo_main_caption', 'Open-air gala stage at sunset')}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                loading="eager"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent pointer-events-none"
                aria-hidden="true"
              />

              {/* Bottom-left Location Pill */}
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5">
                <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-black/45 backdrop-blur-md border border-white/15 text-white">
                  <span className="w-7 h-7 rounded-xl bg-accent/25 border border-accent/40 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-accent" aria-hidden="true" />
                  </span>
                  <div className="leading-tight pr-1">
                    <div className="text-xs sm:text-sm font-bold tracking-wide">
                      {t('about.photo_main_badge', 'Ichan Qala • Khiva')}
                    </div>
                    <div className="text-[11px] text-white/80">
                      {t('about.photo_main_caption', 'Open-air gala stage at sunset')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Open, Borderless Editorial Narrative + Highlights + CTA */}
          <motion.div
            variants={fadeUp}
            custom={0.14}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="lg:col-span-6 space-y-6"
          >
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-3">
              <span className="w-8 h-[2px] rounded-full bg-accent" aria-hidden="true" />
              <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-primary dark:text-accent">
                {t('about.eyebrow', 'Khiva • International Cultural Festival')}
              </span>
            </div>

            {/* Lead Paragraph */}
            <p className="text-base sm:text-lg leading-relaxed text-content/90 font-normal">
              {t(
                'about.info1',
                'The annual Melon Festival held in the courtyard of Ichan Kala in ancient Khiva is not just an exhibition of sweet melons, but also a vivid expression of national traditions, hospitality and agricultural culture refined over centuries.'
              )}
            </p>

            {/* Delicate Divider */}
            <div
              className="h-px w-full bg-gradient-to-r from-border via-border/60 to-transparent"
              aria-hidden="true"
            />

            {/* 3 Clean Highlights */}
            <ul className="space-y-3.5">
              {highlights.slice(0, 3).map((item, idx) => {
                const Icon = highlightIcons[idx] || Landmark;
                const isAccent = idx % 2 === 0;
                return (
                  <li key={idx} className="flex items-center gap-3.5">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                        isAccent
                          ? 'bg-accent/15 border-accent/30 text-[#B87D14] dark:text-accent'
                          : 'bg-primary/15 border-primary/30 text-primary'
                      }`}
                    >
                      <Icon className="w-[18px] h-[18px] stroke-[2]" aria-hidden="true" />
                    </span>
                    <span className="text-sm sm:text-[15px] font-semibold text-content">
                      {item}
                    </span>
                  </li>
                );
              })}
            </ul>

            {/* CTA Action aligned with the highlights visual rhythm */}
            <div className="pt-1">
              <Link
                to="/about"
                className="group inline-flex items-center gap-3.5 pr-4 py-1 rounded-xl focus-ring transition-colors"
                title={t(
                  'about.read_more_title',
                  'Explore full details about the festival'
                )}
              >
                <span className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border bg-accent/15 border-accent/35 text-[#B87D14] dark:text-accent group-hover:bg-accent group-hover:border-accent group-hover:text-accent-foreground transition-all duration-200">
                  <ArrowRight
                    className="w-[18px] h-[18px] stroke-[2.2] transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
                <span className="text-sm sm:text-[15px] font-bold text-[#B87D14] dark:text-accent group-hover:underline underline-offset-4 decoration-accent/70 transition-colors">
                  {t('about.read_more', 'Learn More')}
                </span>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
