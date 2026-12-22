import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  Play,
  Pause,
  Volume2,
  Volume1,
  VolumeX,
  Maximize,
  Minimize,
  Languages,
  ChevronDown,
  X,
  Film,
  Loader2,
  Gauge,
  Minus,
  Plus,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { FlagIcon } from './FlagIcon';

const VIDEO_LANGUAGES = [
  { code: 'uz', label: 'Özbek', src: '/media/videos/uz.mp4' },
  { code: 'en', label: 'English', src: '/media/videos/en.mp4' },
  { code: 'ru', label: 'Русский', src: '/media/videos/ru.mp4' },
  { code: 'tr', label: 'Türkçe', src: '/media/videos/tr.mp4' },
  { code: 'ar', label: 'العربية', src: '/media/videos/ar.mp4' },
  { code: 'zh', label: '中文', src: '/media/videos/cn.mp4' },
  { code: 'de', label: 'Deutsch', src: '/media/videos/de.mp4' },
  { code: 'es', label: 'Español', src: '/media/videos/es.mp4' },
  { code: 'fr', label: 'Français', src: '/media/videos/fr.mp4' },
  { code: 'ja', label: '日本語', src: '/media/videos/jp.mp4' },
];

const PLAYBACK_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const SPEED_PRESETS_MOBILE = [
  { value: 0.5, label: '0.5x' },
  { value: 0.75, label: '0.75x' },
  { value: 1, label: '1x' },
  { value: 1.5, label: '1.5x' },
  { value: 2, label: '2.0x' },
];

// Symmetric slider mapping so 1x sits dead-center (50%), with 0.5x/0.75x on left and 1.5x/2.0x on right
const speedToSlider = (speed) => {
  const clamped = Math.max(0.5, Math.min(2, Number(speed) || 1));
  if (clamped <= 1) {
    return ((clamped - 0.5) / 0.5) * 50;
  }
  return 50 + ((clamped - 1) / 1) * 50;
};

const sliderToSpeed = (pos) => {
  const clamped = Math.max(0, Math.min(100, Number(pos) || 50));
  const raw =
    clamped <= 50
      ? 0.5 + (clamped / 50) * 0.5
      : 1 + ((clamped - 50) / 50) * 1;
  return Number(raw.toFixed(2));
};

const formatSpeed = (val) => {
  const num = Number(val);
  if (!Number.isFinite(num)) return '1x';
  return `${Number(num.toFixed(2))}x`;
};

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const totalSec = Math.floor(seconds);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
};

const blurOnMouseClick = (e) => {
  if (e.detail > 0) {
    e.currentTarget.blur();
  }
};

