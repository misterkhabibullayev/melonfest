import React, { useMemo, useRef, useState } from 'react';
import { Clock } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

const SLOT_HEIGHT = 72;

/**
 * Computes scroll progress windows for each day:
 * Each day gets a full active span for step-by-step reveals (title -> summary -> slots)
 * plus a dedicated empty/breathing pause before the wheel rolls cleanly to the next day.
 */
const buildChoreography = (count) => {
  if (count <= 1) {
    return {
      wheelInput: [0, 1],
      wheelOutput: [0, 0],
      dayRanges: [{ start: 0, end: 1, clickPoint: 0.7 }],
    };
  }

  // Reserve a small crisp roll gap between consecutive days
  const rollGap = 0.05;
  const totalRoll = rollGap * (count - 1);
  const daySpan = (1 - totalRoll) / count;

  const wheelInput = [];
  const wheelOutput = [];
  const dayRanges = [];

  for (let i = 0; i < count; i += 1) {
    const start = i * (daySpan + rollGap);
    const end = i === count - 1 ? 1 : start + daySpan;

    wheelInput.push(start, end);
    wheelOutput.push(i, i);

    // Click lands inside the fully-revealed reading pause of that day
    const clickPoint = start + daySpan * 0.72;
    dayRanges.push({ start, end, clickPoint });
  }

  return { wheelInput, wheelOutput, dayRanges };
};

const DayWheelItem = ({ day, index, smoothProgress, isActive, onSelect }) => {
  const y = useTransform(smoothProgress, (v) => (index - v) * SLOT_HEIGHT);
  const rotateX = useTransform(smoothProgress, (v) => {
    const delta = v - index;
    return Math.max(-52, Math.min(52, delta * 34));
  });
  const opacity = useTransform(smoothProgress, (v) => {
    const dist = Math.abs(index - v);
    return Math.max(0.2, 1 - dist * 0.62);
  });
  const scale = useTransform(smoothProgress, (v) => {
    const dist = Math.abs(index - v);
    return Math.max(0.8, 1 - dist * 0.14);
  });

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(index)}
      style={{
        y,
        rotateX,
        opacity,
        scale,
        transformStyle: 'preserve-3d',
      }}
      aria-current={isActive ? 'step' : undefined}
      className="absolute inset-x-0 top-1/2 -mt-8 h-16 flex items-center justify-center text-center cursor-pointer focus-ring rounded-xl px-3"
    >
      <span
        className={`block text-[22px] xl:text-[26px] font-extrabold tracking-tight leading-none whitespace-nowrap transition-colors duration-300 ${
          isActive ? 'text-content' : 'text-content/55'
        }`}
      >
        {day.tab}
      </span>
    </motion.button>
  );
};

const revealTransition = { duration: 0.42, ease: [0.22, 1, 0.36, 1] };

