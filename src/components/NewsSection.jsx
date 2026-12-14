import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  Eye,
  RefreshCw,
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  fetchNews,
  formatNewsDate,
  getLocalizedNewsContent,
} from '../services/api';
import { GirihPattern, TitleOrnament } from './DecorativePattern';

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
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6 items-stretch animate-pulse">
    <div className="rounded-3xl bg-card shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] overflow-hidden flex flex-col">
      <div className="aspect-video w-full bg-border/40" />
      <div className="p-5 sm:p-6 space-y-3 flex-1">
        <div className="h-5 w-4/5 rounded-lg bg-border/50" />
        <div className="h-5 w-3/5 rounded-lg bg-border/40" />
        <div className="space-y-2 pt-1">
          <div className="h-3.5 w-full rounded bg-border/40" />
          <div className="h-3.5 w-4/5 rounded bg-border/35" />
        </div>
      </div>
    </div>

    <div className="flex flex-col gap-3.5 justify-between">
      {[0, 1, 2].map((idx) => (
        <div
          key={idx}
          className="flex-1 rounded-2xl bg-card shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)] p-2.5 sm:p-3 flex gap-3.5 sm:gap-4 items-center"
        >
          <div className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 xl:w-[136px] xl:h-[136px] aspect-square rounded-xl bg-border/40 shrink-0" />
          <div className="flex-1 pr-2 space-y-2">
            <div className="h-3 w-24 rounded bg-border/35" />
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
        setError(err?.message || 'Failed to load news');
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
          <div className="max-w-lg mx-auto rounded-3xl bg-card p-8 text-center space-y-4 shadow-[0_4px_24px_-6px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_28px_-6px_rgba(0,0,0,0.45)]">
            <p className="text-sm sm:text-base text-muted">
              {t('ui.news_error', 'Unable to load latest news right now.')}
            </p>
            <button
              type="button"
              onClick={() => setRetryCount((c) => c + 1)}
              className="button-primary gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm focus-ring"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>{t('ui.retry', 'Try again')}</span>
            </button>
          </div>
        )}

        {/* Live News Editorial Grid */}
        {!loading && !error && featured && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6 items-stretch">
              {/* Left (50%): Featured Lead Story with 16:9 Cover Image */}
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
                    className="flex"
                  >
                    <Link
                      to={`/news/${featured.id}`}
                      state={{ article: featured }}
                      className="group w-full rounded-3xl overflow-hidden bg-card/95 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col focus-ring"
                    >
                      {/* 16:9 Featured Cover Image */}
                      <div className="relative aspect-video w-full overflow-hidden bg-body shrink-0">
                        <img
                          src={imageSrc}
                          alt={title}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = FALLBACK_IMG;
                          }}
                          className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                        />
                        <div
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent"
                          aria-hidden="true"
                        />

                        {/* Floating Date & Views Badges */}
                        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex flex-wrap items-center gap-2">
                          {formattedDate && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-white">
                              <CalendarDays
                                className="w-3.5 h-3.5 text-accent shrink-0"
                                aria-hidden="true"
                              />
                              <span>{formattedDate}</span>
                            </span>
                          )}
                          {typeof featured.views === 'number' && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-white tabular-nums">
                              <Eye
                                className="w-3.5 h-3.5 text-accent shrink-0"
                                aria-hidden="true"
                              />
                              <span>{featured.views}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Featured Content */}
                      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                        <div className="space-y-2">
                          <h3 className="text-base sm:text-lg font-extrabold text-content group-hover:text-primary dark:group-hover:text-accent leading-snug line-clamp-2 transition-colors">
                            {title}
                          </h3>
                          {excerpt && (
                            <p className="text-xs sm:text-sm text-muted leading-relaxed line-clamp-2">
                              {excerpt}
                            </p>
                          )}
                        </div>

                        <div className="pt-1 inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#B87D14] dark:text-accent">
                          <span>{t('ui.read_more', 'Read more')}</span>
                          <ArrowRight
                            className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    </Link>
                  </motion.article>
                );
              })()}

              {/* Right (55%): 3 Compact Editorial News Cards with 1:1 Square Images */}
              <div className="flex flex-col gap-3.5 justify-between">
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
                      className="flex-1 flex"
                    >
                      <Link
                        to={`/news/${item.id}`}
                        state={{ article: item }}
                        className="group w-full rounded-2xl bg-card/95 p-2.5 sm:p-3 flex gap-3.5 sm:gap-4 items-center shadow-sm hover:shadow-md transition-all duration-300 focus-ring"
                      >
                        {/* Exact 1:1 Square Cover Thumbnail */}
                        <div className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 xl:w-[136px] xl:h-[136px] aspect-square rounded-xl overflow-hidden bg-body shrink-0 relative">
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

                        {/* Text & Meta */}
                        <div className="min-w-0 flex-1 pr-1 sm:pr-2 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] sm:text-xs font-medium text-muted">
                            {formattedDate && (
                              <span className="inline-flex items-center gap-1">
                                <CalendarDays
                                  className="w-3.5 h-3.5 text-[#B87D14] dark:text-accent shrink-0"
                                  aria-hidden="true"
                                />
                                <span>{formattedDate}</span>
                              </span>
                            )}
                            {typeof item.views === 'number' && (
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Eye
                                  className="w-3.5 h-3.5 text-primary shrink-0"
                                  aria-hidden="true"
                                />
                                <span>{item.views}</span>
                              </span>
                            )}
                          </div>

                          <h3 className="text-sm sm:text-[15px] font-bold text-content group-hover:text-primary dark:group-hover:text-accent leading-snug line-clamp-2 transition-colors">
                            {title}
                          </h3>

                          {excerpt && (
                            <div className="hidden sm:block">
                              <p className="text-xs text-muted leading-relaxed line-clamp-2">
                                {excerpt}
                              </p>
                            </div>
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
                <span className="w-9 h-9 rounded-full flex items-center justify-center bg-accent/15 border border-accent/35 text-[#B87D14] dark:text-accent group-hover:bg-accent group-hover:border-accent group-hover:text-accent-foreground transition-all duration-200">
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
