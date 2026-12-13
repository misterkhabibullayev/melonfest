import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { GirihPattern, KhivaTilePattern } from './DecorativePattern';

/**
 * Full-screen HomePage preloader:
 * - Covers the entire viewport while homepage backend APIs & key images load
 * - Displays the exact Header brand lockup (Logo + "Qovun Sayli / festivali") centered
 * - Shows a sleek progress bar + live 0%–100% percentage counter
 * - At 100%: Stage 1 fades out the logo & progress bar, Stage 2 lifts the entire
 *   background curtain smoothly from bottom to top to reveal the HomePage underneath.
 */
export const HomePreloader = ({
  targetProgress = 0,
  isReady = false,
  onFinished,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [displayProgress, setDisplayProgress] = useState(0);
  // Phases: 'loading' -> 'fadeContent' -> 'liftCurtain' -> 'done'
  const [phase, setPhase] = useState('loading');

  const targetRef = useRef(targetProgress);
  const readyRef = useRef(isReady);
  const displayRef = useRef(0);
  const mountedAtRef = useRef(Date.now());
  const onFinishedRef = useRef(onFinished);

  targetRef.current = Math.max(0, Math.min(100, targetProgress));
  readyRef.current = isReady;
  onFinishedRef.current = onFinished;

  // Lock page scroll while preloader is covering viewport
  useEffect(() => {
    if (phase === 'loading' || phase === 'fadeContent') {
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
      // Allow reaching 100% only when data/images are ready AND at least 480ms has elapsed
      // so the loading transition always feels intentional rather than a jarring flash.
      const minElapsedMet = shouldReduceMotion || elapsed >= 480;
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
        setPhase('fadeContent');
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase, shouldReduceMotion]);

  // Stage 1 -> Stage 2: wait for logo & progress bar to fade out, then lift curtain up
  useEffect(() => {
    if (phase !== 'fadeContent') return undefined;
    const timer = setTimeout(
      () => {
        setPhase('liftCurtain');
      },
      shouldReduceMotion ? 80 : 340
    );
    return () => clearTimeout(timer);
  }, [phase, shouldReduceMotion]);

  if (phase === 'done' || typeof document === 'undefined') {
    return null;
  }

  const isContentHidden = phase === 'fadeContent' || phase === 'liftCurtain';
  const isLifting = phase === 'liftCurtain';

  return createPortal(
    <motion.div
      role="status"
      aria-live="polite"
      aria-label={`Qovun Sayli yuklanmoqda: ${displayProgress}%`}
      initial={{ y: '0%' }}
      animate={{ y: isLifting ? '-100%' : '0%' }}
      transition={
        shouldReduceMotion
          ? { duration: 0.15 }
          : { duration: 0.78, ease: [0.76, 0, 0.24, 1] }
      }
      onAnimationComplete={() => {
        if (isLifting) {
          setPhase('done');
          onFinishedRef.current?.();
        }
      }}
      className="fixed inset-0 z-[9999] bg-body text-content flex items-center justify-center overflow-hidden select-none"
    >
      {/* Subtle Khiva Architectural Background Ornaments */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <KhivaTilePattern
          id="preloader-tile-bg"
          fullBleed
          className="absolute inset-0 w-full h-full text-primary dark:text-accent opacity-[0.045] dark:opacity-[0.06]"
        />
        <motion.div
          animate={shouldReduceMotion ? undefined : { rotate: 360 }}
          transition={
            shouldReduceMotion
              ? undefined
              : { duration: 60, repeat: Infinity, ease: 'linear' }
          }
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[440px] h-[440px] sm:w-[540px] sm:h-[540px] flex items-center justify-center"
        >
          <GirihPattern
            id="preloader-girih-center"
            className="w-full h-full opacity-[0.11] dark:opacity-[0.24]"
          />
        </motion.div>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] rounded-full bg-accent/15 dark:bg-accent/[0.07] blur-[120px]" />
      </div>

      {/* Center Content: Exact Header Brand Lockup + Progress Bar + Percentage */}
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={
          isContentHidden
            ? { opacity: 0, y: -18, scale: 0.96 }
            : { opacity: 1, y: 0, scale: 1 }
        }
        transition={
          shouldReduceMotion
            ? { duration: 0.1 }
            : { duration: 0.34, ease: [0.22, 1, 0.36, 1] }
        }
        className="relative z-10 flex flex-col items-center gap-7 sm:gap-8 px-6 w-full max-w-sm"
      >
        {/* Exact Header Brand Lockup: Logo + Qovun Sayli / festivali */}
        <div className="flex items-center gap-3 sm:gap-4">
          <img
            src="/media/logo.png"
            alt="Qovun sayli logotipi"
            className="h-14 sm:h-16 md:h-[72px] w-auto object-contain shrink-0"
          />
          <div className="flex flex-col leading-tight text-left">
            <span className="text-2xl sm:text-3xl font-black tracking-wide text-content">
              Qovun Sayli
            </span>
            <span className="text-xs sm:text-sm tracking-wider font-medium text-primary">
              festivali
            </span>
          </div>
        </div>

        {/* Sleek Progress Bar + Live Percentage */}
        <div className="w-full max-w-[260px] sm:max-w-[300px] space-y-2.5">
          <div className="w-full h-1.5 rounded-full bg-[#E6E9DC] dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary via-[#6EA029] to-accent transition-[width] duration-75 ease-out"
              style={{ width: `${displayProgress}%` }}
            />
          </div>

          <div className="flex items-center justify-center">
            <span className="text-xs sm:text-sm font-bold font-timer tabular-nums tracking-wider text-muted">
              {displayProgress}%
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body
  );
};
