import { useEffect, useRef, useState } from "react";
import { Play, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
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
  const sectionRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 110, damping: 16, mass: 0.6 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const imageX = useTransform(smoothX, [-0.5, 0.5], [-14, 14]);
  const imageY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);
  const imageRotateY = useTransform(smoothX, [-0.5, 0.5], [-1.5, 1.5]);
  const imageRotateX = useTransform(smoothY, [-0.5, 0.5], [1.2, -1.2]);

  const handleMouseMove = (event) => {
    if (shouldReduceMotion || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const normalizedX = Math.max(
      -0.5,
      Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5),
    );
    const normalizedY = Math.max(
      -0.5,
      Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5),
    );
    mouseX.set(normalizedX);
    mouseY.set(normalizedY);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const tryPlay = () => {
    const video = videoRef.current;
    if (!video) return;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.defaultMuted = true;
    video.muted = true;
    if (video.paused) {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {});
      }
    }
  };

  useEffect(() => {
    tryPlay();
  }, []);

  return (
    <>
      <section
        ref={sectionRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative overflow-hidden min-h-screen pt-24 flex items-center"
      >

        <div className="container max-w-7xl mx-auto px-4 sm:px-6 relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-12">
          <motion.div
            className="text-left max-w-2xl space-y-6 sm:space-y-8"
            variants={heroContainer}
            initial="hidden"
            animate="visible"
          >
            <motion.h1
              variants={heroItem}
              className="text-3xl sm:text-4xl lg:text-5xl xl:text-[52px] font-extrabold tracking-tight leading-[1.15] text-content drop-shadow-md"
            >
              {t("main.title")}
            </motion.h1>

            <motion.p
              variants={heroItem}
              className="text-base sm:text-lg lg:text-xl text-content/85 max-w-xl leading-relaxed font-normal drop-shadow-sm"
            >
              {t(
                "hero.subtitle",
                "Qadimiy Xivada mazali qovunlar, milliy madaniyat va mehmondo‘stlik bayrami.",
              )}
            </motion.p>

            {/* Action Buttons: Festival haqida (Video Modal trigger) & Biz haqimizda */}
            <motion.div
              variants={heroItem}
              className="flex flex-wrap items-center justify-start gap-4 sm:gap-5 pt-2"
            >
              <button
                type="button"
                onClick={() => setIsVideoOpen(true)}
                className="button-primary relative gap-2.5 px-7 py-3 text-sm sm:text-base rounded-xl shadow-sm focus-ring"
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
                className="relative inline-flex items-center justify-center gap-2.5 px-7 py-3 text-sm sm:text-base font-semibold text-content hover:text-[#14180F] bg-surface/80 dark:bg-white/10 hover:bg-accent dark:hover:bg-accent border border-border dark:border-white/25 hover:border-accent dark:hover:border-accent backdrop-blur-md rounded-xl cursor-pointer focus-ring transition-colors duration-300"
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

          <div className="relative shrink-0 w-[300px] sm:w-[360px] lg:w-[410px] xl:w-[470px] -mb-17">
            <img
              src="/media/heroimage.png"
              alt={t("hero.elder_alt", "Qovun ushlagan Xiva oqsoqoli")}
              className="w-full h-auto block select-none"
            />
            <div
              className="pointer-events-none select-none absolute left-[6.5%] top-[9%] w-[30%] h-[20%] flex items-center justify-center px-2 text-center -rotate-3"
              aria-hidden="true"
            >
              <span className="font-display font-extrabold text-[#9A5B13] text-[11px] sm:text-[12.5px] lg:text-[14px] xl:text-[15px] leading-[1.15] tracking-tight">
                {t("hero.bubble_text", "Keling, qovundan oling!")}
              </span>
            </div>
          </div>
        </div>
      </section>

      <VideoPlayerModal
        isOpen={isVideoOpen}
        onClose={() => setIsVideoOpen(false)}
      />
    </>
  );
};
