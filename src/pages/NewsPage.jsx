import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Expand,
  Eye,
  Newspaper,
  RefreshCw,
  Search,
  Share2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  fetchNews,
  fetchNewsById,
  formatNewsDate,
  getLocalizedNewsContent,
  sanitizeNewsHtml,
} from '../services/api';
import {
  GirihPattern,
  KhivaTilePattern,
  TitleOrnament,
} from '../components/DecorativePattern';
import { ShareModal } from '../components/ShareModal';

const PAGE_SIZE = 10;
const FALLBACK_IMG = '/media/about1.jpg';
const BASE_YEARS = ['2025', '2024'];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

const getPaginationRange = (current, total) => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);

  if (left > 2) pages.push('ellipsis-left');
  for (let p = left; p <= right; p += 1) {
    pages.push(p);
  }
  if (right < total - 1) pages.push('ellipsis-right');
  pages.push(total);
  return pages;
};

const NewsPageBackground = ({ prefix }) => (
  <div
    className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
    aria-hidden="true"
  >
    <KhivaTilePattern
      id={`${prefix}-tile-full`}
      fullBleed
      className="absolute inset-0 w-full h-full text-primary dark:text-accent opacity-[0.045] dark:opacity-[0.06]"
    />
    <GirihPattern
      id={`${prefix}-girih-1`}
      className="absolute -top-16 -right-24 w-[420px] h-[420px] opacity-[0.17] dark:opacity-[0.34]"
    />
    <KhivaTilePattern
      id={`${prefix}-tile-1`}
      className="absolute top-[18%] -left-24 w-[360px] h-[360px] text-primary dark:text-accent opacity-[0.15] dark:opacity-[0.22]"
    />
    <GirihPattern
      id={`${prefix}-girih-2`}
      className="absolute top-[55%] -right-24 w-[420px] h-[420px] opacity-[0.15] dark:opacity-[0.32]"
    />
    <GirihPattern
      id={`${prefix}-girih-3`}
      className="absolute -bottom-24 -left-20 w-[380px] h-[380px] opacity-[0.15] dark:opacity-[0.30]"
    />
    <div className="absolute top-[22%] left-1/2 -translate-x-1/2 w-[500px] h-[420px] bg-accent/10 dark:bg-accent/[0.05] rounded-full blur-[150px]" />
  </div>
);

