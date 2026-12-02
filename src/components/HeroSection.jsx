import { useEffect, useRef, useState } from "react";
import { Play, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { VideoPlayerModal } from "./VideoPlayerModal";

const heroContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

const heroItem = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

export const HeroSection = () => {
  const { t } = useTranslation();
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // React doesn't always serialize the muted attribute before autoplay check
    video.defaultMuted = true;
    video.muted = true;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {});
    }
  }, []);

  return (
    <>
      <section className="relative overflow-hidden min-h-screen pt-24 pb-16 sm:pt-28 sm:pb-20 flex items-center">
        {/* Full Section Background Video */}
        <div className="absolute inset-0 z-0">
          <video
            ref={videoRef}
            src="/media/videos/herovideo1.mp4"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            poster="/media/qovunsaylihero.jpeg"
            className="w-full h-full object-cover object-center"
            aria-hidden="true"
          />
        </div>

        <div className="container max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <motion.div
            className="text-left max-w-2xl space-y-5 sm:space-y-6"
            variants={heroContainer}
            initial="hidden"
            animate="visible"
          >
            <motion.h1
              variants={heroItem}
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]"
            >
              {t("main.title")}
            </motion.h1>

            <motion.p
              variants={heroItem}
              className="text-sm sm:text-base lg:text-lg text-white/95 max-w-xl leading-relaxed font-normal drop-shadow-[0_1px_8px_rgba(0,0,0,0.6)]"
            >
              {t(
                "hero.subtitle",
                "Qadimiy Xivada mazali qovunlar, milliy madaniyat va mehmondo‘stlik bayrami.",
              )}
            </motion.p>

            {/* Action Buttons: Festival haqida (Video Modal trigger) & Biz haqimizda */}
            <motion.div
              variants={heroItem}
              className="flex flex-wrap items-center justify-start gap-3 sm:gap-4 pt-1"
            >
              <button
                type="button"
                onClick={() => setIsVideoOpen(true)}
                className="button-primary relative gap-2 px-6 py-2.5 text-sm sm:text-base rounded-xl shadow-sm focus-ring"
                title={t(
                  "hero.about_festival_title",
                  "Festival haqida videoni ko'rish",
                )}
                aria-label={t(
                  "hero.about_festival_title",
                  "Festival haqida videoni ko'rish",
                )}
              >
                <Play className="w-4 h-4 shrink-0 fill-current" aria-hidden="true" />
                <span>{t("hero.about_festival", "Festival haqida")}</span>
              </button>

              <Link
                to="/about"
                className="relative inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm sm:text-base font-semibold text-content dark:text-white hover:text-[#14180F] bg-surface/80 dark:bg-white/10 hover:bg-accent dark:hover:bg-accent border border-border dark:border-white/25 hover:border-accent dark:hover:border-accent backdrop-blur-md rounded-xl cursor-pointer focus-ring transition-colors duration-300"
                title={t(
                  "hero.about_us_title",
                  "Festival haqida batafsil ma'lumot olish",
                )}
                aria-label={t(
                  "hero.about_us_title",
                  "Festival haqida batafsil ma'lumot olish",
                )}
              >
                <span>
                  {t("hero.about_us", t("navlinks.about", "Biz haqimizda"))}
                </span>
                <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <VideoPlayerModal
        isOpen={isVideoOpen}
        onClose={() => setIsVideoOpen(false)}
      />
    </>
  );
};
