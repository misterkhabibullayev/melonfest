import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { KhivaTilePattern } from './DecorativePattern';
import { KhivaSkylineDrawing } from './KhivaSkylineDrawing';

/**
 * Full-screen HomePage preloader — "Khiva Skyline Reveal" (Variant 3):
 * - Displays the Qovun Sayli brand centerpiece cleanly above the horizon
 * - Reveals the Khiva Ichan Qala architectural skyline left-to-right synced to real load progress
 * - Features a large minimalist tabular counter (00 → 100%) in the bottom-right corner
 * - At 100%: melts smoothly (fade + subtle scale) directly into the HomePage HeroSection.
 */
export const HomePreloader = ({
  targetProgress = 0,
  isReady = false,
  onRevealStart,
  onFinished,
}) => {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const [displayProgress, setDisplayProgress] = useState(0);
  // Phases: 'loading' -> 'holdComplete' -> 'exiting' -> 'done'
  const [phase, setPhase] = useState('loading');

  const targetRef = useRef(targetProgress);
  const readyRef = useRef(isReady);
  const displayRef = useRef(0);
  const mountedAtRef = useRef(Date.now());
  const onRevealStartRef = useRef(onRevealStart);
  const onFinishedRef = useRef(onFinished);
  const finishedCalledRef = useRef(false);

  targetRef.current = Math.max(0, Math.min(100, targetProgress));
  readyRef.current = isReady;
  onRevealStartRef.current = onRevealStart;
  onFinishedRef.current = onFinished;

  const handleSkip = useCallback(() => {
    if (phase === 'exiting' || phase === 'done') return;
    setDisplayProgress(100);
    setPhase('exiting');
    onRevealStartRef.current?.();
  }, [phase]);

  // Allow Escape key to skip the preloader immediately
  useEffect(() => {
    if (phase !== 'loading' && phase !== 'holdComplete') return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleSkip]);

  // Lock page scroll while preloader is covering viewport
  useEffect(() => {
    if (phase === 'loading' || phase === 'holdComplete') {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
    return undefined;
  }, [phase]);

  // Smoothly interpolate displayed progress toward real loaded progress
  useEffect(() => {
    if (phase !== 'loading') return undefined;

    let rafId;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const elapsed = Date.now() - mountedAtRef.current;
      // Ensure at least 600ms so the skyline left-to-right sweep feels intentional & smooth
      const minElapsedMet = shouldReduceMotion || elapsed >= 600;
      const desiredTarget =
        readyRef.current && minElapsedMet
          ? 100
          : Math.min(readyRef.current ? 98 : 94, Math.max(targetRef.current, displayRef.current));

      // Gentle upward creep while waiting on slow network (caps at 92% until ready)
      const creepFloor = readyRef.current
        ? desiredTarget
        : Math.min(92, Math.max(desiredTarget, displayRef.current + dt * 10));

      const diff = creepFloor - displayRef.current;
      const speed = readyRef.current ? 8.5 : 4.5;
      const step = Math.max(diff * Math.min(1, dt * speed), diff > 0 ? dt * 18 : 0);

      let nextVal = displayRef.current + step;
      if (readyRef.current && minElapsedMet && nextVal >= 99.3) {
        nextVal = 100;
      } else {
        nextVal = Math.min(creepFloor, nextVal);
      }

      displayRef.current = nextVal;
      const rounded = Math.round(nextVal);
      setDisplayProgress(rounded);

      if (rounded >= 100 && readyRef.current && minElapsedMet) {
        setPhase('holdComplete');
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase, shouldReduceMotion]);

  // Brief hold at 100% so the completed skyline registers, then smoothly fade + scale into Hero
  useEffect(() => {
    if (phase !== 'holdComplete') return undefined;
    const timer = setTimeout(
      () => {
        setPhase('exiting');
        onRevealStartRef.current?.();
      },
      shouldReduceMotion ? 60 : 220
    );
    return () => clearTimeout(timer);
  }, [phase, shouldReduceMotion]);

  if (phase === 'done' || typeof document === 'undefined') {
    return null;
  }

  const isExiting = phase === 'exiting';
  const formattedNumber = String(displayProgress).padStart(2, '0');

  const handleExitComplete = () => {
    if (isExiting && !finishedCalledRef.current) {
      finishedCalledRef.current = true;
      setPhase('done');
      onFinishedRef.current?.();
    }
  };

  return createPortal(
    <motion.div
      role="status"
      aria-live="polite"
      aria-label={`Qovun Sayli yuklanmoqda: ${displayProgress}%`}
      initial={{ opacity: 1 }}
      animate={{ opacity: isExiting ? 0 : 1 }}
      transition={
        shouldReduceMotion
          ? { duration: 0.15 }
          : { duration: 0.58, ease: [0.22, 1, 0.36, 1] }
      }
      onAnimationComplete={handleExitComplete}
      className={`fixed inset-0 z-[9999] bg-body text-content flex items-center justify-center overflow-hidden select-none ${
        isExiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Skip Preloader Button */}
      {!isExiting && (
        <button
          type="button"
          onClick={handleSkip}
          className="fixed top-5 right-5 sm:top-7 sm:right-8 z-30 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-muted hover:text-content bg-card/85 hover:bg-card border border-border/80 backdrop-blur-md shadow-sm transition-all duration-200 cursor-pointer focus-ring"
        >
          <span>{t('ui.skip_preloader', "Ötkazib yuboriş")}</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      )}

      {/* Subtle Khiva Tile Background Texture */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <KhivaTilePattern
          id="preloader-tile-bg"
          fullBleed
          className="absolute inset-0 w-full h-full text-primary dark:text-accent opacity-[0.04] dark:opacity-[0.055]"
        />
      </div>

      {/* Center Brand Lockup */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={
          isExiting
            ? { opacity: 0, y: -12 }
            : { opacity: 1, y: 0 }
        }
        transition={
          shouldReduceMotion
            ? { duration: 0.1 }
            : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
        }
        className="relative z-10 -mt-12 sm:-mt-16 flex flex-col items-center text-center px-6 space-y-4"
      >
        <img
          src="/media/logo.png"
          alt="Qovun sayli logotipi"
          className="h-16 sm:h-20 md:h-[88px] w-auto object-contain"
        />

        <div className="space-y-1.5">
          <div className="text-3xl sm:text-4xl font-black tracking-wide text-content leading-none">
            Qovun Sayli
          </div>
          <div className="flex items-center justify-center gap-2.5 pt-0.5">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-accent/70" aria-hidden="true" />
            <span className="text-[11px] sm:text-xs tracking-[0.26em] uppercase font-bold text-primary dark:text-accent">
              festivali
            </span>
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-accent/70" aria-hidden="true" />
          </div>
        </div>
      </motion.div>

      {/* Bottom Khiva Architectural Skyline — Pixel-matched to HeroSection's exact coordinates */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 min-h-[100svh] lg:h-[100svh] lg:min-h-[650px] lg:max-h-[980px] overflow-hidden z-[5]"
        aria-hidden="true"
      >
        <div className="absolute -left-14 right-0 sm:left-0 bottom-0 lg:flex lg:justify-center">
          <div className="relative w-full lg:max-w-[1440px]">
            {/* Faint Blueprint Base Layer */}
            <KhivaSkylineDrawing className="w-full text-[#5A5430]/12 dark:text-[#F2C14E]/10" />

            {/* Active Progress-Revealed Skyline Layer (exact same color as HeroSection) */}
            <div
              className="absolute inset-0"
              style={{
                clipPath: `inset(0 ${100 - displayProgress}% 0 0)`,
                WebkitClipPath: `inset(0 ${100 - displayProgress}% 0 0)`,
                transition: 'clip-path 75ms ease-out',
              }}
            >
              <KhivaSkylineDrawing className="w-full text-[#5A5430]/45 dark:text-[#F2C14E]/40" />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom-Left Subtle Location Tag */}
      <div
        className="hidden sm:flex fixed bottom-8 left-8 lg:bottom-11 lg:left-12 z-20 items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.24em] text-muted/80"
        aria-hidden="true"
      >
        <span className="w-1.5 h-1.5 rotate-45 bg-accent" />
        <span>Ichan Qal&apos;a • Khiva</span>
      </div>

      {/* Bottom-Right Large Minimalist Tabular Counter (00 -> 100%) */}
      <div className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 lg:bottom-10 lg:right-12 z-20 flex items-baseline">
        <span className="font-timer tabular-nums text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tighter text-content/90 leading-none">
          {formattedNumber}
        </span>
        <span className="font-timer text-lg sm:text-xl lg:text-2xl font-bold text-accent ml-1">
          %
        </span>
      </div>

      {/* Razor-Thin Golden Progress Line along Exact Bottom Edge */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 h-[2.5px] bg-border/40 dark:bg-white/5 z-30"
        aria-hidden="true"
      >
        <div
          className="h-full bg-gradient-to-r from-primary via-[#D9A832] to-accent transition-[width] duration-75 ease-out"
          style={{ width: `${displayProgress}%` }}
        />
      </div>
    </motion.div>,
    document.body
  );
};
