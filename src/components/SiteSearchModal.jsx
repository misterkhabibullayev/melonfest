import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  FileText,
  Home,
  Images,
  Loader2,
  Newspaper,
  Phone,
  Search,
  Sprout,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { fetchNews } from '../services/api';
import {
  buildSiteSearchIndex,
  findHighlightRanges,
  searchSiteIndex,
} from '../utils/siteSearchIndex';

const NEWS_YEARS = [2026, 2025, 2024];

// In-memory news cache per UI language so repeated searches are instant
const newsSearchCache = new Map();

const CATEGORY_ICONS = {
  home: Home,
  melons: Sprout,
  about: BookOpen,
  contents: FileText,
  nomination: Award,
  news: Newspaper,
  gallery: Images,
  contact: Phone,
};

/**
 * Renders original text with golden highlighted marks on every matched range.
 */
const HighlightedText = ({ text, query }) => {
  const str = String(text || '');
  const ranges = useMemo(() => findHighlightRanges(str, query), [str, query]);

  if (!ranges.length) return str;

  const nodes = [];
  let cursor = 0;

  ranges.forEach(([start, end], idx) => {
    if (start > cursor) {
      nodes.push(str.slice(cursor, start));
    }
    nodes.push(
      <mark
        key={`${start}-${end}-${idx}`}
        className="bg-accent/35 dark:bg-accent/30 text-content font-bold rounded-[4px] px-0.5"
      >
        {str.slice(start, end)}
      </mark>
    );
    cursor = end;
  });

  if (cursor < str.length) {
    nodes.push(str.slice(cursor));
  }

  return nodes;
};

