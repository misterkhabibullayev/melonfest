import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Loader2, Search, X } from 'lucide-react';
import { fetchNews } from '../services/api';
import {
  buildContextSnippet,
  buildSiteSearchIndex,
  searchSiteIndex,
} from '../utils/siteSearchIndex';
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap';

export const SiteSearchModal = ({ isOpen, onClose }) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [newsItems, setNewsItems] = useState([]);
  const [loadingNews, setLoadingNews] = useState(false);

  const modalRef = useRef(null);
  const inputRef = useRef(null);

  useDialogFocusTrap(isOpen, modalRef, {
    onClose,
    initialFocusRef: inputRef,
  });

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const controller = new AbortController();
    setLoadingNews(true);

    fetchNews({ lang: i18n.language, silent: true, signal: controller.signal })
      .then((data) => {
        const items = Array.isArray(data?.items)
          ? data.items
          : Array.isArray(data)
            ? data
            : [];
        setNewsItems(items);
      })
      .catch(() => {
        // Silent fallback: static index remains searchable even if offline
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingNews(false);
        }
      });

    return () => controller.abort();
  }, [isOpen, i18n.language]);

  const docs = useMemo(
    () => buildSiteSearchIndex(t, i18n.language, newsItems),
    [t, i18n.language, newsItems]
  );

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchSiteIndex(docs, query).slice(0, 12);
  }, [docs, query]);

  const suggestions = useMemo(() => {
    const raw = t('search.suggestions', { returnObjects: true });
    return Array.isArray(raw) ? raw : [];
  }, [t]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  if (!isOpen) return null;

  const handleOpenResult = (item) => {
    if (!item?.to) return;
    onClose();
    setQuery('');
    navigate(item.to);
  };

  const handleKeyDown = (e) => {
    if (results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter' && results[activeIdx]) {
      e.preventDefault();
      handleOpenResult(results[activeIdx]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-20 sm:pt-28"
      role="dialog"
      aria-modal="true"
      aria-label={t('search.button_label')}
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#061519]/70 backdrop-blur-sm"
        aria-hidden="true"
      />

      <div
        ref={modalRef}
        onKeyDown={handleKeyDown}
        className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-[#D6DEDC] dark:border-[#223B40] bg-white dark:bg-[#102024] text-[#13262A] dark:text-[#F1F6F6] shadow-2xl"
      >
        {/* Search Input Row */}
        <div className="flex items-center gap-3 border-b border-[#D6DEDC] dark:border-[#223B40] px-4 py-3.5 sm:px-5">
          <Search className="h-5 w-5 shrink-0 text-[#C88312] dark:text-[#F5C962]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search.placeholder')}
            className="w-full bg-transparent text-sm sm:text-base text-[#13262A] dark:text-[#F1F6F6] placeholder:text-[#2E4A50]/65 dark:placeholder:text-[#A9C2C6]/65 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="rounded-md px-2 py-1 text-xs font-medium text-[#2E4A50] dark:text-[#A9C2C6] hover:bg-[#FAF8F3] dark:hover:bg-[#162C31] hover:text-[#13262A] dark:hover:text-white transition-colors"
            >
              {t('search.clear')}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={t('search.close')}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#2E4A50] dark:text-[#A9C2C6] hover:bg-[#FAF8F3] dark:hover:bg-[#162C31] hover:text-[#13262A] dark:hover:text-white transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Results / Suggestions Body */}
        <div className="max-h-[60vh] overflow-y-auto p-4 sm:p-5">
          {!query.trim() ? (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold text-[#13262A] dark:text-[#F1F6F6]">
                  {t('search.empty_title')}
                </p>
                <p className="mt-1 text-xs sm:text-sm text-[#2E4A50] dark:text-[#A9C2C6]">
                  {t('search.empty_desc')}
                </p>
              </div>

              {suggestions.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold text-[#2E4A50] dark:text-[#A9C2C6]">
                    {t('search.suggestions_label')}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.map((word) => (
                      <button
                        key={word}
                        type="button"
                        onClick={() => setQuery(word)}
                        className="rounded-full border border-[#D6DEDC] dark:border-[#223B40] bg-[#FAF8F3] dark:bg-[#0C1719] px-3 py-1.5 text-xs font-medium text-[#13262A] dark:text-[#F1F6F6] hover:border-[#EAB343] transition-colors"
                      >
                        {word}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : results.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-semibold text-[#13262A] dark:text-[#F1F6F6]">
                {t('search.no_results_title')}
              </p>
              <p className="mt-1 text-xs sm:text-sm text-[#2E4A50] dark:text-[#A9C2C6]">
                {t('search.no_results_desc', { query: query.trim() })}
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="mb-2 flex items-center justify-between text-xs text-[#2E4A50] dark:text-[#A9C2C6]">
                <span>
                  {t('search.results_summary', { count: results.length })}
                </span>
                {loadingNews && (
                  <span className="inline-flex items-center gap-1.5">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>{t('search.loading_news')}</span>
                  </span>
                )}
              </div>

              {results.map((item, idx) => {
                const isSelected = idx === activeIdx;
                const snippet = buildContextSnippet(item.body || item.title, query, 130);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => handleOpenResult(item)}
                    className={[
                      'flex w-full items-start justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors',
                      isSelected
                        ? 'border-[#EAB343]/60 bg-[#EAB343]/10'
                        : 'border-transparent hover:bg-[#FAF8F3] dark:hover:bg-[#162C31]',
                    ].join(' ')}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#2E4A50] dark:text-[#A9C2C6]">
                        <span className="text-[#9A6306] dark:text-[#F5C962] font-semibold">
                          {item.page}
                        </span>
                        {item.section && (
                          <>
                            <span aria-hidden="true">/</span>
                            <span>{item.section}</span>
                          </>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-sm font-semibold text-[#13262A] dark:text-[#F1F6F6]">
                        {item.title}
                      </p>
                      {snippet && (
                        <p className="mt-0.5 line-clamp-2 text-xs text-[#2E4A50] dark:text-[#A9C2C6]">
                          {snippet}
                        </p>
                      )}
                    </div>
                    <ArrowRight
                      className="mt-1 h-4 w-4 shrink-0 text-[#C88312] dark:text-[#F5C962]"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Hints */}
        <div className="hidden sm:flex items-center justify-between border-t border-[#D6DEDC] dark:border-[#223B40] bg-[#FAF8F3] dark:bg-[#0C1719] px-5 py-2.5 text-[11px] text-[#2E4A50] dark:text-[#A9C2C6]">
          <div className="flex items-center gap-4">
            <span>↑↓ {t('search.hint_navigate')}</span>
            <span>↵ {t('search.hint_open')}</span>
            <span>ESC {t('search.hint_close')}</span>
          </div>
          {loadingNews && !query.trim() && (
            <span className="inline-flex items-center gap-1.5">
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
              <span>{t('search.loading_news')}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
