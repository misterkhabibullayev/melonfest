import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

/**
 * Tracks whether the viewport is currently below the `sm` breakpoint (< 640px).
 */
export const useIsMobile = (query = '(max-width: 639px)') => {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia(query);
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);

  return isMobile;
};

/**
 * Native-feeling swipe-down-to-close Bottom Sheet Drawer for mobile viewports.
 * Rendered via Portal into document.body so fixed/blurred parents never clip it.
 */
export const MobileBottomSheet = ({
  isOpen,
  onClose,
  title,
  subtitle,
  closeLabel = 'Close',
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[300] flex items-end justify-center sm:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          {/* Dimmed Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          {/* Sliding Bottom Sheet Panel */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 360, mass: 0.9 }}
            drag="y"
            dragConstraints={{ top: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.35 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90 || info.velocity.y > 420) {
                onClose();
              }
            }}
            className="relative z-10 w-full max-h-[85svh] rounded-t-[28px] bg-card text-content border-t border-border shadow-2xl shadow-black/35 flex flex-col overflow-hidden"
          >
            {/* Drag Handle */}
            <div
              className="flex justify-center pt-3 pb-1.5 shrink-0 cursor-grab active:cursor-grabbing"
              aria-hidden="true"
            >
              <span className="w-11 h-1.5 rounded-full bg-border dark:bg-white/20" />
            </div>

            {/* Header */}
            <div className="px-5 pt-1 pb-3.5 border-b border-border flex items-start justify-between gap-3 shrink-0">
              <div className="min-w-0">
                {title && (
                  <h3 className="text-base font-extrabold text-content tracking-tight leading-snug">
                    {title}
                  </h3>
                )}
                {subtitle && (
                  <p className="text-xs text-muted mt-0.5">{subtitle}</p>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={closeLabel}
                className="w-8 h-8 rounded-full bg-body hover:bg-primary/10 border border-border text-muted hover:text-content flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-ring"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Content Body */}
            <div className="px-5 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] overflow-y-auto">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