const NewsListSkeleton = () => (
  <div className="space-y-7 animate-pulse" aria-hidden="true">
    {/* Compact Featured Skeleton */}
    <div className="rounded-2xl bg-card shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 lg:h-[290px]">
      <div className="lg:col-span-6 h-52 sm:h-64 lg:h-full bg-border/40" />
      <div className="lg:col-span-6 p-6 sm:p-7 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="h-4 w-32 rounded-full bg-border/50" />
          <div className="h-6 w-full rounded-lg bg-border/50" />
          <div className="h-6 w-4/5 rounded-lg bg-border/40" />
          <div className="space-y-2 pt-1">
            <div className="h-3.5 w-full rounded bg-border/35" />
            <div className="h-3.5 w-5/6 rounded bg-border/35" />
          </div>
        </div>
        <div className="h-5 w-28 rounded bg-border/45" />
      </div>
    </div>

    {/* 3-Column Grid Skeleton */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
      {[0, 1, 2, 3, 4, 5].map((idx) => (
        <div
          key={idx}
          className="rounded-2xl bg-card shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] overflow-hidden flex flex-col"
        >
          <div className="aspect-[16/10] w-full bg-border/40" />
          <div className="p-5 space-y-3">
            <div className="h-3 w-28 rounded bg-border/40" />
            <div className="h-5 w-full rounded bg-border/50" />
            <div className="h-5 w-3/4 rounded bg-border/40" />
            <div className="h-3.5 w-full rounded bg-border/35" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const NewsCard = ({ item, index, lang, t }) => {
  const { title, excerpt } = getLocalizedNewsContent(item, lang);
  const imageSrc = item.images?.[0] || FALLBACK_IMG;
  const formattedDate = formatNewsDate(item.published_date, lang);

  return (
    <motion.article
      variants={fadeUp}
      custom={Math.min(index * 0.04, 0.25)}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      className="flex"
    >
      <Link
        to={`/news/${item.id}`}
        state={{ article: item }}
        className="group w-full rounded-2xl overflow-hidden bg-card shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] hover:shadow-[0_14px_34px_-10px_rgba(0,0,0,0.12)] dark:hover:shadow-[0_16px_38px_-8px_rgba(0,0,0,0.65)] transition-shadow duration-300 flex flex-col focus-ring"
      >
        {/* Clean Unobstructed Cover Photo */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-body shrink-0">
          <img
            src={imageSrc}
            alt={title}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_IMG;
            }}
            className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
        </div>

        {/* Clean Airy Editorial Copy */}
        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            {/* Subtle Metadata Row */}
            <div className="flex items-center justify-between gap-2 text-xs text-muted">
              {formattedDate ? (
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <CalendarDays
                    className="w-3.5 h-3.5 text-primary/80 dark:text-accent/85 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{formattedDate}</span>
                </span>
              ) : (
                <span />
              )}

              {typeof item.views === 'number' && (
                <span className="inline-flex items-center gap-1 tabular-nums text-muted/80">
                  <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{item.views}</span>
                </span>
              )}
            </div>

            <h3 className="text-[16px] sm:text-[17px] font-bold text-content group-hover:text-primary dark:group-hover:text-accent leading-snug line-clamp-2 transition-colors">
              {title}
            </h3>

            {excerpt && (
              <p className="text-xs sm:text-sm text-muted leading-relaxed line-clamp-2">
                {excerpt}
              </p>
            )}
          </div>

          <div className="pt-1">
            <span className="inline-flex items-center gap-2 pl-3.5 pr-1.5 py-1.5 rounded-full bg-body border border-border group-hover:bg-accent group-hover:border-accent text-xs font-bold text-content group-hover:text-accent-foreground transition-all duration-200 w-fit">
              <span>{t('ui.read_more', 'Read more')}</span>
              <span
                className="w-6 h-6 rounded-full bg-accent/20 text-[#B87D14] dark:text-accent group-hover:bg-black/10 group-hover:text-accent-foreground flex items-center justify-center transition-colors"
                aria-hidden="true"
              >
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 ease-out group-hover:-rotate-45" />
              </span>
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
};

export const NewsPage = () => {
  const { t, i18n } = useTranslation();
  const listTopRef = useRef(null);

  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [serverPageSize, setServerPageSize] = useState(PAGE_SIZE);
  const [isServerPaginated, setIsServerPaginated] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedYear, setSelectedYear] = useState('all');
  const [availableYears, setAvailableYears] = useState(BASE_YEARS);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryToken, setRetryToken] = useState(0);

  const isSearching = searchQuery.trim().length > 0;

  // Send clean GET /api/{lang}/news?year=2025 & ?year=2024 for "All years",
  // or GET /api/{lang}/news?year=YYYY for a single selected year (no `limit` param).
  const loadNewsList = useCallback(
    async (yearFilter, signal) => {
      setLoading(true);
      setError(null);
      try {
        if (yearFilter === 'all') {
          const settled = await Promise.allSettled(
            BASE_YEARS.map((y) => fetchNews({ lang: i18n.language, year: y, signal }))
          );

          const byId = new Map();
          let hadSuccess = false;
          let lastError = null;

          settled.forEach((res) => {
            if (res.status === 'fulfilled') {
              hadSuccess = true;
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
            } else if (res.reason?.name !== 'AbortError') {
              lastError = res.reason;
            }
          });

          if (!hadSuccess) {
            throw lastError || new Error('Failed to load news');
          }

          const merged = Array.from(byId.values()).sort((a, b) => {
            const timeA = a.published_date ? new Date(a.published_date).getTime() : 0;
            const timeB = b.published_date ? new Date(b.published_date).getTime() : 0;
            if (timeB !== timeA) return timeB - timeA;
            return Number(b.id || 0) - Number(a.id || 0);
          });

          setItems(merged);
          setTotalCount(merged.length);
          setIsServerPaginated(false);
          setServerPageSize(PAGE_SIZE);
        } else {
          const data = await fetchNews({
            lang: i18n.language,
            year: yearFilter,
            signal,
          });
          const list = Array.isArray(data?.items)
            ? data.items
            : Array.isArray(data)
              ? data
              : [];
          setItems(list);
          setTotalCount(list.length);
          setIsServerPaginated(false);
          setServerPageSize(PAGE_SIZE);
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
        setError(err?.message || 'Failed to load news');
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [i18n.language]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadNewsList(selectedYear, controller.signal);
    return () => controller.abort();
  }, [selectedYear, retryToken, loadNewsList]);

  // Apply search filter cleanly on loaded list
  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      const { title, excerpt } = getLocalizedNewsContent(item, i18n.language);
      return (
        title.toLowerCase().includes(q) || excerpt.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, i18n.language]);

  const totalPages = useMemo(() => {
    if (isSearching) return 1;
    if (isServerPaginated) {
      return Math.max(1, Math.ceil(totalCount / Math.max(1, serverPageSize)));
    }
    return Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  }, [isSearching, isServerPaginated, totalCount, serverPageSize, filteredItems.length]);

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const pageItems = useMemo(() => {
    if (isServerPaginated || isSearching) return filteredItems;
    const start = (safeCurrentPage - 1) * PAGE_SIZE;
    return filteredItems.slice(start, start + PAGE_SIZE);
  }, [filteredItems, safeCurrentPage, isServerPaginated, isSearching]);

  const paginationItems = useMemo(
    () => getPaginationRange(safeCurrentPage, totalPages),
    [safeCurrentPage, totalPages]
  );

  const showFeatured = !isSearching && safeCurrentPage === 1 && pageItems.length > 0;
  const featuredArticle = showFeatured ? pageItems[0] : null;
  const gridArticles = showFeatured ? pageItems.slice(1) : pageItems;

  const handleSelectYear = (year) => {
    if (year === selectedYear) return;
    setSelectedYear(year);
    setCurrentPage(1);
  };

  const handleSelectPage = (targetPage) => {
    if (targetPage < 1 || targetPage > totalPages || targetPage === safeCurrentPage) {
      return;
    }
    setCurrentPage(targetPage);
    listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleResetFilters = () => {
    setSelectedYear('all');
    setSearchQuery('');
    setCurrentPage(1);
  };

  return (
    <div className="relative overflow-hidden min-h-[75vh]">
      <NewsPageBackground prefix="news-list" />

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-20 space-y-8 sm:space-y-10 relative z-10">
        {/* Clean Page Header (matching AboutPage & GalleryPage) */}
        <motion.header
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="text-center max-w-4xl mx-auto space-y-4"
        >
          <div className="flex items-center justify-center gap-3 sm:gap-4">
            <TitleOrnament
              side="left"
              className="w-12 sm:w-24 lg:w-28 h-5 sm:h-6 text-primary/80 dark:text-accent/85 shrink-0"
            />
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-content leading-tight">
              {t('news_page.title', t('navlinks.news'))}
            </h1>
            <TitleOrnament
              side="right"
              className="w-12 sm:w-24 lg:w-28 h-5 sm:h-6 text-primary/80 dark:text-accent/85 shrink-0"
            />
          </div>

          <p className="text-base sm:text-lg text-muted leading-relaxed max-w-2xl mx-auto">
            {t('news_page.subtitle', t('section.news_subtitle'))}
          </p>
        </motion.header>

        {/* Filter & Search Bar */}
        <div
          ref={listTopRef}
          className="scroll-mt-28 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4"
        >
          {/* Year Filter Pills */}
          <div
            role="group"
            aria-label={t('news_page.all_years')}
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              onClick={() => handleSelectYear('all')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer focus-ring ${
                selectedYear === 'all'
                  ? 'bg-accent text-accent-foreground border border-accent shadow-sm'
                  : 'bg-card/90 border border-border/80 text-content/80 hover:border-accent/60 hover:text-content'
              }`}
            >
              {t('news_page.all_years')}
            </button>

            {availableYears.map((year) => {
              const isActive = selectedYear === year;
              return (
                <button
                  key={year}
                  type="button"
                  onClick={() => handleSelectYear(year)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold font-timer tabular-nums transition-all cursor-pointer focus-ring ${
                    isActive
                      ? 'bg-accent text-accent-foreground border border-accent shadow-sm'
                      : 'bg-card/90 border border-border/80 text-content/80 hover:border-accent/60 hover:text-content'
                  }`}
                >
                  {year}
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72 lg:w-80">
            <Search
              className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={t('news_page.search_placeholder')}
              aria-label={t('news_page.search_placeholder')}
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-card/90 border border-border/85 focus:border-accent/70 text-sm text-content placeholder:text-muted/70 shadow-sm outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t('news_page.clear_search')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-body text-muted hover:text-content flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Loading / Error / Empty / News Content */}
        {loading ? (
          <NewsListSkeleton />
        ) : error && items.length === 0 ? (
          <div className="max-w-lg mx-auto rounded-3xl bg-card p-8 sm:p-10 text-center space-y-4 shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)]">
            <div className="w-12 h-12 rounded-2xl bg-urgent/10 text-urgent mx-auto flex items-center justify-center">
              <Newspaper className="w-6 h-6" aria-hidden="true" />
            </div>
            <p className="text-sm sm:text-base text-muted">
              {t('ui.news_error')}
            </p>
            <button
              type="button"
              onClick={() => setRetryToken((c) => c + 1)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-accent hover:bg-accent-hover text-accent-foreground text-sm font-bold transition-colors cursor-pointer focus-ring"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>{t('ui.retry')}</span>
            </button>
          </div>
        ) : filteredItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="max-w-md mx-auto py-16 px-4 text-center space-y-5"
          >
            <div className="relative mx-auto w-20 h-20 flex items-center justify-center">
              <span
                className="absolute inset-0 rounded-full bg-accent/15 blur-md"
                aria-hidden="true"
              />
              <span className="relative w-16 h-16 rounded-full bg-accent/15 border border-accent/35 text-[#B87D14] dark:text-accent flex items-center justify-center">
                <Newspaper className="w-7 h-7 stroke-[1.75]" aria-hidden="true" />
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-extrabold text-content tracking-tight">
                {t('news_page.empty_title')}
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                {t('news_page.empty_desc')}
              </p>
            </div>

            {(selectedYear !== 'all' || searchQuery) && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-accent hover:bg-accent-hover text-accent-foreground text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer focus-ring"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('news_page.reset_filters')}</span>
                </button>
              </div>
            )}
          </motion.div>
        ) : (
          <div className="space-y-8">
            {/* Compact Featured Lead Story Card (Page 1, non-search) */}
            {featuredArticle && (() => {
              const { title, excerpt } = getLocalizedNewsContent(
                featuredArticle,
                i18n.language
              );
              const imageSrc = featuredArticle.images?.[0] || FALLBACK_IMG;
              const formattedDate = formatNewsDate(
                featuredArticle.published_date,
                i18n.language
              );

              return (
                <motion.article
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                >
                  <Link
                    to={`/news/${featuredArticle.id}`}
                    state={{ article: featuredArticle }}
                    className="group grid grid-cols-1 lg:grid-cols-12 lg:h-[290px] rounded-2xl overflow-hidden bg-card shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] hover:shadow-[0_14px_34px_-10px_rgba(0,0,0,0.12)] dark:hover:shadow-[0_16px_38px_-8px_rgba(0,0,0,0.65)] transition-shadow duration-300 focus-ring"
                  >
                    {/* Left Image — compact height */}
                    <div className="lg:col-span-6 relative h-52 sm:h-64 lg:h-full overflow-hidden bg-body">
                      <img
                        src={imageSrc}
                        alt={title}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_IMG;
                        }}
                        className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                    </div>

                    {/* Right Editorial Copy */}
                    <div className="lg:col-span-6 p-6 sm:p-7 flex flex-col justify-between gap-4">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-muted">
                          <span className="inline-flex items-center px-3 py-1 rounded-full bg-accent/15 border border-accent/35 text-[#B87D14] dark:text-accent font-extrabold">
                            {t('news_page.featured_badge')}
                          </span>
                          {formattedDate && (
                            <span className="inline-flex items-center gap-1.5">
                              <CalendarDays className="w-3.5 h-3.5 text-primary dark:text-accent" aria-hidden="true" />
                              <span>{formattedDate}</span>
                            </span>
                          )}
                          {typeof featuredArticle.views === 'number' && (
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{featuredArticle.views}</span>
                            </span>
                          )}
                        </div>

                        <h2 className="text-xl sm:text-2xl font-extrabold text-content group-hover:text-primary dark:group-hover:text-accent leading-snug line-clamp-2 transition-colors">
                          {title}
                        </h2>

                        {excerpt && (
                          <p className="text-sm text-muted leading-relaxed line-clamp-3">
                            {excerpt}
                          </p>
                        )}
                      </div>

                      <div className="pt-1">
                        <span className="inline-flex items-center gap-2.5 pl-4 pr-1.5 py-1.5 rounded-full bg-body border border-border group-hover:bg-accent group-hover:border-accent text-xs sm:text-sm font-bold text-content group-hover:text-accent-foreground transition-all duration-200 w-fit">
                          <span>{t('ui.read_more', 'Read more')}</span>
                          <span
                            className="w-7 h-7 rounded-full bg-accent/20 text-[#B87D14] dark:text-accent group-hover:bg-black/10 group-hover:text-accent-foreground flex items-center justify-center transition-colors"
                            aria-hidden="true"
                          >
                            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 ease-out group-hover:-rotate-45" />
                          </span>
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.article>
              );
            })()}

            {/* 3-Column Editorial News Grid */}
            {gridArticles.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {gridArticles.map((item, idx) => (
                  <NewsCard
                    key={item.id}
                    item={item}
                    index={idx}
                    lang={i18n.language}
                    t={t}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Borderless Numbered Pagination (matching GalleryPage) */}
        {!loading && filteredItems.length > 0 && totalPages > 1 && (
          <div className="pt-4 flex justify-center">
            <nav
              aria-label="Pagination"
              className="inline-flex flex-wrap items-center justify-center gap-2"
            >
              <button
                type="button"
                onClick={() => handleSelectPage(safeCurrentPage - 1)}
                disabled={safeCurrentPage <= 1}
                aria-label={t('ui.prev')}
                className="w-10 h-10 rounded-xl bg-card/90 border border-border/80 shadow-sm flex items-center justify-center text-content hover:border-accent/60 hover:bg-card disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer focus-ring"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>

              {paginationItems.map((entry) => {
                if (typeof entry !== 'number') {
                  return (
                    <span
                      key={entry}
                      className="w-8 h-10 flex items-center justify-center text-xs font-bold text-muted select-none"
                      aria-hidden="true"
                    >
                      …
                    </span>
                  );
                }

                const isActive = entry === safeCurrentPage;
                return (
                  <button
                    key={entry}
                    type="button"
                    onClick={() => handleSelectPage(entry)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`min-w-[40px] h-10 px-3 rounded-xl text-xs sm:text-sm font-bold font-timer tabular-nums transition-all cursor-pointer focus-ring ${
                      isActive
                        ? 'bg-accent text-accent-foreground border border-accent shadow-md'
                        : 'bg-card/90 border border-border/80 shadow-sm text-content/85 hover:border-accent/60 hover:bg-card hover:text-content'
                    }`}
                  >
                    {entry}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => handleSelectPage(safeCurrentPage + 1)}
                disabled={safeCurrentPage >= totalPages}
                aria-label={t('ui.next')}
                className="w-10 h-10 rounded-xl bg-card/90 border border-border/80 shadow-sm flex items-center justify-center text-content hover:border-accent/60 hover:bg-card disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer focus-ring"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </nav>
          </div>
        )}
      </div>
    </div>
  );
};

export const NewsDetailPage = () => {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const location = useLocation();

  const initialArticle =
    location.state?.article && String(location.state.article.id) === String(id)
      ? location.state.article
      : null;

  const [article, setArticle] = useState(initialArticle);
  const [loading, setLoading] = useState(!initialArticle);
  const [error, setError] = useState(null);
  const [relatedNews, setRelatedNews] = useState([]);
  const [relatedLoading, setRelatedLoading] = useState(true);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  // Sync article when route ID changes
  useEffect(() => {
    const stateItem =
      location.state?.article && String(location.state.article.id) === String(id)
        ? location.state.article
        : null;

    if (stateItem) {
      setArticle(stateItem);
      setLoading(false);
      setError(null);
    }

    const controller = new AbortController();
    const loadArticle = async () => {
      if (!stateItem) setLoading(true);
      setError(null);
      try {
        const fetched = await fetchNewsById({
          lang: i18n.language,
          id,
          signal: controller.signal,
        });
        setArticle(fetched);
      } catch (err) {
        if (err?.name === 'AbortError') return;
        if (!stateItem) {
          setError(err?.message || 'Article not found');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadArticle();
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Load 3 related latest articles with loading skeleton state
  useEffect(() => {
    const controller = new AbortController();
    setRelatedLoading(true);
    fetchNews({ lang: i18n.language, page: 1, limit: 4, signal: controller.signal })
      .then((data) => {
        const list = Array.isArray(data?.items) ? data.items : [];
        setRelatedNews(list.filter((item) => String(item.id) !== String(id)).slice(0, 3));
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) {
          setRelatedLoading(false);
        }
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const images = useMemo(() => {
    const raw = Array.isArray(article?.images) ? article.images.filter(Boolean) : [];
    return raw.length > 0 ? raw : [FALLBACK_IMG];
  }, [article]);

  // Lightbox keyboard navigation
  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight' && images.length > 1) {
        setLightboxIndex((prev) => (prev + 1) % images.length);
      } else if (e.key === 'ArrowLeft' && images.length > 1) {
        setLightboxIndex((prev) => (prev - 1 + images.length) % images.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxIndex, images.length]);

  const localized = useMemo(
    () => (article ? getLocalizedNewsContent(article, i18n.language) : null),
    [article, i18n.language]
  );

  const sanitizedHtml = useMemo(
    () => (localized?.description ? sanitizeNewsHtml(localized.description) : ''),
    [localized?.description]
  );

  const formattedDate = article
    ? formatNewsDate(article.published_date, i18n.language)
    : '';

  return (
    <>
      <div className="relative overflow-hidden min-h-[75vh]">
        <NewsPageBackground prefix="news-detail" />

        <div className="container max-w-4xl mx-auto px-4 sm:px-6 pt-9 sm:pt-12 pb-20 relative z-10">
          {/* Clean Borderless Back Action — balanced top padding, compact gap below */}
          <div className="mb-3 sm:mb-4">
            <Link
              to="/news"
              className="group inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-muted hover:text-content transition-colors focus-ring rounded"
            >
              <ArrowLeft
                className="w-4 h-4 text-primary dark:text-accent transition-transform duration-200 group-hover:-translate-x-1"
                aria-hidden="true"
              />
              <span>{t('news_page.back_to_news', t('ui.all_news'))}</span>
            </Link>
          </div>

          {loading ? (
            <div className="space-y-6 animate-pulse">
              <div className="h-5 w-44 rounded bg-border/40" />
              <div className="h-10 w-5/6 rounded-lg bg-border/50" />
              <div className="aspect-video w-full rounded-2xl bg-border/40" />
              <div className="space-y-3 pt-2">
                <div className="h-4 w-full rounded bg-border/40" />
                <div className="h-4 w-11/12 rounded bg-border/40" />
                <div className="h-4 w-4/5 rounded bg-border/35" />
              </div>
            </div>
          ) : error || !article ? (
            <div className="max-w-md mx-auto py-16 px-4 text-center space-y-5">
              <span className="mx-auto w-16 h-16 rounded-full bg-accent/15 border border-accent/35 text-[#B87D14] dark:text-accent flex items-center justify-center">
                <Newspaper className="w-7 h-7 stroke-[1.75]" aria-hidden="true" />
              </span>
              <div className="space-y-2">
                <h1 className="text-xl font-extrabold text-content">
                  {t('news_page.not_found_title')}
                </h1>
                <p className="text-sm text-muted leading-relaxed">
                  {t('news_page.not_found_desc')}
                </p>
              </div>
              <Link
                to="/news"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-accent hover:bg-accent-hover text-accent-foreground text-sm font-bold shadow-sm transition-colors focus-ring"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>{t('news_page.back_to_news')}</span>
              </Link>
            </div>
          ) : (
            <motion.article
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="space-y-7"
            >
              {/* Clean Borderless Article Header */}
              <header className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-semibold text-muted">
                    {formattedDate && (
                      <span className="inline-flex items-center gap-1.5 text-content/85">
                        <CalendarDays className="w-4 h-4 text-primary dark:text-accent" aria-hidden="true" />
                        <span>{formattedDate}</span>
                      </span>
                    )}
                    {formattedDate && typeof article.views === 'number' && (
                      <span className="text-content/30" aria-hidden="true">•</span>
                    )}
                    {typeof article.views === 'number' && (
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Eye className="w-4 h-4 text-muted" aria-hidden="true" />
                        <span>{article.views}</span>
                      </span>
                    )}
                  </div>

                  {/* Clean Share Trigger */}
                  <button
                    type="button"
                    onClick={() => setIsShareOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-card/85 hover:bg-card shadow-sm text-xs sm:text-sm font-bold text-primary dark:text-accent transition-all cursor-pointer focus-ring"
                  >
                    <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                    <span>{t('news_page.share')}</span>
                  </button>
                </div>

                <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-content leading-tight tracking-tight">
                  {localized?.title}
                </h1>
              </header>

              {/* Clean Borderless Cover Photograph */}
              <button
                type="button"
                onClick={() => setLightboxIndex(0)}
                className="group relative block w-full aspect-video rounded-2xl overflow-hidden bg-card shadow-md cursor-pointer focus-ring"
                aria-label={localized?.title}
              >
                <img
                  src={images[0]}
                  alt={localized?.title || ''}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = FALLBACK_IMG;
                  }}
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                />
                <span
                  className="pointer-events-none absolute bottom-3.5 right-3.5 w-9 h-9 rounded-full bg-black/55 backdrop-blur-md text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-lg"
                  aria-hidden="true"
                >
                  <Expand className="w-4 h-4" />
                </span>
              </button>

              {/* Clean Article Reading Column */}
              <div className="pt-1 pb-4">
                {sanitizedHtml ? (
                  <div
                    className="news-prose"
                    dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
                  />
                ) : (
                  <p className="news-prose">
                    {localized?.excerpt}
                  </p>
                )}
              </div>

              {/* Extra Article Images Mini-Gallery (if backend returns >1 image) */}
              {images.length > 1 && (
                <div className="pt-4 space-y-4">
                  <h2 className="text-base font-extrabold text-content">
                    {t('news_page.photo_gallery_label')}
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                    {images.map((imgUrl, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        className="group relative aspect-video rounded-xl overflow-hidden bg-card shadow-sm hover:shadow-md cursor-pointer focus-ring"
                      >
                        <img
                          src={imgUrl}
                          alt={`${localized?.title || ''} ${idx + 1}`}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Expand className="w-4 h-4 text-white" aria-hidden="true" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </motion.article>
          )}

          {/* Related Latest News (with skeleton while loading + Homepage-style All News button) */}
          {(relatedLoading || relatedNews.length > 0) && (
            <section className="mt-14 sm:mt-16 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-xl sm:text-2xl font-extrabold text-content">
                  {t('news_page.related_title')}
                </h2>

                <Link
                  to="/news"
                  className="group inline-flex items-center gap-2 pr-3.5 pl-1.5 py-1 rounded-full bg-card border border-border hover:border-accent/60 shadow-sm hover:shadow transition-all focus-ring"
                >
                  <span className="w-7 h-7 rounded-full flex items-center justify-center bg-accent/15 border border-accent/35 text-[#B87D14] dark:text-accent group-hover:bg-accent group-hover:border-accent group-hover:text-accent-foreground transition-all duration-200">
                    <ArrowRight
                      className="w-3.5 h-3.5 stroke-[2.2] transition-transform duration-300 ease-out group-hover:-rotate-45"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="text-xs sm:text-[13px] font-bold text-content group-hover:text-[#B87D14] dark:group-hover:text-accent transition-colors">
                    {t('ui.all_news', 'All News')}
                  </span>
                </Link>
              </div>

              {relatedLoading ? (
                <div
                  className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse"
                  aria-hidden="true"
                >
                  {[0, 1, 2].map((idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl bg-card shadow-sm overflow-hidden flex flex-col"
                    >
                      <div className="aspect-[16/10] w-full bg-border/40" />
                      <div className="p-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="h-3 w-24 rounded bg-border/40" />
                          <div className="h-3 w-12 rounded bg-border/35" />
                        </div>
                        <div className="h-5 w-full rounded bg-border/50" />
                        <div className="h-5 w-3/4 rounded bg-border/40" />
                        <div className="space-y-1.5 pt-0.5">
                          <div className="h-3.5 w-full rounded bg-border/35" />
                          <div className="h-3.5 w-5/6 rounded bg-border/35" />
                        </div>
                        <div className="h-8 w-32 rounded-full bg-border/45 pt-1" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {relatedNews.map((item, idx) => (
                    <NewsCard
                      key={item.id}
                      item={item}
                      index={idx}
                      lang={i18n.language}
                      t={t}
                    />
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </div>

      {/* Share Modal (Centered on Desktop, Bottom Sheet on Mobile) */}
      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        title={localized?.title}
        url={typeof window !== 'undefined' ? window.location.href : ''}
      />

      {/* Article Image Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && images[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-[1000] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={localized?.title || t('news_page.photo_gallery_label')}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label={t('section.close')}
              className="fixed top-4 right-4 sm:top-6 sm:right-6 z-20 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer focus-ring"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            {images.length > 1 && (
              <>
                <div className="fixed top-5 left-5 sm:top-7 sm:left-7 z-20 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-white font-timer text-xs font-bold tabular-nums">
                  {lightboxIndex + 1} / {images.length}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((prev) => (prev - 1 + images.length) % images.length);
                  }}
                  aria-label={t('ui.prev')}
                  className="fixed left-3 sm:left-6 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-accent hover:text-accent-foreground border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer focus-ring"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((prev) => (prev + 1) % images.length);
                  }}
                  aria-label={t('ui.next')}
                  className="fixed right-3 sm:right-6 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-accent hover:text-accent-foreground border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer focus-ring"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </>
            )}

            <motion.div
              key={lightboxIndex}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-[92vw] sm:max-w-5xl max-h-[82vh] rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-black"
            >
              <img
                src={images[lightboxIndex]}
                alt={localized?.title || ''}
                className="max-w-[92vw] sm:max-w-5xl max-h-[82vh] w-auto h-auto object-contain block"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
