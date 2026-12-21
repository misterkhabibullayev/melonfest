import { useEffect, useRef, useState } from "react";
import { Play, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { VideoPlayerModal } from "./VideoPlayerModal";
import { KhivaSkylineDrawing } from "./KhivaSkylineDrawing";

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

export const HeroSection = ({ startAnimation = true }) => {
  const { t, i18n } = useTranslation();
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [isCloudPopping, setIsCloudPopping] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const skylineGlowRef = useRef(null);
  const popTimerRef = useRef(null);

  // 3-Layer Mouse Parallax (normalized -1..1 across Hero section)
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const smoothMouseX = useSpring(rawMouseX, { stiffness: 110, damping: 22, mass: 0.6 });
  const smoothMouseY = useSpring(rawMouseY, { stiffness: 110, damping: 22, mass: 0.6 });

  const glowMouseX = useTransform(smoothMouseX, [-1, 1], [-6, 6]);
  const glowMouseY = useTransform(smoothMouseY, [-1, 1], [-4, 4]);
  const elderMouseX = useTransform(smoothMouseX, [-1, 1], [-10, 10]);
  const elderMouseY = useTransform(smoothMouseY, [-1, 1], [-6, 6]);
  const cloudMouseX = useTransform(smoothMouseX, [-1, 1], [-20, 20]);
  const cloudMouseY = useTransform(smoothMouseY, [-1, 1], [-12, 12]);

  // Scroll-Linked Cinematic Depth Parallax
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const skylineScrollY = useTransform(scrollYProgress, [0, 1], [0, 34]);
  const textScrollY = useTransform(scrollYProgress, [0, 1], [0, 26]);
  const elderScrollY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const cloudScrollY = useTransform(scrollYProgress, [0, 1], [0, -32]);

  const handleHeroMouseMove = (e) => {
    if (shouldReduceMotion) return;

    if (sectionRef.current) {
      const sRect = sectionRef.current.getBoundingClientRect();
      const nx = ((e.clientX - sRect.left) / Math.max(1, sRect.width)) * 2 - 1;
      const ny = ((e.clientY - sRect.top) / Math.max(1, sRect.height)) * 2 - 1;
      rawMouseX.set(Math.max(-1, Math.min(1, nx)));
      rawMouseY.set(Math.max(-1, Math.min(1, ny)));
    }

    if (skylineGlowRef.current) {
      const rect = skylineGlowRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      skylineGlowRef.current.style.setProperty("--sky-x", `${x.toFixed(1)}px`);
      skylineGlowRef.current.style.setProperty("--sky-y", `${y.toFixed(1)}px`);
      skylineGlowRef.current.style.opacity = "1";
    }
  };

  const handleHeroMouseLeave = () => {
    rawMouseX.set(0);
    rawMouseY.set(0);
    if (skylineGlowRef.current) {
      skylineGlowRef.current.style.opacity = "0";
    }
  };

  useEffect(() => {
    return () => {
      if (popTimerRef.current) clearTimeout(popTimerRef.current);
    };
  }, []);

  const rawPhrases = t("hero.bubble_texts", { returnObjects: true });
  const bubblePhrases =
    Array.isArray(rawPhrases) && rawPhrases.length > 0
      ? rawPhrases
      : [t("hero.bubble_text", "Come and taste the melon!")];
  const phrasesKey = bubblePhrases.join("|");

  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const handleNextPhrase = () => {
    const nextIdx = (phraseIndex + 1) % bubblePhrases.length;
    const nextPhrase = bubblePhrases[nextIdx] || "";
    setPhraseIndex(nextIdx);
    setIsDeleting(false);
    setDisplayedText(shouldReduceMotion ? nextPhrase : nextPhrase.slice(0, 1));

    if (!shouldReduceMotion) {
      setIsCloudPopping(true);
      if (popTimerRef.current) clearTimeout(popTimerRef.current);
      popTimerRef.current = setTimeout(() => setIsCloudPopping(false), 320);
    }
  };

  useEffect(() => {
    setPhraseIndex(0);
    setDisplayedText("");
    setIsDeleting(false);
  }, [i18n.language, phrasesKey, startAnimation]);

  useEffect(() => {
    if (!startAnimation) return undefined;

    const currentPhrase =
      bubblePhrases[phraseIndex % bubblePhrases.length] || "";

    if (shouldReduceMotion) {
      setDisplayedText(currentPhrase);
      const timer = setTimeout(() => {
        setPhraseIndex((prev) => (prev + 1) % bubblePhrases.length);
      }, 5000);
      return () => clearTimeout(timer);
    }

    let timeoutId;

    if (!isDeleting) {
      if (displayedText.length < currentPhrase.length) {
        timeoutId = setTimeout(() => {
          setDisplayedText(currentPhrase.slice(0, displayedText.length + 1));
        }, 75);
      } else {
        timeoutId = setTimeout(() => {
          setIsDeleting(true);
        }, 4200);
      }
    } else if (displayedText.length > 0) {
      timeoutId = setTimeout(() => {
        setDisplayedText(currentPhrase.slice(0, displayedText.length - 1));
      }, 42);
    } else {
      timeoutId = setTimeout(() => {
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % bubblePhrases.length);
      }, 500);
    }

    return () => clearTimeout(timeoutId);
  }, [displayedText, isDeleting, phraseIndex, phrasesKey, shouldReduceMotion, startAnimation]);

  return (
    <>
      <section
        ref={sectionRef}
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        className="relative overflow-hidden min-h-[100svh] lg:h-[100svh] lg:min-h-[650px] lg:max-h-[980px] pt-24 pb-28 sm:pb-32 lg:pb-0 flex items-center"
      >
        {/* Soft body-color backdrop ONLY behind the Khiva skyline drawing so cursor tiles never overlap it */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[36%] sm:h-[40%] lg:h-[44%] z-[0] bg-gradient-to-t from-body via-body/95 to-transparent"
          aria-hidden="true"
        />

        {/* Khiva Ichan Qala architectural line drawing — pixel-locked with HomePreloader & scroll parallax */}
        <motion.div
          style={shouldReduceMotion ? undefined : { y: skylineScrollY }}
          className="pointer-events-none absolute -left-14 right-0 sm:left-0 bottom-0 z-[1] lg:flex lg:justify-center"
          aria-hidden="true"
        >
          <KhivaSkylineDrawing className="w-full lg:max-w-[1440px] text-[#5A5430]/45 dark:text-[#F2C14E]/40" />
        </motion.div>

        {/* Illuminated Golden Khiva Skyline revealed inside focused cursor lantern */}
        {!shouldReduceMotion && (
          <motion.div
            ref={skylineGlowRef}
            className="pointer-events-none hidden lg:flex justify-center absolute left-0 right-0 bottom-0 z-[2] opacity-0 transition-opacity duration-500"
            style={{
              y: skylineScrollY,
              maskImage:
                "radial-gradient(175px circle at var(--sky-x, -999px) var(--sky-y, -999px), black 0%, rgba(0, 0, 0, 0.55) 45%, transparent 76%)",
              WebkitMaskImage:
                "radial-gradient(175px circle at var(--sky-x, -999px) var(--sky-y, -999px), black 0%, rgba(0, 0, 0, 0.55) 45%, transparent 76%)",
            }}
            aria-hidden="true"
          >
            <KhivaSkylineDrawing className="w-full max-w-[1440px] text-[#3B6116] dark:text-[#F9D56E] drop-shadow-[0_0_8px_rgba(79,122,31,0.45)] dark:drop-shadow-[0_0_10px_rgba(242,193,78,0.55)]" />
          </motion.div>
        )}

        <div className="container max-w-7xl mx-auto px-4 sm:px-6 relative z-10 h-full flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-12">
          <motion.div
            style={shouldReduceMotion ? undefined : { y: textScrollY }}
            className="text-center lg:text-left max-w-2xl space-y-5 sm:space-y-6 lg:-mt-12 xl:-mt-14"
            variants={heroContainer}
            initial="hidden"
            animate={startAnimation || shouldReduceMotion ? "visible" : "hidden"}
          >
            <motion.h1
              variants={heroItem}
              className="text-3xl sm:text-4xl lg:text-5xl xl:text-[52px] font-extrabold tracking-tight leading-[1.15] text-content drop-shadow-md"
            >
              {t("main.title")}
            </motion.h1>

            <motion.p
              variants={heroItem}
              className="text-base sm:text-lg lg:text-xl text-content/85 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal drop-shadow-sm"
            >
              {t(
                "hero.subtitle",
                "Qadimiy Xivada mazali qovunlar, milliy madaniyat va mehmondo‘stlik bayrami.",
              )}
            </motion.p>

            {/* Action Buttons: Circular Play trigger & Festival haqida pill */}
            <motion.div
              variants={heroItem}
              className="flex flex-nowrap sm:flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-3.5 pt-1.5"
            >
              <button
                type="button"
                onClick={() => setIsVideoOpen(true)}
                className="button-primary relative w-10 h-10 sm:w-11 sm:h-11 p-0 rounded-full shadow-sm ring-0 ring-accent/35 hover:ring-[6px] transition-[box-shadow,background-color] duration-300 focus-ring shrink-0"
                title={t(
                  "hero.about_festival_title",
                  "Festival video lavhasini ko'rish",
                )}
                aria-label={t(
                  "hero.about_festival_title",
                  "Festival video lavhasini ko'rish",
                )}
              >
                <Play className="w-4 h-4 sm:w-[18px] sm:h-[18px] ml-0.5 shrink-0 fill-current" aria-hidden="true" />
              </button>

              <Link
                to="/about"
                className="relative inline-flex items-center justify-center gap-1.5 sm:gap-2 h-10 sm:h-11 px-5 sm:px-6 text-xs sm:text-[15px] leading-snug font-semibold text-content hover:text-[#14180F] bg-card/85 hover:bg-accent backdrop-blur-lg shadow-sm rounded-full cursor-pointer focus-ring transition-colors duration-300 whitespace-nowrap"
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
                  {t("hero.about_us", t("navlinks.about", "Festival haqida"))}
                </span>
                <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
              </Link>
            </motion.div>
          </motion.div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24, scale: 0.97 }}
            animate={
              startAnimation || shouldReduceMotion
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 24, scale: 0.97 }
            }
            transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            onClick={handleNextPhrase}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleNextPhrase();
              }
            }}
            role="button"
            tabIndex={0}
            aria-label={t("hero.elder_alt", "Khiva elder holding a melon")}
            className="relative shrink-0 w-[300px] sm:w-[370px] lg:w-[min(410px,56vh)] xl:w-[min(465px,61vh)] pb-4 lg:pb-0 lg:self-end lg:mb-2 cursor-pointer focus-ring rounded-3xl"
          >
            {/* Depth Layer 1 (Back): Warm sunset glow with slowest mouse + scroll parallax */}
            <motion.div
              style={
                shouldReduceMotion
                  ? undefined
                  : { x: glowMouseX, y: glowMouseY }
              }
              className="pointer-events-none absolute inset-0 -z-10"
              aria-hidden="true"
            >
              <div
                className="absolute left-[22%] right-[6%] top-[24%] bottom-[8%] rounded-full blur-3xl opacity-90 dark:opacity-80"
                style={{
                  background:
                    "radial-gradient(ellipse 68% 64% at 50% 50%, rgba(242, 169, 59, 0.42) 0%, rgba(217, 119, 36, 0.24) 44%, rgba(166, 92, 24, 0.06) 72%, transparent 100%)",
                }}
              />
              <div className="absolute left-[30%] right-[14%] top-[34%] bottom-[16%] rounded-full bg-[#E08A2E]/25 dark:bg-[#F2A93B]/20 blur-2xl" />
            </motion.div>

            {/* Depth Layer 2 (Middle): Elder with subtle mouse + downward scroll parallax */}
            <motion.div
              style={shouldReduceMotion ? undefined : { y: elderScrollY }}
              className="relative z-[1]"
            >
              <motion.img
                src="/media/hero-elder.png"
                alt={t("hero.elder_alt", "Khiva elder holding a melon")}
                style={{
                  ...(shouldReduceMotion ? {} : { x: elderMouseX, y: elderMouseY }),
                  maskImage:
                    "linear-gradient(to bottom, black 78%, rgba(0, 0, 0, 0.7) 88%, transparent 100%)",
                  WebkitMaskImage:
                    "linear-gradient(to bottom, black 78%, rgba(0, 0, 0, 0.7) 88%, transparent 100%)",
                }}
                className="w-full h-auto block select-none"
              />
            </motion.div>

            {/* Depth Layer 3 (Front): Separated 3D Thought Cloud with deeper mouse + upward scroll parallax */}
            <motion.div
              style={shouldReduceMotion ? undefined : { y: cloudScrollY }}
              className="select-none absolute -left-[2%] sm:-left-[5%] lg:-left-[6%] top-[1%] sm:top-[0%] lg:-top-[1%] w-[36%] sm:w-[37%] lg:w-[38%] z-[3]"
              aria-hidden="true"
            >
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10, scale: 0.92 }}
                animate={
                  startAnimation || shouldReduceMotion
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { opacity: 0, y: 10, scale: 0.92 }
                }
                transition={{ duration: 0.6, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.div
                  style={
                    shouldReduceMotion
                      ? undefined
                      : { x: cloudMouseX, y: cloudMouseY }
                  }
                  animate={isCloudPopping ? { scale: 1.07 } : { scale: 1 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="hero-float-1 relative w-full">
                    <img
                      src="/media/hero-cloud.png?v=2"
                      alt=""
                      className="w-full h-auto block drop-shadow-sm"
                    />

                    {/* Typewriter Speech Bubble Text centered inside the cloud */}
                    <div className="absolute left-[10%] right-[13%] top-[10%] h-[53%] flex items-center justify-center px-1.5 text-center -rotate-2">
                      <span className="font-display font-extrabold text-[#9A5B13] text-[10.5px] sm:text-[12.5px] lg:text-[13.5px] xl:text-[15px] leading-[1.15] tracking-tight">
                        {displayedText}
                        {!shouldReduceMotion && (
                          <span
                            className="typewriter-cursor inline-block w-[2px] h-[0.95em] bg-[#9A5B13] align-middle ml-0.5 rounded-full"
                            aria-hidden="true"
                          />
                        )}
                      </span>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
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
