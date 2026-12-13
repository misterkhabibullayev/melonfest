import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Users, Sprout, Eye, ShoppingCart } from 'lucide-react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { siteConfig } from '../config/siteConfig';

const statIcons = {
  1: Users,
  2: Sprout,
  3: Eye,
  4: ShoppingCart,
};

const CountUpNumber = ({ value, startAnimation = true }) => {
  const target = parseInt(String(value).replace(/\D/g, ''), 10) || 0;
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.35 });
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(
    shouldReduceMotion ? target : 0
  );

  useEffect(() => {
    if (!startAnimation || !isInView) return;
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
  }, [isInView, startAnimation, target, shouldReduceMotion]);

  return <span ref={ref}>{displayValue}</span>;
};

export const HeroStats = ({ startAnimation = true }) => {
  const { t } = useTranslation();
  const cardRef = useRef(null);
  const isCardInView = useInView(cardRef, { once: true, amount: 0.3 });

  return (
    <div className="relative z-20 py-4 sm:py-6">
      {/* Split Background seamlessly bridging Hero (bg-body) and About (bg-surface/40) */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-body"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-surface/40"
        aria-hidden="true"
      />

      {/* Glowing Horizontal Seam Line running behind the bridge bar */}
      <div
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2"
        aria-hidden="true"
      >
        <div className="h-px w-full bg-gradient-to-r from-transparent via-primary/35 dark:via-accent/45 to-transparent" />
        <div className="absolute inset-x-0 -top-px mx-auto h-[2px] w-48 sm:w-96 bg-gradient-to-r from-transparent via-accent to-transparent opacity-85" />
        <div className="absolute inset-x-0 -top-2 mx-auto h-4 w-56 sm:w-[28rem] bg-gradient-to-r from-transparent via-accent/20 to-transparent blur-md" />
      </div>

      {/* Floating 4-Column Statistics Bridge Card */}
      <div className="container max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
        <motion.div
          ref={cardRef}
          initial={{ opacity: 0, y: 20 }}
          animate={
            startAnimation && isCardInView
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 20 }
          }
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-3xl bg-card/95 backdrop-blur-xl border border-border/90 shadow-xl shadow-black/[0.06] dark:shadow-black/40 p-4 sm:p-5 lg:py-6 lg:px-3"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-0 lg:divide-x divide-border/70">
            {siteConfig.stats.map((stat, idx) => {
              const Icon = statIcons[stat.id] || Users;
              const useAccent = idx % 2 === 0;
              return (
                <div
                  key={stat.id}
                  className="flex items-center gap-3 sm:gap-3.5 rounded-2xl lg:rounded-none bg-body/60 lg:bg-transparent border border-border/60 lg:border-0 p-3 sm:p-3.5 lg:py-1 lg:px-6 transition-colors"
                >
                  <div
                    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center shrink-0 border ${
                      useAccent
                        ? 'bg-accent/15 border-accent/30 text-[#B87D14] dark:text-accent'
                        : 'bg-primary/15 border-primary/30 text-primary'
                    }`}
                  >
                    <Icon
                      className="w-5 h-5 stroke-[2]"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="inline-flex items-start font-extrabold tracking-tight leading-none">
                      <span className="text-xl sm:text-2xl lg:text-[28px] text-content tabular-nums">
                        <CountUpNumber
                          value={stat.value}
                          startAnimation={startAnimation}
                        />
                      </span>
                      <span className="text-sm sm:text-base font-extrabold text-accent ml-0.5 -mt-0.5">
                        +
                      </span>
                    </div>
                    <div className="text-[11px] sm:text-xs font-medium text-muted mt-1 leading-snug truncate">
                      {t(stat.titleKey)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
