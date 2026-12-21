import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { HeroSection } from '../components/HeroSection';
import { HeroStats } from '../components/HeroStats';
import { AboutSection } from '../components/AboutSection';
import { MelonsSection } from '../components/MelonsSection';
import { NewsSection } from '../components/NewsSection';
import { GalleryMarqueeSection } from '../components/GalleryMarqueeSection';
import { FestivalVideosSection } from '../components/FestivalVideosSection';
import { SocialSection } from '../components/SocialSection';
import { ContactSection } from '../components/ContactSection';
import { UsefulLinksSection } from '../components/UsefulLinksSection';
import { HomePreloader } from '../components/HomePreloader';

const CORE_STATIC_IMAGES = [
  '/media/logo.png',
  '/media/hero-elder.png',
  '/media/hero-cloud.png?v=2',
  '/media/about1.jpg',
  '/media/about2.jpg',
];

const PER_IMAGE_TIMEOUT_MS = 3500;
const GLOBAL_SAFETY_TIMEOUT_MS = 7000;

const preloadImageUrl = (src) =>
  new Promise((resolve) => {
    if (!src) {
      resolve();
      return;
    }
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(finish, PER_IMAGE_TIMEOUT_MS);
    const img = new Image();
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {}).finally(finish);
      } else {
        finish();
      }
    };
    img.onerror = finish;
    img.src = src;
    if (img.complete && img.naturalWidth > 0) {
      finish();
    }
  });

const preloadBatch = (urls, onProgress, isCancelled) => {
  const uniqueUrls = [...new Set((urls || []).filter(Boolean))];
  if (uniqueUrls.length === 0) {
    if (!isCancelled()) onProgress(100);
    return Promise.resolve();
  }
  let doneCount = 0;
  return Promise.all(
    uniqueUrls.map((url) =>
      preloadImageUrl(url).then(() => {
        doneCount += 1;
        if (!isCancelled()) {
          onProgress(Math.round((doneCount / uniqueUrls.length) * 100));
        }
      })
    )
  );
};

// Persists across in-app route changes, resets automatically on full browser refresh
let hasShownInitialPreloader = false;

export const HomePage = () => {
  const location = useLocation();
  const runKey = location.key || 'initial';

  const [showPreloader, setShowPreloader] = useState(
    () => !hasShownInitialPreloader
  );
  const [heroRevealed, setHeroRevealed] = useState(
    () => hasShownInitialPreloader
  );
  const [staticProgress, setStaticProgress] = useState(0);
  const [newsApiDone, setNewsApiDone] = useState(false);
  const [newsImgProgress, setNewsImgProgress] = useState(0);
  const [galleryApiDone, setGalleryApiDone] = useState(false);
  const [galleryImgProgress, setGalleryImgProgress] = useState(0);
  const [forceReady, setForceReady] = useState(false);

  const activeRunRef = useRef(runKey);
  activeRunRef.current = runKey;

  // Show preloader only on first load / full page refresh (skip when returning from inner routes)
  useEffect(() => {
    let cancelled = false;
    const isCancelled = () => cancelled || activeRunRef.current !== runKey;

    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    if (hasShownInitialPreloader) {
      setShowPreloader(false);
      setHeroRevealed(true);
      return undefined;
    }

    setShowPreloader(true);
    setHeroRevealed(false);
    setStaticProgress(0);
    setNewsApiDone(false);
    setNewsImgProgress(0);
    setGalleryApiDone(false);
    setGalleryImgProgress(0);
    setForceReady(false);

    preloadBatch(CORE_STATIC_IMAGES, setStaticProgress, isCancelled);

    // Safety fallback so slow/offline networks never trap the user on the preloader
    const safetyTimer = setTimeout(() => {
      if (!isCancelled()) {
        setForceReady(true);
      }
    }, GLOBAL_SAFETY_TIMEOUT_MS);

    return () => {
      cancelled = true;
      clearTimeout(safetyTimer);
    };
  }, [runKey]);

  const handleNewsLoaded = useCallback(
    (imageUrls) => {
      const capturedRun = runKey;
      const isCancelled = () => activeRunRef.current !== capturedRun;
      if (isCancelled()) return;

      setNewsApiDone(true);
      preloadBatch(imageUrls, setNewsImgProgress, isCancelled);
    },
    [runKey]
  );

  const handleGalleryLoaded = useCallback(
    (imageUrls) => {
      const capturedRun = runKey;
      const isCancelled = () => activeRunRef.current !== capturedRun;
      if (isCancelled()) return;

      setGalleryApiDone(true);
      preloadBatch(imageUrls, setGalleryImgProgress, isCancelled);
    },
    [runKey]
  );

  const targetProgress = useMemo(() => {
    if (forceReady) return 100;
    const staticPart = staticProgress * 0.3; // 30%
    const newsPart = (newsApiDone ? 20 : 0) + newsImgProgress * 0.15; // 35%
    const galleryPart = (galleryApiDone ? 20 : 0) + galleryImgProgress * 0.15; // 35%
    return Math.min(100, Math.round(staticPart + newsPart + galleryPart));
  }, [
    forceReady,
    staticProgress,
    newsApiDone,
    newsImgProgress,
    galleryApiDone,
    galleryImgProgress,
  ]);

  const isReady =
    forceReady ||
    (staticProgress >= 100 &&
      newsApiDone &&
      newsImgProgress >= 100 &&
      galleryApiDone &&
      galleryImgProgress >= 100);

  return (
    <div className="flex-1 flex flex-col">
      {showPreloader && (
        <HomePreloader
          key={runKey}
          targetProgress={targetProgress}
          isReady={isReady}
          onRevealStart={() => setHeroRevealed(true)}
          onFinished={() => {
            hasShownInitialPreloader = true;
            setHeroRevealed(true);
            setShowPreloader(false);
          }}
        />
      )}

      <HeroSection key={`hero-${runKey}`} startAnimation={heroRevealed} />
      <HeroStats key={`stats-${runKey}`} startAnimation={heroRevealed} />
      <AboutSection />
      <MelonsSection />
      <NewsSection key={`news-${runKey}`} onInitialLoad={handleNewsLoaded} />
      <GalleryMarqueeSection
        key={`gallery-${runKey}`}
        onInitialLoad={handleGalleryLoaded}
      />
      <FestivalVideosSection />
      <SocialSection />
      <ContactSection />
      <UsefulLinksSection />
    </div>
  );
};
