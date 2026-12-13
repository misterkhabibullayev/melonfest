import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { GirihPattern } from './DecorativePattern';

export const ComingSoon = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative flex-1 min-h-[65vh] flex items-center justify-center px-4 py-24 overflow-hidden">
      <motion.div
        aria-hidden="true"
        animate={shouldReduceMotion ? undefined : { rotate: 360 }}
        transition={
          shouldReduceMotion
            ? undefined
            : { duration: 48, repeat: Infinity, ease: 'linear' }
        }
        className="pointer-events-none select-none absolute w-[420px] h-[420px] sm:w-[480px] sm:h-[480px] flex items-center justify-center will-change-transform"
      >
        <GirihPattern
          id="coming-soon-girih"
          className="w-full h-full opacity-[0.16] dark:opacity-[0.38]"
        />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 text-3xl sm:text-5xl font-extrabold text-content tracking-tight text-center"
      >
        Coming soon
      </motion.h1>
    </section>
  );
};