export const SiteSearchModal = ({
  isOpen: controlledIsOpen,
  onOpenChange,
} = {}) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isControlled = typeof controlledIsOpen === 'boolean';
  const isOpen = isControlled ? controlledIsOpen : internalIsOpen;

  const setIsOpen = useCallback(
    (next) => {
      if (typeof next === 'function') {
        if (isControlled) {
          onOpenChange?.(next(controlledIsOpen));
        } else {
          setInternalIsOpen((prev) => {
            const resolved = next(prev);
            onOpenChange?.(resolved);
            return resolved;
          });
        }
      } else {
        if (!isControlled) setInternalIsOpen(next);
        onOpenChange?.(next);
      }
    },
    [isControlled, controlledIsOpen, onOpenChange]
  );

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [newsItems, setNewsItems] = useState(
    () => newsSearchCache.get(i18n.language) || []
  );
  const [loadingNews, setLoadingNews] = useState(false);

  const inputRef = useRef(null);
  const listRef = useRef(null);

  // Sync cached news when language switches
  useEffect(() => {
    setNewsItems(newsSearchCache.get(i18n.language) || []);
  }, [i18n.language]);

  // Preload live news articles silently when modal opens (once per language)
  useEffect(() => {
    if (!isOpen) return undefined;
    const lang = i18n.language;
    if (newsSearchCache.has(lang)) {
      setNewsItems(newsSearchCache.get(lang));
      return undefined;
    }

    const controller = new AbortController();
    let cancelled = false;
    setLoadingNews(true);

    Promise.allSettled(
      NEWS_YEARS.map((year) =>
        fetchNews({ lang, year, signal: controller.signal, silent: true })
      )
    )
      .then((settled) => {
        if (cancelled) return;
        const byId = new Map();
        settled.forEach((res) => {
          if (res.status !== 'fulfilled') return;
          const raw = res.value;
          const list = Array.isArray(raw?.items)
            ? raw.items
            : Array.isArray(raw)
              ? raw
              : [];
          list.forEach((item) => {
            if (item && item.id !== undefined && !byId.has(String(item.id))) {
              byId.set(String(item.id), item);
            }
          });
        });

        const merged = Array.from(byId.values()).sort((a, b) => {
          const tA = a.published_date ? new Date(a.published_date).getTime() : 0;
          const tB = b.published_date ? new Date(b.published_date).getTime() : 0;
          return tB - tA;
        });

        if (merged.length > 0) {
          newsSearchCache.set(lang, merged);
          setNewsItems(merged);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingNews(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [isOpen, i18n.language]);

  // Global keyboard shortcut: Ctrl+K / Cmd+K to toggle, Esc to close
  useEffect(() => {
    const handleGlobalKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [isOpen, setIsOpen]);

  // Focus input & lock body scroll when modal opens
  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 40);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Build searchable site index for current language + live news
  const searchDocs = useMemo(
    () => buildSiteSearchIndex(t, i18n.language, newsItems),
    [t, i18n.language, newsItems]
  );

  const { results, totalOccurrences } = useMemo(
    () => searchSiteIndex(searchDocs, query),
    [searchDocs, query]
  );

  const rawSuggestions = t('search.suggestions', { returnObjects: true });
  const suggestions = Array.isArray(rawSuggestions) ? rawSuggestions : [];

  useEffect(() => {
    setActiveIndex(0);
  }, [query, results.length]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, [setIsOpen]);

  const handleSelectResult = useCallback(
    (item) => {
      if (!item?.to) return;
      setIsOpen(false);
      navigate(item.to);
    },
    [navigate, setIsOpen]
  );

  const handleInputKeyDown = (e) => {
    if (!results.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => {
        const next = (prev + 1) % results.length;
        listRef.current?.children[next]?.scrollIntoView({ block: 'nearest' });
        return next;
      });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => {
        const next = (prev - 1 + results.length) % results.length;
        listRef.current?.children[next]?.scrollIntoView({ block: 'nearest' });
        return next;
      });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleSelectResult(results[activeIndex]);
    }
  };

  const hasQuery = query.trim().length > 0;

  return (
    <>
      {/* Header Search Trigger Button (matches Accessibility button size & style) */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        title={`${t('search.button_label', "Sayt bo'ylab qidirish")} (Ctrl+K)`}
        aria-label={t('search.button_label', "Sayt bo'ylab qidirish")}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className={`p-2 rounded-xl transition-colors flex items-center justify-center cursor-pointer focus-ring ${
          isOpen
            ? 'text-primary bg-primary/10'
            : 'text-muted hover:text-primary hover:bg-primary/10'
        }`}
      >
        <Search
          className="w-4 h-4 sm:w-[18px] sm:h-[18px] stroke-[2]"
          aria-hidden="true"
        />
      </button>

      {/* Portal Command-Palette Search Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="fixed inset-0 z-[9995] bg-black/50 backdrop-blur-sm flex items-start justify-center px-3 sm:px-6 pt-[7vh] sm:pt-[11vh] pb-6"
                onClick={handleClose}
                role="dialog"
                aria-modal="true"
                aria-label={t('search.button_label', "Sayt bo'ylab qidirish")}
              >
                <motion.div
                  initial={{ opacity: 0, y: -14, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.97 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-2xl rounded-3xl bg-card shadow-[0_24px_70px_-14px_rgba(0,0,0,0.45)] overflow-hidden flex flex-col max-h-[80vh]"
                >
                  {/* Search Input Header */}
                  <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-border/80">
                    <Search
                      className="w-5 h-5 text-primary dark:text-accent shrink-0"
                      aria-hidden="true"
                    />
                    <input
                      ref={inputRef}
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={handleInputKeyDown}
                      placeholder={t(
                        'search.placeholder',
                        'Saytdan qidirish... (masalan: Gurvak, dastur, 5-avgust)'
                      )}
                      className="flex-1 min-w-0 bg-transparent text-sm sm:text-base font-medium text-content placeholder:text-muted/65 outline-none"
                      autoComplete="off"
                      spellCheck="false"
                    />

                    {hasQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery('');
                          inputRef.current?.focus();
                        }}
                        title={t('search.clear', 'Tozalash')}
                        aria-label={t('search.clear', 'Tozalash')}
                        className="p-1.5 rounded-lg text-muted hover:text-content hover:bg-body transition-colors cursor-pointer focus-ring shrink-0"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleClose}
                      title={t('search.close', 'Yopish')}
                      aria-label={t('search.close', 'Yopish')}
                      className="px-2.5 py-1 rounded-lg bg-body text-muted hover:text-content text-[11px] font-bold transition-colors cursor-pointer focus-ring shrink-0"
                    >
                      ESC
                    </button>
                  </div>

                  {/* Results / Empty Prompt Area */}
                  <div className="flex-1 overflow-y-auto px-3 sm:px-4 py-3 sm:py-4">
                    {!hasQuery ? (
                      <div className="px-2 py-5 sm:py-6 text-center space-y-5">
                        <div className="space-y-1.5 max-w-md mx-auto">
                          <h3 className="text-base sm:text-lg font-extrabold text-content">
                            {t('search.empty_title', 'Nimani qidiryapsiz?')}
                          </h3>
                          <p className="text-xs sm:text-sm text-muted leading-relaxed">
                            {t(
                              'search.empty_desc',
                              "Biror so'z yozing — saytning qaysi sahifasi va bo'limida ishlatilganini darhol ko'rsatamiz."
                            )}
                          </p>
                        </div>

                        {suggestions.length > 0 && (
                          <div className="space-y-2.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
                              {t('search.suggestions_label', 'Tezkor qidirish')}
                            </span>
                            <div className="flex flex-wrap items-center justify-center gap-2">
                              {suggestions.map((word) => (
                                <button
                                  key={word}
                                  type="button"
                                  onClick={() => {
                                    setQuery(word);
                                    inputRef.current?.focus();
                                  }}
                                  className="px-3.5 py-1.5 rounded-full bg-[#F3F5EE] hover:bg-accent/20 dark:bg-white/[0.06] dark:hover:bg-accent/20 text-xs font-bold text-content transition-colors cursor-pointer focus-ring"
                                >
                                  {word}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : results.length === 0 ? (
                      <div className="px-4 py-10 text-center space-y-2">
                        <div className="w-12 h-12 rounded-2xl bg-body text-muted mx-auto flex items-center justify-center mb-3">
                          <Search className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <h3 className="text-base font-extrabold text-content">
                          {t('search.no_results_title', 'Hech narsa topilmadi')}
                        </h3>
                        <p className="text-xs sm:text-sm text-muted max-w-sm mx-auto leading-relaxed">
                          {t('search.no_results_desc', {
                            query: query.trim(),
                            defaultValue: `“${query.trim()}” so'zi sayt sahifalarida uchramadi.`,
                          })}
                        </p>
                        {loadingNews && (
                          <div className="inline-flex items-center gap-2 pt-2 text-xs text-muted">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-primary dark:text-accent" />
                            <span>{t('search.loading_news', 'Yangiliklar ham qidirilmoqda...')}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {/* Match Statistics Row */}
                        <div className="flex flex-wrap items-center justify-between gap-2 px-2 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-content">
                              {t('search.results_summary', {
                                count: results.length,
                                defaultValue: `${results.length} ta joyda topildi`,
                              })}
                            </span>
                            <span className="text-muted">•</span>
                            <span className="text-muted font-medium">
                              {t('search.total_occurrences', {
                                count: totalOccurrences,
                                defaultValue: `Jami ${totalOccurrences} marta uchradi`,
                              })}
                            </span>
                          </div>
                          {loadingNews && (
                            <span className="inline-flex items-center gap-1.5 text-[11px] text-muted">
                              <Loader2 className="w-3 h-3 animate-spin text-primary dark:text-accent" />
                              <span>{t('search.loading_news', 'Yangiliklar...')}</span>
                            </span>
                          )}
                        </div>

                        {/* Matched Locations List */}
                        <div ref={listRef} className="space-y-1.5" role="listbox">
                          {results.map((item, idx) => {
                            const Icon = CATEGORY_ICONS[item.category] || FileText;
                            const isActive = idx === activeIndex;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                role="option"
                                aria-selected={isActive}
                                onMouseEnter={() => setActiveIndex(idx)}
                                onClick={() => handleSelectResult(item)}
                                className={`w-full text-left rounded-2xl px-3.5 py-3 transition-all cursor-pointer focus-ring flex items-start gap-3 ${
                                  isActive
                                    ? 'bg-[#F3F5EE] dark:bg-white/[0.08]'
                                    : 'hover:bg-[#F6F7F3] dark:hover:bg-white/[0.05]'
                                }`}
                              >
                                <span
                                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                                    isActive
                                      ? 'bg-accent text-accent-foreground'
                                      : 'bg-body text-primary dark:text-accent'
                                  }`}
                                >
                                  <Icon className="w-4 h-4 stroke-[2]" aria-hidden="true" />
                                </span>

                                <div className="flex-1 min-w-0 space-y-1">
                                  {/* Page -> Section Breadcrumb + Occurrence Count */}
                                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                    <span className="font-bold text-primary dark:text-accent">
                                      {item.page}
                                    </span>
                                    <span className="text-muted/60">→</span>
                                    <span className="font-semibold text-muted">
                                      {item.section}
                                    </span>
                                    {item.meta && (
                                      <>
                                        <span className="text-muted/50">•</span>
                                        <span className="text-muted/80">{item.meta}</span>
                                      </>
                                    )}
                                    <span className="ml-auto inline-flex items-center px-2 py-0.5 rounded-full bg-accent/15 text-[#9E6A0A] dark:text-accent text-[10px] font-bold">
                                      {t('search.matches_badge', {
                                        count: item.matchCount,
                                        defaultValue: `${item.matchCount} marta`,
                                      })}
                                    </span>
                                  </div>

                                  {/* Highlighted Title */}
                                  <div className="text-sm font-extrabold text-content leading-snug line-clamp-1">
                                    <HighlightedText text={item.title} query={query} />
                                  </div>

                                  {/* Highlighted Context Snippet */}
                                  {item.snippet && (
                                    <p className="text-xs text-muted leading-relaxed line-clamp-2">
                                      <HighlightedText text={item.snippet} query={query} />
                                    </p>
                                  )}
                                </div>

                                <ArrowUpRight
                                  className={`w-4 h-4 shrink-0 mt-1 transition-all ${
                                    isActive
                                      ? 'text-primary dark:text-accent translate-x-0.5 -translate-y-0.5'
                                      : 'text-muted/40'
                                  }`}
                                  aria-hidden="true"
                                />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Subtle Keyboard Hints Footer (Desktop) */}
                  <div className="hidden sm:flex items-center justify-between px-5 py-2.5 border-t border-border/70 bg-body/50 text-[11px] text-muted">
                    <div className="flex items-center gap-4">
                      <span className="inline-flex items-center gap-1.5">
                        <kbd className="px-1.5 py-0.5 rounded bg-card text-content font-bold text-[10px] shadow-xs">
                          ↑↓
                        </kbd>
                        <span>{t('search.hint_navigate', 'Tanlash')}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <kbd className="px-1.5 py-0.5 rounded bg-card text-content font-bold text-[10px] shadow-xs">
                          Enter
                        </kbd>
                        <span>{t('search.hint_open', 'Ochish')}</span>
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5">
                      <kbd className="px-1.5 py-0.5 rounded bg-card text-content font-bold text-[10px] shadow-xs">
                        Esc
                      </kbd>
                      <span>{t('search.hint_close', 'Yopish')}</span>
                    </span>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
};
