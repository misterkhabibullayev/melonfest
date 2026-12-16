import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Gauge, ServerCrash, Wifi, WifiOff, X } from 'lucide-react';
import { NETWORK_ISSUE_EVENT } from '../services/api';

const TOAST_CONFIG = {
  offline: {
    icon: WifiOff,
    iconBoxClass: 'bg-urgent/15 text-urgent',
    accentBarClass: 'bg-urgent',
    titleKey: 'errors.offline_title',
    titleFallback: 'Internet aloqasi uzilgan',
    descKey: 'errors.offline_desc',
    descFallback:
      'Qurilmangiz internetga ulanmagan. Wi-Fi yoki mobil internetni yoqib, qaytadan urinib ko‘ring.',
    autoHideMs: null, // stays visible until dismissed or connection returns
  },
  slow_network: {
    icon: Gauge,
    iconBoxClass: 'bg-accent/20 text-[#9C660D] dark:text-accent',
    accentBarClass: 'bg-accent',
    titleKey: 'errors.slow_title',
    titleFallback: 'Internet tezligi pastlik qilyapti',
    descKey: 'errors.slow_desc',
    descFallback:
      "Ma'lumotlar yuklanishi odatdagidan uzoq davom etdi. Internet aloqasini yaxshilab, qaytadan urinib ko‘ring.",
    autoHideMs: 5500,
  },
  network: {
    icon: WifiOff,
    iconBoxClass: 'bg-urgent/15 text-urgent',
    accentBarClass: 'bg-urgent',
    titleKey: 'errors.network_title',
    titleFallback: 'Tarmoq bilan bog‘lanib bo‘lmadi',
    descKey: 'errors.network_desc',
    descFallback:
      'Internet aloqasi barqaror emas yoki tezligi pastlik qilyapti. Aloqani tekshirib, qaytadan urinib ko‘ring.',
    autoHideMs: 5500,
  },
  server: {
    icon: ServerCrash,
    iconBoxClass: 'bg-urgent/15 text-urgent',
    accentBarClass: 'bg-urgent',
    titleKey: 'errors.server_title',
    titleFallback: 'Server vaqtincha javob bermayapti',
    descKey: 'errors.server_desc',
    descFallback:
      "Ma'lumotlarni yuklashda texnik uzilish yuz berdi. Birozdan so‘ng qaytadan urinib ko‘ring.",
    autoHideMs: 5500,
  },
  online: {
    icon: Wifi,
    iconBoxClass: 'bg-primary/15 text-primary',
    accentBarClass: 'bg-primary',
    titleKey: 'errors.online_title',
    titleFallback: 'Internet aloqasi tiklandi',
    descKey: 'errors.online_desc',
    descFallback: 'Tarmoqqa qayta ulandingiz, sahifadan davom etishingiz mumkin.',
    autoHideMs: 3500,
  },
};

export const NetworkToast = () => {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();

  const [toast, setToast] = useState(() =>
    typeof navigator !== 'undefined' && navigator.onLine === false
      ? { id: Date.now(), kind: 'offline' }
      : null
  );

  const hideTimerRef = useRef(null);
  const lastShownRef = useRef({ kind: null, at: 0 });
  const wasOfflineRef = useRef(
    typeof navigator !== 'undefined' && navigator.onLine === false
  );

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const showToast = useCallback(
    (kind, { force = false } = {}) => {
      const cfg = TOAST_CONFIG[kind];
      if (!cfg) return;

      const now = Date.now();
      if (
        !force &&
        lastShownRef.current.kind === kind &&
        now - lastShownRef.current.at < 4000
      ) {
        return;
      }

      lastShownRef.current = { kind, at: now };
      clearHideTimer();
      setToast({ id: now, kind });

      if (cfg.autoHideMs) {
        hideTimerRef.current = setTimeout(() => {
          setToast((curr) => (curr?.id === now ? null : curr));
        }, cfg.autoHideMs);
      }
    },
    [clearHideTimer]
  );

  const dismiss = useCallback(() => {
    clearHideTimer();
    setToast(null);
  }, [clearHideTimer]);

  useEffect(() => {
    const handleOffline = () => {
      wasOfflineRef.current = true;
      showToast('offline', { force: true });
    };

    const handleOnline = () => {
      if (wasOfflineRef.current) {
        wasOfflineRef.current = false;
        showToast('online', { force: true });
      }
    };

    const handleApiIssue = (e) => {
      const kind = e?.detail?.kind;
      if (kind === 'offline') {
        wasOfflineRef.current = true;
      }
      showToast(kind || 'network');
    };

    const connection = navigator?.connection;
    const handleConnectionChange = () => {
      if (navigator.onLine === false) return;
      const type = connection?.effectiveType;
      if (type === 'slow-2g' || type === '2g') {
        showToast('slow_network');
      }
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    window.addEventListener(NETWORK_ISSUE_EVENT, handleApiIssue);
    connection?.addEventListener?.('change', handleConnectionChange);

    return () => {
      clearHideTimer();
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener(NETWORK_ISSUE_EVENT, handleApiIssue);
      connection?.removeEventListener?.('change', handleConnectionChange);
    };
  }, [showToast, clearHideTimer]);

  if (typeof document === 'undefined') return null;

  const cfg = toast ? TOAST_CONFIG[toast.kind] : null;
  const Icon = cfg?.icon;

  return createPortal(
    <div
      className="fixed top-3 sm:top-5 inset-x-0 z-[9990] flex justify-center px-3 sm:px-4 pointer-events-none"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence mode="wait">
        {toast && cfg && Icon && (
          <motion.div
            key={toast.kind}
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -24, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -18, scale: 0.97 }
            }
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            role={toast.kind === 'online' ? 'status' : 'alert'}
            className="pointer-events-auto relative w-full max-w-md rounded-2xl overflow-hidden bg-card/95 backdrop-blur-xl shadow-2xl shadow-black/15 dark:shadow-black/65 px-4 py-3.5 flex items-start gap-3"
          >
            {/* Subtle top status indicator bar */}
            <span
              className={`pointer-events-none absolute top-0 inset-x-0 h-[2.5px] ${cfg.accentBarClass}`}
              aria-hidden="true"
            />

            {/* Status Icon */}
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${cfg.iconBoxClass}`}
            >
              <Icon className="w-[18px] h-[18px] stroke-[2.1]" aria-hidden="true" />
            </div>

            {/* Message */}
            <div className="min-w-0 flex-1 pr-1">
              <div className="text-xs sm:text-sm font-extrabold text-content leading-snug">
                {t(cfg.titleKey, cfg.titleFallback)}
              </div>
              <p className="text-[11px] sm:text-xs text-muted leading-relaxed mt-0.5">
                {t(cfg.descKey, cfg.descFallback)}
              </p>
            </div>

            {/* Dismiss Button */}
            <button
              type="button"
              onClick={dismiss}
              aria-label={t('section.close', 'Yopiş')}
              title={t('section.close', 'Yopiş')}
              className="p-1.5 -mr-1 -mt-0.5 rounded-full text-muted hover:text-content hover:bg-body/80 transition-colors cursor-pointer shrink-0 focus-ring"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    document.body
  );
};
