import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Heart,
  Image as ImageIcon,
  Instagram,
  Wifi,
  BatteryFull,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { siteConfig } from '../config/siteConfig';
import { KhivaTilePattern } from './DecorativePattern';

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
      className="relative py-16 sm:py-24 bg-surface/40 text-content overflow-hidden"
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
          className="relative rounded-[32px] bg-gradient-to-br from-[#FFFDF6] via-[#FDF3D7] to-[#F7E3B5] dark:from-[#1E1C14] dark:via-[#252014] dark:to-[#17150F] border border-[#E7D4A3]/80 dark:border-accent/25 shadow-xl shadow-black/[0.06] dark:shadow-black/50 px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14 overflow-hidden"
        >
          {/* Subtle Khiva Tile Watermark across Card */}
          <KhivaTilePattern
            id="social-banner-tile"
            fullBleed
            className="absolute inset-0 w-full h-full text-[#B87D14] dark:text-accent opacity-[0.08] dark:opacity-[0.08]"
          />

          {/* Warm Instagram-Sunset Ambient Blooms behind Laptop */}
          <div
            className="pointer-events-none absolute -top-24 right-8 w-[420px] h-[420px] rounded-full blur-[130px] opacity-55 dark:opacity-35"
            style={{
              background:
                'radial-gradient(circle, rgba(242, 193, 78, 0.45) 0%, rgba(225, 112, 85, 0.25) 55%, transparent 100%)',
            }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-28 -left-20 w-80 h-80 rounded-full bg-accent/25 dark:bg-accent/10 blur-[120px]"
            aria-hidden="true"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Editorial Copy & Instagram CTA */}
            <motion.div
              variants={fadeUp}
              custom={0.08}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              className="lg:col-span-5 text-center lg:text-left space-y-5"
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
                  @qovunsayli
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl xl:text-[36px] font-extrabold text-content tracking-tight leading-[1.18]">
                {t(
                  'social.banner_text',
                  'Follow the festival live from ancient Khiva'
                )}
              </h2>

              <p className="text-sm sm:text-base text-muted leading-relaxed">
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
                    508+ {t('social.subscribers', 'followers')}
                  </span>
                </span>
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/75 dark:bg-white/[0.07] backdrop-blur-sm border border-[#E5CE95]/80 dark:border-white/15">
                  <ImageIcon className="w-4 h-4 text-[#B87D14] dark:text-accent shrink-0" aria-hidden="true" />
                  <span>
                    17+ {t('social.posts', 'posts')}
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

            {/* Right: Real MacBook Pro 16" Frame with Uploaded @qovunsayli Instagram Screenshot */}
            <motion.div
              variants={fadeUp}
              custom={0.14}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="lg:col-span-7 flex flex-col items-center"
            >
              <a
                href={siteConfig.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="@qovunsayli Instagram"
                className="group relative block w-full max-w-[610px] focus-ring rounded-2xl transition-transform duration-500 ease-out hover:-translate-y-1"
              >
                {/* Exact Aspect Container matching macbook-frame.svg (1118.57 x 682.88) */}
                <div className="relative w-full aspect-[1118.57/682.88] drop-shadow-[0_24px_38px_rgba(68,46,12,0.22)] dark:drop-shadow-[0_24px_42px_rgba(0,0,0,0.65)]">
                  {/* Screen Aperture Layer */}
                  <div
                    className="absolute overflow-hidden bg-white flex flex-col rounded-t-[4px]"
                    style={{
                      left: '9.18%',
                      top: '2.45%',
                      width: '81.65%',
                      height: '86.3%',
                    }}
                  >
                    {/* Slim macOS Menu Bar sitting seamlessly behind the notch */}
                    <div
                      className="h-[5.8%] w-full bg-[#F8F9FA] border-b border-black/10 px-2.5 flex items-center justify-between text-[7px] sm:text-[8.5px] font-semibold text-[#1F2937] shrink-0 select-none"
                      aria-hidden="true"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-black">Safari</span>
                        <span className="text-[#6B7280] hidden sm:inline">
                          instagram.com/qovunsayli
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[#374151]">
                        <Wifi className="w-2.5 h-2.5" />
                        <BatteryFull className="w-3 h-3" />
                      </div>
                    </div>

                    {/* Real Uploaded @qovunsayli Instagram Desktop Screenshot */}
                    <div className="relative flex-1 w-full overflow-hidden bg-white">
                      <img
                        src="/media/instagram-screen.jpg"
                        alt="Qovun Sayli Instagram page"
                        loading="lazy"
                        className="w-full h-full object-cover object-[50%_top] transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                      />
                    </div>
                  </div>

                  {/* Transparent MacBook Pro 16" Hardware Frame Overlay */}
                  <img
                    src="/media/macbook-frame.svg"
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none select-none relative z-10 w-full h-full block"
                  />
                </div>
              </a>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
