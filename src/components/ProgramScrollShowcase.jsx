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
import { KhivaTilePattern } from './DecorativePattern';

const SLOT_HEIGHT = 72;

/**
 * Compact 3-day scroll choreography with comfortable dwell plateaus
 * so each day locks cleanly between the two lines before rolling to the next.
 */
const buildScrollTimeline = (count) => {
  if (count <= 1) {
    return {
      inputRange: [0, 1],
      outputRange: [0, 0],
      snapPoints: [0],
      thresholds: [],
    };
  }

  if (count === 3) {
    return {
      inputRange: [0, 0.24, 0.38, 0.62, 0.76, 1],
      outputRange: [0, 0, 1, 1, 2, 2],
      snapPoints: [0.1, 0.5, 0.9],
      thresholds: [0.31, 0.69],
    };
  }

  const segments = count * 2 - 1;
  const step = 1 / segments;
  const inputRange = [0];
  const outputRange = [0];
  const snapPoints = [];
  const thresholds = [];

  for (let i = 0; i < count; i += 1) {
    const dwellStart = i * 2 * step;
    const dwellEnd = (i * 2 + 1) * step;
    snapPoints.push((dwellStart + dwellEnd) / 2);
    if (i > 0) {
      inputRange.push(dwellStart);
      outputRange.push(i);
    }
    inputRange.push(Math.min(1, dwellEnd));
    outputRange.push(i);
    if (i < count - 1) {
      thresholds.push(dwellEnd + step / 2);
    }
  }

  return { inputRange, outputRange, snapPoints, thresholds };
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

export const ProgramScrollShowcase = ({ days = [] }) => {
  const trackRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const prevIndexRef = useRef(0);

  const count = days.length;

  const { inputRange, outputRange, snapPoints, thresholds } = useMemo(
    () => buildScrollTimeline(count),
    [count]
  );

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const rawDayProgress = useTransform(scrollYProgress, inputRange, outputRange);
  const smoothProgress = useSpring(rawDayProgress, {
    stiffness: 170,
    damping: 26,
    mass: 0.5,
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (count <= 1) return;
    let nextIdx = 0;
    for (let i = 0; i < thresholds.length; i += 1) {
      if (latest >= thresholds[i]) {
        nextIdx = i + 1;
      }
    }
    if (nextIdx !== prevIndexRef.current) {
      prevIndexRef.current = nextIdx;
      setActiveIndex(nextIdx);
    }
  });

  const handleSelectDesktopDay = (idx) => {
    if (shouldReduceMotion || !trackRef.current) {
      prevIndexRef.current = idx;
      setActiveIndex(idx);
      return;
    }

    const rect = trackRef.current.getBoundingClientRect();
    const trackTop = rect.top + window.scrollY;
    const span = Math.max(0, trackRef.current.offsetHeight - window.innerHeight);
    const ratio = snapPoints[idx] ?? 0;
    const targetY = trackTop + ratio * span;

    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const handleSelectMobileDay = (idx) => {
    prevIndexRef.current = idx;
    setActiveIndex(idx);
  };

  if (count === 0) return null;

  const activeDay = days[activeIndex] || days[0];

  const renderDayCardContent = (day, idx) => (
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
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      {/* Day Header */}
      <div className="space-y-2.5">
        <span className="inline-block text-xs font-extrabold uppercase tracking-[0.14em] text-[#B87D14] dark:text-accent">
          {day.tab}
        </span>

        <h3 className="text-xl sm:text-2xl xl:text-[26px] font-extrabold text-content leading-snug tracking-tight">
          {day.title}
        </h3>

        <p className="text-xs sm:text-sm lg:text-[15px] text-muted leading-relaxed">
          {day.summary}
        </p>
      </div>

      {/* All Slots Visible Together — Clean Spacing, No Borders & No Divider Lines */}
      <ul className="space-y-5 pt-1">
        {(day.slots || []).map((slot, slotIdx) => (
          <li key={slotIdx} className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#B87D14] dark:text-accent">
              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{slot.time}</span>
            </div>
            <div className="text-sm sm:text-base font-bold text-content leading-snug">
              {slot.title}
            </div>
            {slot.desc && (
              <p className="text-xs sm:text-[13px] text-muted leading-relaxed">
                {slot.desc}
              </p>
            )}
          </li>
        ))}
      </ul>
    </motion.div>
  );

  return (
    <>
      {/* Desktop (lg+): Compact Pinned Full-Viewport Stage (Static Background + 3-Day Wheel) */}
      <div
        ref={trackRef}
        className="hidden lg:block relative w-screen left-1/2 -translate-x-1/2"
        style={{ height: `${Math.max(210, count * 92)}vh` }}
      >
        <div className="sticky top-0 h-screen bg-body flex items-center overflow-hidden">
          {/* Static Khiva Tile Backdrop pinned inside sticky stage so background never drifts */}
          <KhivaTilePattern
            id="program-sticky-tile"
            fullBleed
            className="pointer-events-none absolute inset-0 w-full h-full text-primary dark:text-accent opacity-[0.045] dark:opacity-[0.06]"
          />

          <div className="container max-w-7xl mx-auto px-4 sm:px-6 relative z-10 pt-14">
            <div className="w-full grid grid-cols-12 gap-10 xl:gap-14 items-center">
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

              {/* Right (7 cols): Borderless & Line-Free Card Showing Full Day Immediately */}
              <div className="col-span-7">
                <div className="rounded-3xl bg-card p-8 xl:p-9 shadow-[0_12px_40px_-14px_rgba(20,24,15,0.08)] dark:shadow-[0_14px_44px_-12px_rgba(0,0,0,0.5)] min-h-[430px] flex flex-col justify-center overflow-hidden">
                  <AnimatePresence mode="wait">
                    {renderDayCardContent(activeDay, activeIndex)}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet (< lg): Clean Two-Line Day Selector + Borderless Card */}
      <div className="lg:hidden space-y-5">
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

        <div className="rounded-3xl bg-card p-6 sm:p-7 shadow-[0_6px_28px_-8px_rgba(20,24,15,0.08)] dark:shadow-[0_8px_32px_-8px_rgba(0,0,0,0.5)] overflow-hidden">
          <AnimatePresence mode="wait">
            {renderDayCardContent(activeDay, activeIndex)}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
};
