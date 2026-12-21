import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Eye,
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  fetchNews,
  formatNewsDate,
  getLocalizedNewsContent,
} from '../services/api';
import { GirihPattern, TitleOrnament } from './DecorativePattern';
import { ErrorRetryState } from './ErrorRetryState';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

const FALLBACK_IMG = '/media/about1.jpg';

const NewsSkeleton = () => (
  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch animate-pulse">
    {/* Featured full-bleed cover skeleton */}
    <div className="lg:col-span-7 min-h-[380px] sm:min-h-[450px] lg:min-h-[500px] rounded-[28px] bg-border/40 relative overflow-hidden">
      <div className="absolute inset-x-6 bottom-6 space-y-3">
        <div className="h-6 w-4/5 rounded-lg bg-border/60" />
        <div className="h-6 w-3/5 rounded-lg bg-border/50" />
        <div className="h-3.5 w-2/3 rounded bg-border/45 pt-1" />
      </div>
    </div>

    {/* Right open editorial list skeleton */}
    <div className="lg:col-span-5 flex flex-col justify-between divide-y divide-content/10 dark:divide-white/10">
      {[0, 1, 2].map((idx) => (
        <div
          key={idx}
          className="py-5 first:pt-1 last:pb-1 flex gap-4 items-center"
        >
          <div className="w-28 h-24 sm:w-36 sm:h-[104px] lg:w-32 lg:h-[96px] xl:w-36 xl:h-[108px] rounded-2xl bg-border/40 shrink-0" />
          <div className="flex-1 space-y-2.5">
            <div className="h-3 w-28 rounded bg-border/35" />
            <div className="h-4 w-full rounded bg-border/50" />
            <div className="h-3.5 w-4/5 rounded bg-border/40" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const NewsSection = ({ onInitialLoad }) => {
  const { t, i18n } = useTranslation();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const onInitialLoadRef = useRef(onInitialLoad);
  onInitialLoadRef.current = onInitialLoad;

  const loadNews = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      let loadedImages = [];
      try {
        const data = await fetchNews({
          lang: i18n.language,
          page: 1,
          limit: 4,
          signal,
        });
        const nextItems = Array.isArray(data?.items) ? data.items : [];
        setItems(nextItems);
        loadedImages = nextItems.map((item) => item?.image).filter(Boolean);
      } catch (err) {
        if (err?.name === 'AbortError') return;
        setError(err || new Error('Failed to load news'));
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
          onInitialLoadRef.current?.(loadedImages);
        }
      }
    },
    // Items returned by backend already include all 7 language blocks, so initial fetch + retry suffices
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [retryCount]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadNews(controller.signal);
    return () => controller.abort();
  }, [loadNews]);

  const featured = items[0];
  const secondary = items.slice(1, 4);

  return (
    <section
      id="news"
      className="relative py-16 sm:py-24 bg-surface/40 text-content overflow-hidden"
    >
      {/* Subtle top divider */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0"
        aria-hidden="true"
      >
        <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      {/* Tasteful Khiva ornament accent (top-right, clear of MelonsSection & Footer ornaments) */}
      <GirihPattern
        id="news-girih-tr"
        className="absolute -top-20 -right-20 w-[380px] h-[380px] opacity-[0.12] dark:opacity-[0.30]"
      />

      {/* Soft ambient glows */}
      <div
        className="pointer-events-none absolute top-1/3 left-0 w-96 h-96 bg-primary/10 rounded-full blur-[150px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 right-1/4 w-80 h-80 bg-accent/10 rounded-full blur-[130px]"
        aria-hidden="true"
      />

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Section Header */}
        <motion.div
          className="text-center max-w-3xl mx-auto mb-12 sm:mb-14 space-y-3"
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
        >
          <div className="inline-flex items-center justify-center gap-3 sm:gap-4">
            <TitleOrnament
              side="left"
              className="w-16 sm:w-28 lg:w-32 h-5 sm:h-6 lg:h-7 text-primary/80 dark:text-accent/85"
            />
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-content leading-tight">
              {t('ui.latest_news', 'Latest News')}
            </h2>
            <TitleOrnament
              side="right"
              className="w-16 sm:w-28 lg:w-32 h-5 sm:h-6 lg:h-7 text-primary/80 dark:text-accent/85"
            />
          </div>

          <p className="text-sm sm:text-base lg:text-lg text-muted leading-relaxed font-normal max-w-2xl mx-auto">
            {t(
              'section.news_subtitle',
              'Official updates, cultural highlights, and stories from the Khiva Melon Festival.'
            )}
          </p>
        </motion.div>

        {/* Loading State */}
        {loading && <NewsSkeleton />}

        {/* Error State */}
        {!loading && error && (
          <ErrorRetryState
            error={error}
            onRetry={() => setRetryCount((c) => c + 1)}
          />
        )}

        {/* Live News Editorial Magazine Layout */}
        {!loading && !error && featured && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              {/* Left (7 cols): Full-Bleed Editorial Cover Story */}
              {(() => {
                const { title, excerpt } = getLocalizedNewsContent(
                  featured,
                  i18n.language
                );
                const imageSrc = featured.images?.[0] || FALLBACK_IMG;
                const formattedDate = formatNewsDate(
                  featured.published_date,
                  i18n.language
                );

                return (
                  <motion.article
                    variants={fadeUp}
                    custom={0.05}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    className="lg:col-span-7 flex"
                  >
                    <Link
                      to={`/news/${featured.id}`}
                      state={{ article: featured }}
                      className="group relative w-full min-h-[380px] sm:min-h-[450px] lg:min-h-[500px] rounded-[28px] overflow-hidden bg-[#14120D] shadow-lg shadow-black/10 dark:shadow-black/45 hover:shadow-2xl hover:shadow-black/15 transition-shadow duration-500 flex flex-col justify-between focus-ring"
                    >
                      {/* Full-Bleed Cover Image */}
                      <img
                        src={imageSrc}
                        alt={title}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_IMG;
                        }}
                        className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />

                      {/* Multi-Stop Editorial Dark Scrim for High-Contrast Typography */}
                      <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#100D08]/95 via-[#100D08]/45 to-black/15 transition-opacity duration-500 group-hover:opacity-95"
                        aria-hidden="true"
                      />

                      {/* Top Bar: Meta Pills & Circular Corner Arrow */}
                      <div className="relative z-10 p-5 sm:p-6 flex items-start justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          {formattedDate && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-[11px] sm:text-xs font-semibold text-white">
                              <CalendarDays
                                className="w-3.5 h-3.5 text-accent shrink-0"
                                aria-hidden="true"
                              />
                              <span>{formattedDate}</span>
                            </span>
                          )}
                          {typeof featured.views === 'number' && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-[11px] sm:text-xs font-semibold text-white tabular-nums">
                              <Eye
                                className="w-3.5 h-3.5 text-accent shrink-0"
                                aria-hidden="true"
                              />
                              <span>{featured.views}</span>
                            </span>
                          )}
                        </div>

                        <span
                          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shrink-0 transition-all duration-300 group-hover:bg-accent group-hover:border-accent group-hover:text-[#14180F] group-hover:scale-105"
                          aria-hidden="true"
                        >
                          <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
                        </span>
                      </div>

                      {/* Bottom Content Overlay */}
                      <div className="relative z-10 p-5 sm:p-7 lg:p-8 space-y-3">
                        <h3 className="text-lg sm:text-2xl xl:text-[26px] font-extrabold text-white tracking-[-0.01em] leading-[1.22] line-clamp-2 drop-shadow-sm">
                          {title}
                        </h3>

                        {excerpt && (
                          <p className="text-xs sm:text-sm text-white/80 leading-relaxed line-clamp-2 max-w-2xl">
                            {excerpt}
                          </p>
                        )}

                        <div className="pt-1.5 inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-accent">
                          <span>{t('ui.read_more', 'Read more')}</span>
                          <ArrowRight
                            className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    </Link>
                  </motion.article>
                );
              })()}

              {/* Right (5 cols): Open Editorial List with Hairline Dividers (No Heavy Boxes) */}
              <div className="lg:col-span-5 flex flex-col justify-between divide-y divide-content/10 dark:divide-white/10">
                {secondary.map((item, idx) => {
                  const { title, excerpt } = getLocalizedNewsContent(
                    item,
                    i18n.language
                  );
                  const imageSrc = item.images?.[0] || FALLBACK_IMG;
                  const formattedDate = formatNewsDate(
                    item.published_date,
                    i18n.language
                  );

                  return (
                    <motion.article
                      key={item.id}
                      variants={fadeUp}
                      custom={0.08 + idx * 0.06}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true, amount: 0.2 }}
                      className="flex-1 flex py-4 sm:py-5 first:pt-0 last:pb-0"
                    >
                      <Link
                        to={`/news/${item.id}`}
                        state={{ article: item }}
                        className="group w-full flex gap-4 sm:gap-5 items-center rounded-2xl p-2.5 -m-2.5 hover:bg-content/[0.035] dark:hover:bg-white/[0.04] transition-colors duration-300 focus-ring"
                      >
                        {/* Crisp 4:3 Editorial Thumbnail */}
                        <div className="w-28 h-24 sm:w-36 sm:h-[104px] lg:w-32 lg:h-[96px] xl:w-36 xl:h-[108px] rounded-2xl overflow-hidden bg-body shrink-0 relative shadow-sm shadow-black/5">
                          <img
                            src={imageSrc}
                            alt={title}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = FALLBACK_IMG;
                            }}
                            className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                        </div>

                        {/* Clean Editorial Copy & Uniform Gold Metadata */}
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] sm:text-xs font-medium text-muted">
                              {formattedDate && (
                                <span className="inline-flex items-center gap-1.5">
                                  <CalendarDays
                                    className="w-3.5 h-3.5 text-[#B87D14] dark:text-accent shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>{formattedDate}</span>
                                </span>
                              )}
                              {typeof item.views === 'number' && (
                                <span className="inline-flex items-center gap-1.5 tabular-nums">
                                  <Eye
                                    className="w-3.5 h-3.5 text-[#B87D14] dark:text-accent shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>{item.views}</span>
                                </span>
                              )}
                            </div>

                            <ArrowUpRight
                              className="w-4 h-4 text-muted/60 group-hover:text-[#B87D14] dark:group-hover:text-accent shrink-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </div>

                          <h3 className="text-sm sm:text-[15px] font-extrabold text-content group-hover:text-[#B87D14] dark:group-hover:text-accent tracking-[-0.01em] leading-snug line-clamp-2 transition-colors">
                            {title}
                          </h3>

                          {excerpt && (
                            <p className="text-xs sm:text-[13px] text-muted leading-relaxed line-clamp-2">
                              {excerpt}
                            </p>
                          )}
                        </div>
                      </Link>
                    </motion.article>
                  );
                })}
              </div>
            </div>

            {/* Bottom "All News" CTA */}
            <motion.div
              variants={fadeUp}
              custom={0.22}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              className="mt-10 sm:mt-12 text-center"
            >
              <Link
                to="/news"
                className="group inline-flex items-center gap-3 pr-5 pl-2 py-2 rounded-full bg-card border border-border hover:border-accent/60 shadow-sm hover:shadow-md transition-all focus-ring"
              >
                <span className="w-9 h-9 rounded-full flex items-center justify-center bg-accent/15 text-[#B87D14] dark:text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-all duration-200">
                  <ArrowRight
                    className="w-4 h-4 stroke-[2.2] transition-transform duration-300 ease-out group-hover:-rotate-45"
                    aria-hidden="true"
                  />
                </span>
                <span className="text-sm font-bold text-content group-hover:text-[#B87D14] dark:group-hover:text-accent transition-colors">
                  {t('ui.all_news', 'All News')}
                </span>
              </Link>
            </motion.div>
          </>
        )}
      </div>
    </section>
  );
};
