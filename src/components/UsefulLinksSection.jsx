import React from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, Globe } from 'lucide-react';
import { motion } from 'framer-motion';
import { siteConfig } from '../config/siteConfig';
import { TitleOrnament } from './DecorativePattern';

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

export const UsefulLinksSection = () => {
  const { t } = useTranslation();

  return (
    <section
      id="useful-links"
      className="relative py-14 sm:py-20 bg-surface/40 text-content overflow-hidden"
    >
      {/* Subtle top hairline divider */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0"
        aria-hidden="true"
      >
        <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      {/* Subtle warm ambient bloom */}
      <div
        className="pointer-events-none absolute -bottom-24 left-1/2 -translate-x-1/2 w-[540px] h-56 bg-accent/10 dark:bg-accent/[0.06] rounded-full blur-[120px]"
        aria-hidden="true"
      />

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Section Header */}
        <motion.div
          className="text-center max-w-3xl mx-auto mb-10 sm:mb-12 space-y-3"
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
        >
          <div className="inline-flex items-center justify-center gap-3 sm:gap-4">
            <TitleOrnament
              side="left"
              className="w-14 sm:w-24 lg:w-28 h-5 sm:h-6 text-primary/80 dark:text-accent/85"
            />
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-content leading-tight">
              {t('section.useful_links', 'Useful Links')}
            </h2>
            <TitleOrnament
              side="right"
              className="w-14 sm:w-24 lg:w-28 h-5 sm:h-6 text-primary/80 dark:text-accent/85"
            />
          </div>

          <p className="text-sm sm:text-base text-muted leading-relaxed max-w-2xl mx-auto">
            {t(
              'useful_links.subtitle',
              'Official regional institutions and tourism portals supporting the Khiva Melon Festival.'
            )}
          </p>
        </motion.div>

        {/* Official Partner Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {siteConfig.usefulLinks.map((item, idx) => {
            const title = t(`useful_links.items.${item.id}.title`, item.domain);
            const tag = t(`useful_links.items.${item.id}.tag`, '');

            return (
              <motion.a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                variants={fadeUp}
                custom={0.07 * idx}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                className="group relative flex flex-col rounded-[24px] bg-card shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] hover:shadow-xl hover:shadow-black/[0.07] dark:hover:shadow-black/55 p-4 sm:p-5 transition-all duration-300 hover:-translate-y-1 focus-ring overflow-hidden"
              >
                {/* Warm Ivory Logo Stage — guarantees crisp contrast in both Light & Dark mode */}
                <div className="relative h-32 sm:h-36 w-full rounded-[16px] bg-[#FAF8F0] dark:bg-[#F3F1E7] border border-border/60 dark:border-white/15 flex items-center justify-center px-6 py-5 overflow-hidden">
                  <img
                    src={item.logo}
                    alt={title}
                    loading="lazy"
                    className={`w-auto object-contain opacity-90 group-hover:opacity-100 transition-all duration-300 ease-out group-hover:scale-[1.04] ${
                      item.imgClass || 'max-h-16 max-w-[210px]'
                    }`}
                  />
                </div>

                {/* Partner Info Footer */}
                <div className="pt-4 px-1 flex items-end justify-between gap-3 flex-1">
                  <div className="min-w-0">
                    {tag && (
                      <div className="text-[11px] font-bold uppercase tracking-wider text-primary truncate">
                        {tag}
                      </div>
                    )}
                    <h3 className="text-base sm:text-[17px] font-extrabold text-content group-hover:text-primary transition-colors leading-snug mt-0.5 truncate">
                      {title}
                    </h3>
                    <div className="inline-flex items-center gap-1.5 text-xs font-mono text-muted mt-1">
                      <Globe className="w-3.5 h-3.5 text-muted/80 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.domain}</span>
                    </div>
                  </div>

                  <span
                    className="w-9 h-9 rounded-full bg-body dark:bg-white/[0.06] border border-border group-hover:bg-accent group-hover:border-accent text-muted group-hover:text-accent-foreground flex items-center justify-center shrink-0 transition-all duration-200"
                    aria-hidden="true"
                  >
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </motion.a>
            );
          })}
        </div>
      </div>
    </section>
  );
};
