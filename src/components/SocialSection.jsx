import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Heart,
  Image as ImageIcon,
  Instagram,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { siteConfig } from '../config/siteConfig';
import { KhivaTilePattern } from './DecorativePattern';
import { PhoneMockup } from './PhoneMockup';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

export const SocialSection = () => {
  const { t } = useTranslation();

  return (
    <section
      id="social"
      className="relative py-20 sm:py-24 lg:py-32 bg-surface/40 text-content overflow-x-clip"
    >
      {/* Subtle top divider */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0"
        aria-hidden="true"
      >
        <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Warm Khiva Sunset-Sand (Light) / Deep Amber-Obsidian (Dark) Showcase Card */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="relative rounded-[32px] bg-gradient-to-br from-[#FFFDF6] via-[#FDF3D7] to-[#F7E3B5] dark:from-[#1E1C14] dark:via-[#252014] dark:to-[#17150F] shadow-xl shadow-black/[0.06] dark:shadow-black/50 px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14"
        >
          {/* Clipped Decorative Background Layer so the Phone Mockup can protrude cleanly above & below */}
          <div
            className="pointer-events-none absolute inset-0 rounded-[32px] overflow-hidden"
            aria-hidden="true"
          >
            {/* Subtle Khiva Tile Watermark across Card */}
            <KhivaTilePattern
              id="social-banner-tile"
              fullBleed
              className="absolute inset-0 w-full h-full text-[#B87D14] dark:text-accent opacity-[0.08] dark:opacity-[0.08]"
            />

            {/* Warm Instagram-Sunset Ambient Blooms behind Phone */}
            <div
              className="absolute -top-24 right-8 w-[420px] h-[420px] rounded-full blur-[130px] opacity-55 dark:opacity-35"
              style={{
                background:
                  'radial-gradient(circle, rgba(242, 193, 78, 0.45) 0%, rgba(225, 112, 85, 0.25) 55%, transparent 100%)',
              }}
            />
            <div className="absolute -bottom-28 -left-20 w-80 h-80 rounded-full bg-accent/25 dark:bg-accent/10 blur-[120px]" />
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Editorial Copy & Instagram CTA */}
            <motion.div
              variants={fadeUp}
              custom={0.08}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              className="lg:col-span-7 text-center lg:text-left space-y-5"
            >
              {/* Instagram Eyebrow Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/75 dark:bg-white/10 backdrop-blur-md border border-[#E5CE95] dark:border-white/15 shadow-xs">
                <span className="w-5 h-5 rounded-full bg-gradient-to-tr from-[#FCAF45] via-[#E1306C] to-[#833AB4] flex items-center justify-center text-white shrink-0">
                  <Instagram className="w-3 h-3 stroke-[2.4]" aria-hidden="true" />
                </span>
                <span className="text-xs font-bold tracking-wide text-content">
                  {t('social.eyebrow', 'Official Instagram')}
                </span>
                <span className="text-xs font-extrabold text-[#B87D14] dark:text-accent">
                  @travelkhorezm
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl xl:text-[36px] font-extrabold text-content tracking-tight leading-[1.18]">
                {t(
                  'social.banner_text',
                  'Follow the festival live from ancient Khiva'
                )}
              </h2>

              <p className="text-sm sm:text-base text-muted leading-relaxed max-w-xl mx-auto lg:mx-0">
                {t(
                  'social.cta_primary',
                  'Behind-the-scenes preparations, concert announcements, melon exhibitions, and daily highlights — all on one page.'
                )}
              </p>

              {/* Followers & Posts Stats Row */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 text-xs sm:text-sm font-semibold text-content">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/75 dark:bg-white/[0.07] backdrop-blur-sm border border-[#E5CE95]/80 dark:border-white/15">
                  <Heart className="w-4 h-4 text-[#E1306C] shrink-0" aria-hidden="true" />
                  <span>
                    20 000+ {t('social.subscribers', 'followers')}
                  </span>
                </span>
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/75 dark:bg-white/[0.07] backdrop-blur-sm border border-[#E5CE95]/80 dark:border-white/15">
                  <ImageIcon className="w-4 h-4 text-[#B87D14] dark:text-accent shrink-0" aria-hidden="true" />
                  <span>
                    1 700+ {t('social.posts', 'posts')}
                  </span>
                </span>
              </div>

              {/* Golden Pill CTA Button with 45deg Arrow */}
              <div className="pt-2">
                <a
                  href={siteConfig.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-accent hover:bg-accent-hover text-accent-foreground font-extrabold text-sm sm:text-base shadow-lg shadow-accent/25 transition-all duration-200 focus-ring"
                >
                  <span>{t('social.cta_secondary', 'Follow on Instagram')}</span>
                  <ArrowRight
                    className="w-4 h-4 stroke-[2.5] transition-transform duration-300 ease-out group-hover:-rotate-45"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </motion.div>

            {/* Right: Protruding Smartphone Mockup with @travelkhorezm Instagram Screenshot */}
            <motion.div
              variants={fadeUp}
              custom={0.14}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="lg:col-span-5 flex justify-center lg:-my-24 xl:-my-28"
            >
              <a
                href={siteConfig.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="@travelkhorezm Instagram"
                className="group relative block w-[250px] sm:w-[275px] lg:w-[275px] xl:w-[295px] focus-ring rounded-[46px]"
              >
                <PhoneMockup
                  screenSrc="/media/instagram-phone.webp"
                  screenAlt="Travel to Khorezm (@travelkhorezm) Instagram page"
                />
              </a>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
