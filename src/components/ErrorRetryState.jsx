import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  WifiOff,
  Gauge,
  ServerCrash,
  RefreshCw,
} from 'lucide-react';
import { classifyRequestError } from '../services/api';

const ERROR_CONFIG = {
  offline: {
    icon: WifiOff,
    titleKey: 'errors.offline_title',
    titleFallback: 'Internet aloqasi uzilgan',
    descKey: 'errors.offline_desc',
    descFallback:
      'Qurilmangiz internetga ulanmagan. Wi-Fi yoki mobil internetni yoqib, qaytadan urinib ko‘ring.',
  },
  slow_network: {
    icon: Gauge,
    titleKey: 'errors.slow_title',
    titleFallback: 'Internet tezligi pastlik qilyapti',
    descKey: 'errors.slow_desc',
    descFallback:
      "Ma'lumotlar yuklanishi odatdagidan uzoq davom etdi. Internet aloqasini yaxshilab, qaytadan urinib ko‘ring.",
  },
  network: {
    icon: WifiOff,
    titleKey: 'errors.network_title',
    titleFallback: 'Tarmoq bilan bog‘lanib bo‘lmadi',
    descKey: 'errors.network_desc',
    descFallback:
      'Internet aloqasi barqaror emas yoki tezligi pastlik qilyapti. Aloqani tekshirib, qaytadan urinib ko‘ring.',
  },
  server: {
    icon: ServerCrash,
    titleKey: 'errors.server_title',
    titleFallback: 'Server vaqtincha javob bermayapti',
    descKey: 'errors.server_desc',
    descFallback:
      "Ma'lumotlarni yuklashda texnik uzilish yuz berdi. Birozdan so‘ng qaytadan urinib ko‘ring.",
  },
};

/**
 * Clean, background-free error & retry state that automatically diagnoses
 * offline / slow internet / unstable network / server issues.
 */
export const ErrorRetryState = ({ error, onRetry, className = '' }) => {
  const { t } = useTranslation();

  const kind =
    typeof error === 'string' && ERROR_CONFIG[error]
      ? error
      : classifyRequestError(error);
  const cfg = ERROR_CONFIG[kind] || ERROR_CONFIG.network;
  const Icon = cfg.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      role="alert"
      className={`max-w-md mx-auto py-8 sm:py-12 px-4 text-center flex flex-col items-center space-y-4 ${className}`}
    >
      {/* Subtle top ornamental accent */}
      <div className="w-28 flex items-center gap-2.5" aria-hidden="true">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent to-accent/65" />
        <span className="w-1.5 h-1.5 rotate-45 bg-accent/85 shrink-0" />
        <span className="h-px flex-1 bg-gradient-to-l from-transparent to-accent/65" />
      </div>

      {/* Soft Tinted Icon Emblem (no card box, no border) */}
      <div className="w-14 h-14 rounded-2xl bg-accent/15 text-[#9C660D] dark:text-accent flex items-center justify-center">
        <Icon className="w-6 h-6 stroke-[2]" aria-hidden="true" />
      </div>

      {/* Clear Diagnostic Title & Friendly Advice */}
      <div className="space-y-1.5">
        <h3 className="text-lg sm:text-xl font-extrabold text-content tracking-tight leading-snug">
          {t(cfg.titleKey, cfg.titleFallback)}
        </h3>
        <p className="text-xs sm:text-sm text-muted leading-relaxed max-w-sm mx-auto">
          {t(cfg.descKey, cfg.descFallback)}
        </p>
      </div>

      {/* Crisp Retry Pill Button */}
      {onRetry && (
        <div className="pt-1">
          <button
            type="button"
            onClick={onRetry}
            className="group inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-accent hover:bg-accent-hover text-accent-foreground text-xs sm:text-sm font-bold shadow-sm hover:shadow-md transition-all cursor-pointer focus-ring"
          >
            <RefreshCw
              className="w-4 h-4 transition-transform duration-300 group-hover:rotate-180"
              aria-hidden="true"
            />
            <span>{t('ui.retry', 'Qayta uriniş')}</span>
          </button>
        </div>
      )}
    </motion.div>
  );
};