export const VideoPlayerModal = ({ isOpen, onClose }) => {
  const { t, i18n } = useTranslation();

  const videoRef = useRef(null);
  const playerWrapperRef = useRef(null);
  const langMenuRef = useRef(null);
  const speedMenuRef = useRef(null);
  const mobileSheetRef = useRef(null);
  const hideTimerRef = useRef(null);
  const isHoveringControlsRef = useRef(false);

  const resolveInitialLang = () => {
    const siteLang = (i18n.language || 'en').slice(0, 2).toLowerCase();
    return VIDEO_LANGUAGES.some((l) => l.code === siteLang) ? siteLang : 'en';
  };

  const [selectedLangCode, setSelectedLangCode] = useState(resolveInitialLang);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isSpeedOpen, setIsSpeedOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [showOverlay, setShowOverlay] = useState(true);
  const [isFocusWithin, setIsFocusWithin] = useState(false);

  const activeLang =
    VIDEO_LANGUAGES.find((l) => l.code === selectedLangCode) || VIDEO_LANGUAGES[1];

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const scheduleHideOverlay = useCallback(
    (delay = 2800) => {
      clearHideTimer();
      hideTimerRef.current = setTimeout(() => {
        if (!isHoveringControlsRef.current) {
          setShowOverlay(false);
        }
      }, delay);
    },
    [clearHideTimer]
  );

  useEffect(() => {
    return () => clearHideTimer();
  }, [clearHideTimer]);

  // Keep controls visible when paused or when a menu is open; auto-hide while playing
  useEffect(() => {
    if (!isPlaying || isLangOpen || isSpeedOpen) {
      clearHideTimer();
      setShowOverlay(true);
    } else if (showOverlay && !isHoveringControlsRef.current) {
      scheduleHideOverlay(2800);
    }
  }, [isPlaying, showOverlay, isLangOpen, isSpeedOpen, clearHideTimer, scheduleHideOverlay]);

  // Lock background scroll while modal is open
  useEffect(() => {
    if (!isOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isOpen]);

  // Sync default video language to site language when opening & reset transient state when closing
  useEffect(() => {
    if (isOpen) {
      const siteLang = (i18n.language || 'en').slice(0, 2).toLowerCase();
      if (VIDEO_LANGUAGES.some((l) => l.code === siteLang)) {
        setSelectedLangCode(siteLang);
      }
      setVideoError(false);
      setShowOverlay(true);
    } else {
      clearHideTimer();
      if (videoRef.current) {
        videoRef.current.pause();
      }
      setIsPlaying(false);
      setIsBuffering(false);
      setIsLangOpen(false);
      setIsSpeedOpen(false);
      setShowOverlay(true);
      setIsFocusWithin(false);
      isHoveringControlsRef.current = false;
    }
  }, [isOpen, i18n.language, clearHideTimer]);

  // Close language / speed popovers on outside click (ignores taps inside mobile bottom sheet)
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (mobileSheetRef.current && mobileSheetRef.current.contains(e.target)) {
        return;
      }
      if (langMenuRef.current && !langMenuRef.current.contains(e.target)) {
        setIsLangOpen(false);
      }
      if (speedMenuRef.current && !speedMenuRef.current.contains(e.target)) {
        setIsSpeedOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Track fullscreen changes
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Sync volume, mute and speed to <video>
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = volume;
    video.muted = isMuted;
    video.playbackRate = playbackSpeed;
  }, [volume, isMuted, playbackSpeed, selectedLangCode]);

  const playVideo = useCallback(() => {
    const video = videoRef.current;
    if (!video || videoError) return;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
    scheduleHideOverlay(2200);
  }, [videoError, scheduleHideOverlay]);

  const pauseVideo = useCallback(() => {
    const video = videoRef.current;
    if (!video || videoError) return;
    video.pause();
    clearHideTimer();
    setShowOverlay(true);
  }, [videoError, clearHideTimer]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video || videoError) return;
    if (video.paused) {
      playVideo();
    } else {
      pauseVideo();
    }
  }, [videoError, playVideo, pauseVideo]);

  // Stage tap/click:
  // - If paused: immediately start playing on the very first tap.
  // - If playing: do NOT pause on screen tap — reveal the center Pause button & controls instead
  //   (or hide them if already visible); user pauses cleanly by tapping the Pause button.
  const handleVideoStageClick = useCallback(() => {
    if (videoError) return;
    if (isLangOpen || isSpeedOpen) {
      setIsLangOpen(false);
      setIsSpeedOpen(false);
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      playVideo();
      return;
    }

    if (!showOverlay) {
      setShowOverlay(true);
      scheduleHideOverlay(3200);
    } else {
      clearHideTimer();
      setShowOverlay(false);
    }
  }, [
    videoError,
    isLangOpen,
    isSpeedOpen,
    playVideo,
    showOverlay,
    scheduleHideOverlay,
    clearHideTimer,
  ]);

  const toggleMute = useCallback(() => {
    if (isMuted || volume === 0) {
      setIsMuted(false);
      if (volume === 0) setVolume(0.7);
    } else {
      setIsMuted(true);
    }
  }, [isMuted, volume]);

  const toggleFullscreen = useCallback(() => {
    const el = playerWrapperRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  // Keyboard shortcuts (Escape, Space/K, M, F, Left/Right seek)
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (e.key === 'Escape') {
        if (isLangOpen || isSpeedOpen) {
          setIsLangOpen(false);
          setIsSpeedOpen(false);
        } else if (!document.fullscreenElement) {
          onClose();
        }
        return;
      }

      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if ((e.key === ' ' && tag !== 'BUTTON') || e.key.toLowerCase() === 'k') {
        e.preventDefault();
        togglePlay();
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        toggleMute();
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const video = videoRef.current;
        if (!video || !Number.isFinite(video.duration)) return;
        e.preventDefault();
        const delta = e.key === 'ArrowRight' ? 5 : -5;
        const nextTime = Math.max(0, Math.min(video.duration, video.currentTime + delta));
        video.currentTime = nextTime;
        setCurrentTime(nextTime);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isLangOpen, isSpeedOpen, onClose, togglePlay, toggleMute, toggleFullscreen]);

  const handleSeek = (e) => {
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    if (videoRef.current) {
      videoRef.current.currentTime = nextTime;
    }
    if (isPlaying) scheduleHideOverlay(3200);
  };

  const handleVolumeChange = (e) => {
    const nextVol = Number(e.target.value);
    setVolume(nextVol);
    setIsMuted(nextVol === 0);
  };

  const handleSelectLanguage = (code) => {
    if (code === selectedLangCode) {
      setIsLangOpen(false);
      return;
    }
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setIsBuffering(false);
    setCurrentTime(0);
    setDuration(0);
    setVideoError(false);
    setShowOverlay(true);
    setSelectedLangCode(code);
    setIsLangOpen(false);
  };

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    setCurrentTime(0);
    setDuration(video.duration || 0);
    video.volume = volume;
    video.muted = isMuted;
    video.playbackRate = playbackSpeed;
  };

  // Mouse-only hover reveal (never intercepts touch taps on mobile)
  const handlePlayerPointerMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    setShowOverlay(true);
    if (isPlaying && !isLangOpen && !isSpeedOpen && !isHoveringControlsRef.current) {
      scheduleHideOverlay(2500);
    }
  };

  const handlePlayerPointerLeave = (e) => {
    if (e.pointerType !== 'mouse') return;
    clearHideTimer();
    isHoveringControlsRef.current = false;
    setIsFocusWithin(false);
    if (isPlaying && !isLangOpen && !isSpeedOpen) {
      setShowOverlay(false);
    }
  };

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const volumePercent = isMuted ? 0 : Math.round(volume * 100);

  const controlsVisible =
    !isPlaying ||
    videoError ||
    isLangOpen ||
    isSpeedOpen ||
    isFocusWithin ||
    showOverlay;

  const hideCursor =
    isPlaying && !controlsVisible && !isLangOpen && !isSpeedOpen && !videoError;

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[9500] flex items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={t('hero.about_festival', 'Video lavha')}
        >
          {/* Mobile Close Button — pinned at the top-right corner of the viewport */}
          {!isFullscreen && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="sm:hidden fixed top-4 right-4 z-40 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white backdrop-blur-md flex items-center justify-center shadow-lg transition-all duration-150 hover:scale-105 cursor-pointer focus-ring"
              aria-label={t('section.close', 'Yopish')}
              title={t('section.close', 'Yopish')}
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          )}

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full sm:w-[min(80vw,calc(80vh*16/9))]"
          >
            {/* Desktop Close Button — positioned outside on the right side of the video */}
            {!isFullscreen && (
              <button
                type="button"
                onClick={onClose}
                className="hidden sm:flex absolute top-0 -right-14 z-30 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white backdrop-blur-md items-center justify-center shadow-lg transition-all duration-150 hover:scale-105 cursor-pointer focus-ring"
                aria-label={t('section.close', 'Yopish')}
                title={t('section.close', 'Yopish')}
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            )}

            {/* Video Player Container (edge-to-edge on mobile, rounded cinema frame on sm+) */}
            <div
              ref={playerWrapperRef}
              onPointerMove={handlePlayerPointerMove}
              onPointerLeave={handlePlayerPointerLeave}
              onFocus={(e) => {
                if (e.target.matches(':focus-visible')) {
                  setIsFocusWithin(true);
                }
              }}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) {
                  setIsFocusWithin(false);
                }
              }}
              className={`relative w-full bg-[#0E110A] overflow-hidden shadow-2xl select-none ${
                isFullscreen
                  ? 'h-screen w-screen rounded-none'
                  : 'aspect-video rounded-none sm:rounded-2xl sm:ring-1 sm:ring-white/15'
              } ${hideCursor ? 'cursor-none' : ''}`}
            >
              <video
                ref={videoRef}
                key={activeLang.src}
                src={activeLang.src}
                playsInline
                preload="metadata"
                onClick={handleVideoStageClick}
                onDoubleClick={toggleFullscreen}
                onLoadedMetadata={handleLoadedMetadata}
                onCanPlay={() => setIsBuffering(false)}
                onWaiting={() => setIsBuffering(true)}
                onPlaying={() => setIsBuffering(false)}
                onTimeUpdate={() => setCurrentTime(videoRef.current?.currentTime || 0)}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => {
                  setIsPlaying(false);
                  setShowOverlay(true);
                }}
                onError={() => {
                  setVideoError(true);
                  setIsPlaying(false);
                  setIsBuffering(false);
                }}
                className={`w-full h-full object-contain ${hideCursor ? 'cursor-none' : 'cursor-pointer'}`}
              />

              {/* Buffering Spinner */}
              {isBuffering && !videoError && (
                <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none bg-black/20">
                  <Loader2 className="w-10 h-10 text-accent animate-spin" aria-hidden="true" />
                </div>
              )}

              {/* Center Play Button Overlay when Paused (first tap immediately starts playback) */}
              {!isPlaying && !isBuffering && !videoError && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    blurOnMouseClick(e);
                    playVideo();
                  }}
                  aria-label="Videoni ijro etish"
                  className="absolute inset-0 z-10 flex items-center justify-center bg-black/25 hover:bg-black/35 transition-colors cursor-pointer group"
                >
                  <span className="-translate-y-2.5 sm:translate-y-0 w-12 h-12 sm:w-[68px] sm:h-[68px] rounded-full bg-accent text-accent-foreground flex items-center justify-center shadow-2xl transition-transform duration-200 group-hover:scale-110">
                    <Play className="w-5 h-5 sm:w-7 sm:h-7 fill-current ml-[1px]" aria-hidden="true" />
                  </span>
                </button>
              )}

              {/* Center Pause Button Overlay while Playing (revealed on 1st screen tap/hover; tap Pause to pause) */}
              {isPlaying && !isBuffering && !videoError && (
                <div
                  className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-center transition-opacity duration-200 ${
                    controlsVisible ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      blurOnMouseClick(e);
                      pauseVideo();
                    }}
                    tabIndex={controlsVisible ? 0 : -1}
                    aria-label="Videoni to'xtatish"
                    className={`-translate-y-2.5 sm:translate-y-0 w-12 h-12 sm:w-[68px] sm:h-[68px] rounded-full bg-black/55 hover:bg-black/70 border border-white/25 text-white backdrop-blur-md flex items-center justify-center shadow-2xl transition-transform duration-200 hover:scale-105 cursor-pointer focus-ring ${
                      controlsVisible ? 'pointer-events-auto scale-100' : 'pointer-events-none scale-90'
                    }`}
                  >
                    <Pause className="w-5 h-5 sm:w-7 sm:h-7 fill-current" aria-hidden="true" />
                  </button>
                </div>
              )}

              {/* Missing Video Fallback Notice */}
              {videoError && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center text-center p-6 pb-24 bg-[#14180F]/95">
                  <Film className="w-12 h-12 text-accent mb-3" aria-hidden="true" />
                  <p className="text-sm sm:text-base font-bold text-white">
                    {activeLang.label} tilidagi video hali yuklanmagan
                  </p>
                  <p className="text-xs text-white/65 mt-1">{activeLang.src}</p>
                </div>
              )}

              {/* Bottom Gradient Scrim (pointer-events-none so it NEVER blocks taps on the center Play/Pause button) */}
              <div
                className={`pointer-events-none absolute inset-x-0 bottom-0 h-24 sm:h-32 z-[15] bg-gradient-to-t from-black/90 via-black/50 to-transparent transition-opacity duration-300 ${
                  controlsVisible ? 'opacity-100' : 'opacity-0'
                }`}
                aria-hidden="true"
              />

              {/* Compact Interactive Controls Bar (tight padding so it never overlaps the center Play/Pause button) */}
              <div
                onClick={(e) => e.stopPropagation()}
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'mouse') return;
                  isHoveringControlsRef.current = true;
                  clearHideTimer();
                  setShowOverlay(true);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType !== 'mouse') return;
                  isHoveringControlsRef.current = false;
                  if (isPlaying && !isLangOpen && !isSpeedOpen) {
                    scheduleHideOverlay(2500);
                  }
                }}
                className={`absolute inset-x-0 bottom-0 z-20 pt-2 pb-2.5 sm:pb-3 px-3 sm:px-5 transition-all duration-300 ${
                  controlsVisible
                    ? 'opacity-100 translate-y-0 pointer-events-auto'
                    : 'opacity-0 translate-y-2 pointer-events-none'
                }`}
              >
                {/* Full-width Seek / Progress Slider */}
                <div className="relative w-full flex items-center mb-2.5">
                  <input
                    type="range"
                    min={0}
                    max={duration || 0}
                    step="0.1"
                    value={Math.min(currentTime, duration || 0)}
                    onChange={handleSeek}
                    onMouseUp={(e) => e.currentTarget.blur()}
                    aria-label="Video vaqtini boshqarish"
                    style={{
                      background: `linear-gradient(to right, var(--accent) ${progressPercent}%, rgba(255, 255, 255, 0.28) ${progressPercent}%)`,
                    }}
                    className="video-range w-full"
                  />
                </div>

                {/* Controls Row */}
                <div className="flex items-center justify-between gap-2">
                  {/* Left Controls: Play/Pause, Volume, Time */}
                  <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
                    {/* Play / Pause */}
                    <button
                      type="button"
                      onClick={(e) => {
                        blurOnMouseClick(e);
                        togglePlay();
                      }}
                      className="p-2 rounded-lg text-white hover:bg-white/15 transition-colors cursor-pointer focus-ring shrink-0"
                      aria-label={isPlaying ? "To'xtatish" : 'Ijro etish'}
                      title={isPlaying ? "To'xtatish" : 'Ijro etish'}
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-current" aria-hidden="true" />
                      ) : (
                        <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" aria-hidden="true" />
                      )}
                    </button>

                    {/* Volume Mute Button + Slider */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          blurOnMouseClick(e);
                          toggleMute();
                        }}
                        className="p-2 rounded-lg text-white hover:bg-white/15 transition-colors cursor-pointer focus-ring"
                        aria-label={isMuted || volume === 0 ? 'Ovozni yoqish' : "Ovozni o'chirish"}
                        title={isMuted || volume === 0 ? 'Ovozni yoqish' : "Ovozni o'chirish"}
                      >
                        {isMuted || volume === 0 ? (
                          <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                        ) : volume < 0.5 ? (
                          <Volume1 className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                        ) : (
                          <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                        )}
                      </button>

                      <input
                        type="range"
                        min={0}
                        max={1}
                        step="0.05"
                        value={isMuted ? 0 : volume}
                        onChange={handleVolumeChange}
                        onMouseUp={(e) => e.currentTarget.blur()}
                        aria-label="Ovoz balandligi"
                        style={{
                          background: `linear-gradient(to right, var(--accent) ${volumePercent}%, rgba(255, 255, 255, 0.28) ${volumePercent}%)`,
                        }}
                        className="video-range hidden sm:block w-16 md:w-20"
                      />
                    </div>

                    {/* Time Display */}
                    <div className="text-xs font-timer tabular-nums text-white/90 shrink-0 pl-1">
                      <span>{formatTime(currentTime)}</span>
                      <span className="text-white/50 mx-1">/</span>
                      <span className="text-white/70">{formatTime(duration)}</span>
                    </div>
                  </div>

                  {/* Right Controls: Language, Playback Speed, Fullscreen */}
                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    {/* Language Selector Dropdown (opens upward) */}
                    <div className="relative" ref={langMenuRef}>
                      <button
                        type="button"
                        onClick={(e) => {
                          blurOnMouseClick(e);
                          setIsLangOpen((prev) => !prev);
                          setIsSpeedOpen(false);
                        }}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/15 text-xs font-semibold text-white backdrop-blur-sm transition-colors cursor-pointer focus-ring"
                        aria-expanded={isLangOpen}
                        aria-haspopup="listbox"
                        title="Video tilini tanlash"
                      >
                        <Languages className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-accent shrink-0" aria-hidden="true" />
                        <span className="whitespace-nowrap hidden sm:inline">
                          {activeLang.label}
                        </span>
                        <span className="whitespace-nowrap sm:hidden uppercase">
                          {activeLang.code}
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 text-white/75 transition-transform ${
                            isLangOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {isLangOpen && (
                        <div
                          role="listbox"
                          aria-label="Video tillari"
                          className={`${
                            isFullscreen ? 'block' : 'hidden sm:block'
                          } absolute right-0 bottom-full mb-2 w-40 max-h-56 overflow-y-auto p-1 rounded-xl bg-[#14180F]/95 backdrop-blur-md border border-white/15 shadow-2xl z-30`}
                        >
                          {VIDEO_LANGUAGES.map((lang) => {
                            const isActive = lang.code === selectedLangCode;
                            return (
                              <button
                                key={lang.code}
                                type="button"
                                role="option"
                                aria-selected={isActive}
                                onClick={(e) => {
                                  blurOnMouseClick(e);
                                  handleSelectLanguage(lang.code);
                                }}
                                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center gap-2 ${
                                  isActive
                                    ? 'bg-accent text-accent-foreground font-bold'
                                    : 'text-white/90 hover:bg-white/10'
                                }`}
                              >
                                <FlagIcon code={lang.code} className="w-4 h-4 shrink-0" />
                                <span className="truncate">{lang.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Playback Speed Selector (opens upward) */}
                    <div className="relative" ref={speedMenuRef}>
                      <button
                        type="button"
                        onClick={(e) => {
                          blurOnMouseClick(e);
                          setIsSpeedOpen((prev) => !prev);
                          setIsLangOpen(false);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/15 text-xs font-bold font-timer tabular-nums text-white backdrop-blur-sm transition-colors cursor-pointer focus-ring"
                        aria-expanded={isSpeedOpen}
                        aria-haspopup="listbox"
                        title="Ijro tezligi"
                      >
                        {formatSpeed(playbackSpeed)}
                      </button>

                      {isSpeedOpen && (
                        <div
                          role="listbox"
                          aria-label="Ijro tezligi"
                          className={`${
                            isFullscreen ? 'block' : 'hidden sm:block'
                          } absolute right-0 bottom-full mb-2 w-24 p-1 rounded-xl bg-[#14180F]/95 backdrop-blur-md border border-white/15 shadow-2xl z-30`}
                        >
                          {PLAYBACK_SPEEDS.map((speed) => {
                            const isActive = speed === playbackSpeed;
                            return (
                              <button
                                key={speed}
                                type="button"
                                role="option"
                                aria-selected={isActive}
                                onClick={(e) => {
                                  blurOnMouseClick(e);
                                  setPlaybackSpeed(speed);
                                  setIsSpeedOpen(false);
                                }}
                                className={`w-full text-center px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                  isActive
                                    ? 'bg-accent text-accent-foreground font-bold'
                                    : 'text-white/90 hover:bg-white/10'
                                }`}
                              >
                                {speed}x
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Fullscreen Toggle */}
                    <button
                      type="button"
                      onClick={(e) => {
                        blurOnMouseClick(e);
                        toggleFullscreen();
                      }}
                      className="p-2 rounded-lg text-white hover:bg-white/15 transition-colors cursor-pointer focus-ring shrink-0"
                      aria-label={isFullscreen ? "To'liq ekrandan chiqish" : "To'liq ekran"}
                      title={isFullscreen ? "To'liq ekrandan chiqish" : "To'liq ekran"}
                    >
                      {isFullscreen ? (
                        <Minimize className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                      ) : (
                        <Maximize className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Mobile Bottom Sheet for Language & Playback Speed (never clipped by 16:9 video frame) */}
          <AnimatePresence>
            {!isFullscreen && (isLangOpen || isSpeedOpen) && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsLangOpen(false);
                  setIsSpeedOpen(false);
                }}
                className="sm:hidden fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end"
              >
                <motion.div
                  ref={mobileSheetRef}
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', damping: 32, stiffness: 360, mass: 0.9 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full rounded-t-[26px] bg-[#161B11] border-t border-white/15 text-white shadow-2xl px-4 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] space-y-4"
                >
                  {/* Handle */}
                  <div className="flex justify-center" aria-hidden="true">
                    <span className="w-10 h-1 rounded-full bg-white/20" />
                  </div>

                  {/* Sheet Header */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {isLangOpen ? (
                        <Languages className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                      ) : (
                        <Gauge className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                      )}
                      <h4 className="text-sm font-extrabold text-white">
                        {isLangOpen ? 'Video tilini tanlash' : 'Ijro tezligi'}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsLangOpen(false);
                        setIsSpeedOpen(false);
                      }}
                      aria-label={t('section.close', 'Yopish')}
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Options: 2-Col Flag Language Grid OR Interactive Draggable Speed Slider */}
                  {isLangOpen ? (
                    <div
                      role="listbox"
                      aria-label="Video tillari"
                      className="grid grid-cols-2 gap-2 max-h-[55svh] overflow-y-auto"
                    >
                      {VIDEO_LANGUAGES.map((lang) => {
                        const isActive = lang.code === selectedLangCode;
                        return (
                          <button
                            key={lang.code}
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            onClick={() => handleSelectLanguage(lang.code)}
                            className={`px-3 py-2.5 rounded-xl text-left text-xs font-bold transition-colors cursor-pointer min-h-[44px] flex items-center justify-between gap-2 ${
                              isActive
                                ? 'bg-accent text-accent-foreground'
                                : 'bg-white/[0.07] hover:bg-white/[0.13] text-white/90'
                            }`}
                          >
                            <span className="inline-flex items-center gap-2 min-w-0">
                              <FlagIcon code={lang.code} className="w-5 h-5 shrink-0" />
                              <span className="truncate">{lang.label}</span>
                            </span>
                            <span
                              className={`text-[10px] uppercase font-timer shrink-0 ${
                                isActive ? 'text-accent-foreground/75' : 'text-white/45'
                              }`}
                            >
                              {lang.code}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="space-y-4 pt-1 pb-1">
                      {/* Live Speed Readout */}
                      <div className="text-center space-y-0.5">
                        <div className="font-timer text-3xl font-black text-accent tabular-nums leading-none">
                          {formatSpeed(playbackSpeed)}
                        </div>
                        <div className="text-[11px] font-medium text-white/60">
                          {playbackSpeed === 1
                            ? 'Oddiy tezlik'
                            : playbackSpeed < 1
                              ? 'Sekinlashtirilgan'
                              : 'Tezlashtirilgan'}
                        </div>
                      </div>

                      {/* Draggable Speed Slider with - / + Step Controls */}
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setPlaybackSpeed((prev) =>
                              Math.max(0.5, Number((prev - 0.1).toFixed(2)))
                            )
                          }
                          disabled={playbackSpeed <= 0.5}
                          aria-label="Tezlikni kamaytirish"
                          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                        >
                          <Minus className="w-4 h-4" aria-hidden="true" />
                        </button>

                        <div className="relative flex-1 flex items-center py-2">
                          <input
                            type="range"
                            min={0}
                            max={100}
                            step={2.5}
                            value={speedToSlider(playbackSpeed)}
                            onChange={(e) => setPlaybackSpeed(sliderToSpeed(e.target.value))}
                            aria-label="Ijro tezligini surib tanlash"
                            style={{
                              background: `linear-gradient(to right, var(--accent) ${speedToSlider(
                                playbackSpeed
                              )}%, rgba(255, 255, 255, 0.22) ${speedToSlider(playbackSpeed)}%)`,
                            }}
                            className="video-range w-full h-1.5"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setPlaybackSpeed((prev) =>
                              Math.min(2, Number((prev + 0.1).toFixed(2)))
                            )
                          }
                          disabled={playbackSpeed >= 2}
                          aria-label="Tezlikni oshirish"
                          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      {/* Quick Preset Speed Chips (0.5x | 0.75x | 1x | 1.5x | 2.0x) */}
                      <div className="grid grid-cols-5 gap-1.5">
                        {SPEED_PRESETS_MOBILE.map((preset) => {
                          const isActive = Math.abs(preset.value - playbackSpeed) < 0.01;
                          return (
                            <button
                              key={preset.value}
                              type="button"
                              onClick={() => setPlaybackSpeed(preset.value)}
                              className={`py-2 rounded-xl text-center text-xs font-bold font-timer transition-colors cursor-pointer ${
                                isActive
                                  ? 'bg-accent text-accent-foreground'
                                  : 'bg-white/[0.07] hover:bg-white/[0.14] text-white/80'
                              }`}
                            >
                              {preset.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