export const ProgramScrollShowcase = ({ days = [] }) => {
  const trackRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [revealStep, setRevealStep] = useState(0);
  const prevStateRef = useRef({ day: 0, step: 0 });

  const count = days.length;

  const { wheelInput, wheelOutput, dayRanges } = useMemo(
    () => buildChoreography(count),
    [count]
  );

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start 96px', 'end end'],
  });

  const rawDayProgress = useTransform(scrollYProgress, wheelInput, wheelOutput);
  const smoothProgress = useSpring(rawDayProgress, {
    stiffness: 155,
    damping: 26,
    mass: 0.55,
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (count === 0) return;

    // Determine active day (switching right at the midpoint of each roll gap)
    let nextDay = 0;
    for (let i = 0; i < count - 1; i += 1) {
      const switchMid = (dayRanges[i].end + dayRanges[i + 1].start) / 2;
      if (latest >= switchMid) {
        nextDay = i + 1;
      }
    }

    // Compute local 0..1 progress inside the active day's dwell span:
    // 0.00..0.14 -> step 0 (Title)
    // 0.14..0.28 -> step 1 (+ Summary)
    // 0.28..0.44 -> step 2 (+ Ertalab)
    // 0.44..0.60 -> step 3 (+ Kunduzi)
    // 0.60..1.00 -> step 4 (+ Kechqurun) + full breathing pause (0.60..1.00)
    const range = dayRanges[nextDay] || { start: 0, end: 1 };
    const span = Math.max(0.001, range.end - range.start);
    const local = Math.max(0, Math.min(1, (latest - range.start) / span));

    const slotsCount = days[nextDay]?.slots?.length || 3;
    const totalRevealSteps = 1 + slotsCount; // summary (1) + each slot (2..N+1)
    // First 62% of the day span reveals items one-by-one; final 38% is a full breathing pause
    const revealWindow = 0.62;
    let nextStep = 0;
    if (local >= revealWindow) {
      nextStep = totalRevealSteps;
    } else {
      nextStep = Math.floor((local / revealWindow) * (totalRevealSteps + 0.35));
      nextStep = Math.min(totalRevealSteps, Math.max(0, nextStep));
    }

    if (
      nextDay !== prevStateRef.current.day ||
      nextStep !== prevStateRef.current.step
    ) {
      prevStateRef.current = { day: nextDay, step: nextStep };
      setActiveIndex(nextDay);
      setRevealStep(nextStep);
    }
  });

  const handleSelectDesktopDay = (idx) => {
    const slotsCount = days[idx]?.slots?.length || 3;
    if (shouldReduceMotion || !trackRef.current) {
      prevStateRef.current = { day: idx, step: 1 + slotsCount };
      setActiveIndex(idx);
      setRevealStep(1 + slotsCount);
      return;
    }

    const rect = trackRef.current.getBoundingClientRect();
    const trackTop = rect.top + window.scrollY;
    const startY = trackTop - 96;
    const endY = trackTop + trackRef.current.offsetHeight - window.innerHeight;
    const span = Math.max(0, endY - startY);
    const ratio = dayRanges[idx]?.clickPoint ?? 0;
    const targetY = startY + ratio * span;

    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const handleSelectMobileDay = (idx) => {
    prevStateRef.current = { day: idx, step: 99 };
    setActiveIndex(idx);
    setRevealStep(99);
  };

  if (count === 0) return null;

  const activeDay = days[activeIndex] || days[0];
  const effectiveStep = shouldReduceMotion ? 99 : revealStep;

  const renderOpenDayContent = (day, idx, stepLimit) => {
    const showSummary = stepLimit >= 1;
    const slots = day.slots || [];

    return (
      <motion.div
        key={idx}
        initial={
          shouldReduceMotion
            ? false
            : { opacity: 0, filter: 'blur(4px)' }
        }
        animate={{ opacity: 1, filter: 'blur(0px)' }}
        exit={
          shouldReduceMotion
            ? undefined
            : { opacity: 0, filter: 'blur(4px)' }
        }
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-6"
      >
        {/* Day Label & Title (Step 0 — immediately visible when the day enters) */}
        <div className="space-y-3">
          <span className="inline-block text-xs font-extrabold uppercase tracking-[0.14em] text-[#B87D14] dark:text-accent">
            {day.tab}
          </span>

          <h3 className="text-2xl sm:text-3xl xl:text-[32px] font-extrabold text-content leading-[1.2] tracking-tight">
            {day.title}
          </h3>

          {/* Step 1: Summary Text reveals on first scroll */}
          <motion.p
            initial={false}
            animate={
              showSummary
                ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                : { opacity: 0, y: 10, filter: 'blur(4px)' }
            }
            transition={revealTransition}
            aria-hidden={!showSummary}
            className="text-sm sm:text-base text-muted leading-relaxed max-w-2xl"
          >
            {day.summary}
          </motion.p>
        </div>

        {/* Steps 2, 3, 4: Morning / Afternoon / Evening reveal one by one (no card bg, open on canvas) */}
        <ul>
          {slots.map((slot, slotIdx) => {
            const isVisible = stepLimit >= slotIdx + 2;
            return (
              <motion.li
                key={slotIdx}
                initial={false}
                animate={
                  isVisible
                    ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                    : { opacity: 0, y: 12, filter: 'blur(4px)' }
                }
                transition={revealTransition}
                aria-hidden={!isVisible}
                className="py-4 first:pt-5 last:pb-0 border-t border-content/10 dark:border-white/10 space-y-1"
              >
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#B87D14] dark:text-accent">
                  <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{slot.time}</span>
                </div>
                <div className="text-base sm:text-[17px] font-bold text-content leading-snug">
                  {slot.title}
                </div>
                {slot.desc && (
                  <p className="text-xs sm:text-sm text-muted leading-relaxed pt-0.5 max-w-2xl">
                    {slot.desc}
                  </p>
                )}
              </motion.li>
            );
          })}
        </ul>
      </motion.div>
    );
  };

  return (
    <>
      {/* Desktop (lg+): Extended Sticky Scrollytelling Stage with Step-by-Step Reveal + Breathing Pause */}
      <div
        ref={trackRef}
        className="hidden lg:block relative"
        style={{ height: `${Math.max(360, count * 210)}vh` }}
      >
        <div className="sticky top-24 h-[calc(100vh-7rem)] min-h-[540px] max-h-[720px] flex items-center">
          <div className="w-full grid grid-cols-12 gap-10 xl:gap-16 items-center">
            {/* Left (5 cols): Compact Telegram-Style Cylindrical Day Picker */}
            <div className="col-span-5 flex flex-col items-center justify-center">
              <div
                className="relative w-full max-w-[300px] h-[250px] overflow-hidden select-none"
                style={{
                  perspective: '680px',
                  maskImage:
                    'linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)',
                }}
              >
                {/* Compact Centered Two Horizontal Golden Lines */}
                <div
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2 w-[235px] xl:w-[265px] top-1/2 -translate-y-[33px] h-[1.5px] bg-gradient-to-r from-transparent via-[#B87D14]/70 to-transparent dark:via-accent/75"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2 w-[235px] xl:w-[265px] top-1/2 translate-y-[33px] h-[1.5px] bg-gradient-to-r from-transparent via-[#B87D14]/70 to-transparent dark:via-accent/75"
                  aria-hidden="true"
                />

                {days.map((day, idx) => (
                  <DayWheelItem
                    key={idx}
                    day={day}
                    index={idx}
                    smoothProgress={smoothProgress}
                    isActive={activeIndex === idx}
                    onSelect={handleSelectDesktopDay}
                  />
                ))}
              </div>
            </div>

            {/* Right (7 cols): Backgroundless Open Editorial Content with Progressive Scroll Reveal */}
            <div className="col-span-7 py-4">
              <AnimatePresence mode="wait">
                {renderOpenDayContent(activeDay, activeIndex, effectiveStep)}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet (< lg): Clean Two-Line Day Selector + Backgroundless Schedule */}
      <div className="lg:hidden space-y-6">
        <div
          className="grid grid-cols-3 gap-1.5 py-1"
          role="tablist"
        >
          {days.map((day, idx) => {
            const isSelected = activeIndex === idx;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectMobileDay(idx)}
                className={`relative py-3 px-1.5 text-center transition-colors cursor-pointer focus-ring rounded-lg ${
                  isSelected
                    ? 'text-content font-extrabold'
                    : 'text-muted font-semibold hover:text-content/80'
                }`}
              >
                {isSelected && (
                  <>
                    <motion.span
                      layoutId="mobile-program-top-line"
                      className="absolute inset-x-3 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#B87D14] to-transparent dark:via-accent"
                    />
                    <motion.span
                      layoutId="mobile-program-bottom-line"
                      className="absolute inset-x-3 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#B87D14] to-transparent dark:via-accent"
                    />
                  </>
                )}
                <span className="text-xs sm:text-sm leading-tight block">
                  {day.tab}
                </span>
              </button>
            );
          })}
        </div>

        <div className="pt-2">
          <AnimatePresence mode="wait">
            {renderOpenDayContent(activeDay, activeIndex, 99)}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
};
