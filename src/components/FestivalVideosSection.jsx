import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Play, X, ExternalLink, Film } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { KhivaTilePattern, TitleOrnament } from './DecorativePattern';

const FESTIVAL_VIDEOS = [
  {
    id: 'v1',
    youtubeId: '8q-z_VacdDM',
    year: '2024',
    channel: 'Khiva Official',
    fallbackImg: '/media/about1.jpg',
  },
  {
    id: 'v2',
    youtubeId: 'xIzxCFiHJWE',
    year: '2024',
    channel: 'Khiva Official',
    fallbackImg: '/media/about2.jpg',
  },
  {
    id: 'v3',
    youtubeId: 'oHkm79UwebU',
    year: '2023',
    channel: 'Khiva Official',
    fallbackImg: '/media/about3.jpg',
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

const VideoPosterImage = ({ youtubeId, fallbackImg, alt, className = '' }) => {
  const [stage, setStage] = useState('maxres'); // 'maxres' -> 'hq' -> 'fallback'

  const src =
    stage === 'maxres'
      ? `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`
      : stage === 'hq'
        ? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`
        : fallbackImg;

  // hqdefault is 4:3 with black bars top/bottom, so scale slightly to crop bars cleanly
  const cropFix = stage === 'hq' ? 'scale-[1.35]' : '';

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onLoad={(e) => {
        // YouTube returns a 120x90 grey placeholder when maxresdefault doesn't exist
        if (stage === 'maxres' && e.currentTarget.naturalWidth <= 120) {
          setStage('hq');
        }
      }}
      onError={() => {
        if (stage === 'maxres') setStage('hq');
        else if (stage === 'hq') setStage('fallback');
      }}
      className={`${className} ${cropFix}`}
    />
  );
};

export const FestivalVideosSection = () => {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const [activeVideo, setActiveVideo] = useState(null);

  useEffect(() => {
    if (!activeVideo) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setActiveVideo(null);
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeVideo]);

  return (
    <>
      <section
        id="videos"
        className="relative py-16 sm:py-24 bg-body text-content overflow-hidden"
      >
        {/* Subtle top transition divider from NewsSection */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0"
          aria-hidden="true"
        >
          <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />
        </div>

        {/* Full-bleed Khiva geometric star-tile background with soft vertical fade */}
        <KhivaTilePattern
          id="videos-tile-bg"
          fullBleed
          className="absolute inset-0 w-full h-full text-primary dark:text-accent opacity-[0.08] dark:opacity-[0.09]"
        />

        {/* Soft ambient glows */}
        <div
          className="pointer-events-none absolute top-1/2 right-0 -translate-y-1/2 w-96 h-96 bg-accent/10 rounded-full blur-[150px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-0 left-1/4 w-80 h-80 bg-primary/10 rounded-full blur-[140px]"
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
                {t('section.festival_videos', 'Festival Footage')}
              </h2>
              <TitleOrnament
                side="right"
                className="w-16 sm:w-28 lg:w-32 h-5 sm:h-6 lg:h-7 text-primary/80 dark:text-accent/85"
              />
            </div>

            <p className="text-sm sm:text-base lg:text-lg text-muted leading-relaxed font-normal max-w-2xl mx-auto">
              {t(
                'section.festival_videos_subtitle',
                'Relive the brightest moments, gala concerts, and warm atmosphere of the Khiva Melon Festival.'
              )}
            </p>
          </motion.div>

          {/* 3 Wide 16:9 Video Cards (3 side-by-side on desktop, 3 stacked vertically on mobile) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {FESTIVAL_VIDEOS.map((video, idx) => {
              const title = t(`videos.${video.id}.title`, 'Qovun Sayli');
              const tag = t(`videos.${video.id}.tag`, 'Festival');

              return (
                <motion.article
                  key={video.id}
                  variants={fadeUp}
                  custom={0.06 + idx * 0.08}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                >
                  <button
                    type="button"
                    onClick={() => setActiveVideo(video)}
                    aria-label={title}
                    className="group relative w-full text-left rounded-3xl overflow-hidden border border-border/80 hover:border-accent/65 bg-card shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer focus-ring block"
                  >
                    <div className="relative aspect-video w-full overflow-hidden bg-black">
                      <VideoPosterImage
                        youtubeId={video.youtubeId}
                        fallbackImg={video.fallbackImg}
                        alt={title}
                        className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                      />

                      {/* Rich Cinematic Vignette */}
                      <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/15 group-hover:via-black/40 transition-colors duration-300"
                        aria-hidden="true"
                      />

                      {/* Top Badges: Year + Tag */}
                      <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-[11px] font-bold text-white">
                          <Film className="w-3 h-3 text-accent" aria-hidden="true" />
                          <span>{tag}</span>
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-accent/90 text-accent-foreground text-[11px] font-extrabold tracking-wide shadow-sm">
                          {video.year}
                        </span>
                      </div>

                      {/* Center Custom Golden Play Button */}
                      <div
                        className="absolute inset-0 z-10 flex items-center justify-center"
                        aria-hidden="true"
                      >
                        <span className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-accent/95 text-accent-foreground flex items-center justify-center shadow-xl shadow-black/45 ring-8 ring-accent/25 group-hover:ring-accent/45 group-hover:scale-110 transition-all duration-300">
                          <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-current ml-0.5" />
                        </span>
                      </div>

                      {/* Bottom Title */}
                      <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-5 space-y-2">
                        <h3 className="text-sm sm:text-base font-extrabold text-white leading-snug line-clamp-2 drop-shadow-sm">
                          {title}
                        </h3>
                        <div
                          className="h-[2px] w-8 group-hover:w-14 rounded-full bg-accent transition-all duration-300"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </button>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Cinema YouTube Lightbox Modal */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.1 : 0.22 }}
            onClick={() => setActiveVideo(null)}
            className="fixed inset-0 z-[1100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={t(`videos.${activeVideo.id}.title`, 'Festival Video')}
          >
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl rounded-3xl bg-card border border-border/80 shadow-2xl overflow-hidden"
            >
              {/* Modal Top Bar */}
              <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-border/80 bg-card/95">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="px-2.5 py-0.5 rounded-full bg-accent text-accent-foreground text-[11px] font-extrabold shrink-0">
                    {activeVideo.year}
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-content truncate">
                    {t(`videos.${activeVideo.id}.title`, 'Qovun Sayli')}
                  </h3>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`https://www.youtube.com/watch?v=${activeVideo.youtubeId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-body text-xs font-semibold text-muted hover:text-content hover:border-accent/60 transition-colors focus-ring"
                  >
                    <span>{t('section.watch_on_youtube', 'Watch on YouTube')}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setActiveVideo(null)}
                    className="w-9 h-9 rounded-full border border-border bg-body text-muted hover:text-content hover:border-accent/60 flex items-center justify-center transition-colors cursor-pointer focus-ring"
                    title={t('section.close', 'Close')}
                    aria-label={t('section.close', 'Close')}
                  >
                    <X className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Embedded Autoplay YouTube Player */}
              <div className="relative aspect-video w-full bg-black">
                <iframe
                  key={activeVideo.youtubeId}
                  src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                  title={t(`videos.${activeVideo.id}.title`, 'Festival Video')}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>

              {/* Bottom Quick Switcher between the 3 Festival Videos */}
              <div className="px-4 sm:px-6 py-3 bg-body/60 border-t border-border/80 flex items-center gap-2 overflow-x-auto no-scrollbar">
                {FESTIVAL_VIDEOS.map((item) => {
                  const isCurrent = item.id === activeVideo.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveVideo(item)}
                      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap transition-all cursor-pointer focus-ring shrink-0 ${
                        isCurrent
                          ? 'bg-accent text-accent-foreground border-accent'
                          : 'bg-card text-muted border-border hover:border-accent/60 hover:text-content'
                      }`}
                    >
                      <Play className="w-3 h-3 fill-current shrink-0" aria-hidden="true" />
                      <span>
                        {item.year} • {t(`videos.${item.id}.tag`, 'Festival')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
