import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Award, MapPin, Users, Sprout, Eye, ShoppingCart } from 'lucide-react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { siteConfig } from '../config/siteConfig';

const statIcons = {
  1: Users,
  2: Sprout,
  3: Eye,
  4: ShoppingCart,
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

const CountUpNumber = ({ value }) => {
  const target = parseInt(String(value).replace(/\D/g, ''), 10) || 0;
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.35 });
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(shouldReduceMotion ? target : 0);

  useEffect(() => {
    if (!isInView) return;
    if (shouldReduceMotion) {
      setDisplayValue(target);
      return;
    }

    let frameId;
    const duration = 1100;
    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplayValue(Math.round(eased * target));
      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [isInView, target, shouldReduceMotion]);

  return <span ref={ref}>{displayValue}</span>;
};

export const AboutPage = () => {
  const { t } = useTranslation();

  return (
    <div className="container max-w-6xl mx-auto px-4 py-12 space-y-12">
      <div className="text-center space-y-4">
        <h1 className="text-3xl sm:text-5xl font-extrabold text-content">
          {t('navlinks.about')}
        </h1>
        <p className="text-primary font-semibold text-sm uppercase tracking-widest">
          {t('main.title')}
        </p>
      </div>

      <div className="card p-8 sm:p-10 space-y-6 leading-relaxed text-content/85 text-base sm:text-lg border border-border">
        <p>{t('about.info1')}</p>
        <p>{t('about.info2')}</p>
        <p>{t('about.info3')}</p>
      </div>

      {/* Festival Statistics & Visual Gallery (saved from homepage About section) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
        {/* Melons Photo */}
        <motion.div
          variants={fadeUp}
          custom={0.05}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="lg:col-span-4 relative min-h-[240px] rounded-3xl overflow-hidden border border-border/80 bg-card shadow-md group"
        >
          <img
            src="/media/about3.jpg"
            alt={t('about.photo_melons_caption', 'Rare sweet melon varieties')}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent pointer-events-none"
            aria-hidden="true"
          />
          <div className="absolute bottom-4 left-4 right-4">
            <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-xs font-semibold text-white">
              {t('about.photo_melons_caption', 'Rare sweet melon varieties')}
            </span>
          </div>
        </motion.div>

        {/* Animated 2x2 Statistics Card */}
        <motion.div
          variants={fadeUp}
          custom={0.12}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="md:col-span-2 lg:col-span-4 rounded-3xl bg-card/90 backdrop-blur-md border border-border/80 p-4 sm:p-5 flex flex-col justify-center shadow-sm"
        >
          <div className="grid grid-cols-2 gap-3 sm:gap-3.5 h-full">
            {siteConfig.stats.map((stat, idx) => {
              const Icon = statIcons[stat.id] || Users;
              const useAccent = idx % 2 === 0;
              return (
                <div
                  key={stat.id}
                  className="rounded-2xl bg-body/70 dark:bg-body/55 border border-border/70 hover:border-accent/50 p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 transition-colors"
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                      useAccent
                        ? 'bg-accent/15 border-accent/25 text-[#B87D14] dark:text-accent'
                        : 'bg-primary/15 border-primary/25 text-primary'
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px] stroke-[2]" aria-hidden="true" />
                  </div>

                  <div>
                    <div className="inline-flex items-start font-extrabold tracking-tight leading-none">
                      <span className="text-2xl sm:text-[26px] text-content">
                        <CountUpNumber value={stat.value} />
                      </span>
                      <span className="text-sm font-extrabold text-accent ml-0.5 -mt-0.5">
                        +
                      </span>
                    </div>
                    <div className="text-[11px] sm:text-xs font-medium text-muted mt-1 leading-snug">
                      {t(stat.titleKey)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Pavilions Photo */}
        <motion.div
          variants={fadeUp}
          custom={0.18}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="lg:col-span-4 relative min-h-[240px] rounded-3xl overflow-hidden border border-border/80 bg-card shadow-md group"
        >
          <img
            src="/media/about2.jpg"
            alt={t('about.photo_pavilions_caption', 'Festival pavilions & craft fair')}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent pointer-events-none"
            aria-hidden="true"
          />
          <div className="absolute bottom-4 left-4 right-4">
            <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-xs font-semibold text-white">
              {t('about.photo_pavilions_caption', 'Festival pavilions & craft fair')}
            </span>
          </div>
        </motion.div>
      </div>

      {/* Highlights & Grand Prize */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-6 bg-gradient-to-br from-primary/10 via-card to-card border border-primary/30">
          <div className="flex items-center gap-3 mb-4">
            <Award className="w-8 h-8 text-primary shrink-0" aria-hidden="true" />
            <h3 className="text-xl font-bold text-content">
              {t('contents.additional_info.items.prize', 'Asosiy mukofot:')}
            </h3>
          </div>
          <p className="text-2xl font-extrabold text-primary mb-2">
            {t('contents.additional_info.values.prize', 'Chevrolet Tracker')}
          </p>
          <p className="text-xs text-muted">
            Festivalda "Eng shirin qovun yetishtirgan dehqon" va boshqa bosh nominatsiyalar g'oliblariga topshiriladi.
          </p>
        </div>

        <div className="card p-6 border border-border">
          <div className="flex items-center gap-3 mb-4">
            <MapPin className="w-8 h-8 text-secondary shrink-0" aria-hidden="true" />
            <h3 className="text-xl font-bold text-content">
              {t('contents.additional_info.items.location', 'Manzil:')}
            </h3>
          </div>
          <p className="text-lg font-bold mb-1 text-content">
            {t('contents.additional_info.values.location', 'Xiva shahar, Arda Xiva')}
          </p>
          <p className="text-xs text-muted">
            {t('contents.additional_info.values.date', '15-20 Avgust, 2026')} • {t('contents.additional_info.values.time', '10:00 - 22:00')}
          </p>
        </div>
      </div>
    </div>
  );
};
