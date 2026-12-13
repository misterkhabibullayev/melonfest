import { useEffect, useState } from "react";
import { Play, ChevronRight, CalendarDays, Sprout, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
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
  const shouldReduceMotion = useReducedMotion();

  const rawPhrases = t("hero.bubble_texts", { returnObjects: true });
  const bubblePhrases =
    Array.isArray(rawPhrases) && rawPhrases.length > 0
      ? rawPhrases
      : [t("hero.bubble_text", "Come and taste the melon!")];
  const phrasesKey = bubblePhrases.join("|");

  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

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
      <section className="relative overflow-hidden min-h-[100svh] lg:h-[100svh] lg:min-h-[650px] lg:max-h-[980px] pt-24 pb-28 sm:pb-32 lg:pb-0 flex items-center">
        {/* Khiva Ichan Qala architectural line drawing — smoothly faded at bottom into background */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          animate={
            startAnimation || shouldReduceMotion
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 18 }
          }
          transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute -left-14 right-0 sm:left-0 bottom-0 z-[1] h-[210px] sm:h-[250px] lg:h-[285px] xl:h-[320px]"
          aria-hidden="true"
        >
          <KhivaSkylineDrawing className="w-full h-full text-[#5A5430]/45 dark:text-[#F2C14E]/40" />
        </motion.div>

        <div className="container max-w-7xl mx-auto px-4 sm:px-6 relative z-10 h-full flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-12">
          <motion.div
            className="text-left max-w-2xl space-y-5 sm:space-y-6 lg:-mt-28 xl:-mt-32"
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

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24, scale: 0.97 }}
            animate={
              startAnimation || shouldReduceMotion
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 24, scale: 0.97 }
            }
            transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="relative shrink-0 w-[300px] sm:w-[370px] lg:w-[min(410px,56vh)] xl:w-[min(465px,61vh)] pb-4 lg:pb-0 lg:self-end lg:mb-2"
          >
            {/* Warm layered sunset/honey shadow-glow centered behind the elder (away from the thought cloud) */}
            <div
              className="pointer-events-none absolute left-[22%] right-[6%] top-[24%] bottom-[8%] rounded-full blur-3xl -z-10 opacity-90 dark:opacity-80"
              style={{
                background:
                  "radial-gradient(ellipse 68% 64% at 50% 50%, rgba(242, 169, 59, 0.42) 0%, rgba(217, 119, 36, 0.24) 44%, rgba(166, 92, 24, 0.06) 72%, transparent 100%)",
              }}
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute left-[30%] right-[14%] top-[34%] bottom-[16%] rounded-full bg-[#E08A2E]/25 dark:bg-[#F2A93B]/20 blur-2xl -z-10"
              aria-hidden="true"
            />

            <img
              src="/media/heroimage.png"
              alt={t("hero.elder_alt", "Khiva elder holding a melon")}
              className="w-full h-auto block select-none relative z-[1]"
              style={{
                maskImage:
                  "linear-gradient(to bottom, black 78%, rgba(0, 0, 0, 0.7) 88%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, black 78%, rgba(0, 0, 0, 0.7) 88%, transparent 100%)",
              }}
            />

            {/* Typewriter Speech Bubble Text */}
            <div
              className="pointer-events-none select-none absolute left-[6.5%] top-[9%] w-[30%] h-[20%] flex items-center justify-center px-2 text-center -rotate-3 z-[3]"
              aria-hidden="true"
            >
              <span className="font-display font-extrabold text-[#9A5B13] text-[11px] sm:text-[12.5px] lg:text-[14px] xl:text-[15px] leading-[1.15] tracking-tight">
                {displayedText}
                {!shouldReduceMotion && (
                  <span
                    className="typewriter-cursor inline-block w-[2px] h-[0.95em] bg-[#9A5B13] align-middle ml-0.5 rounded-full"
                    aria-hidden="true"
                  />
                )}
              </span>
            </div>

            {/* Floating Info Card 1: Festival Date (top-right) */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14, scale: 0.96 }}
              animate={
                startAnimation || shouldReduceMotion
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: 14, scale: 0.96 }
              }
              transition={{ duration: 0.55, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-0 sm:-right-3 lg:-right-6 top-[10%] sm:top-[12%] z-20"
            >
              <div className="hero-float-1 flex items-center gap-2.5 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-2xl bg-card/85 dark:bg-card/80 backdrop-blur-md border border-border/80 shadow-lg shadow-black/5 dark:shadow-black/35">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-accent/15 border border-accent/30 flex items-center justify-center shrink-0">
                  <CalendarDays className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#B87D14] dark:text-accent" aria-hidden="true" />
                </div>
                <div className="leading-tight pr-0.5">
                  <div className="text-[11px] sm:text-xs font-extrabold text-content whitespace-nowrap">
                    {t("hero.badge_date_title", "July – August")}
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-muted whitespace-nowrap">
                    {t("hero.badge_date_sub", "Khiva, Uzbekistan")}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Floating Info Card 2: Melon Varieties (bottom-left) */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14, scale: 0.96 }}
              animate={
                startAnimation || shouldReduceMotion
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: 14, scale: 0.96 }
              }
              transition={{ duration: 0.55, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-0 sm:-left-6 lg:-left-10 bottom-[22%] sm:bottom-[24%] z-20"
            >
              <div className="hero-float-2 flex items-center gap-2.5 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-2xl bg-card/85 dark:bg-card/80 backdrop-blur-md border border-border/80 shadow-lg shadow-black/5 dark:shadow-black/35">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center shrink-0">
                  <Sprout className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-primary" aria-hidden="true" />
                </div>
                <div className="leading-tight pr-0.5">
                  <div className="text-[11px] sm:text-xs font-extrabold text-content whitespace-nowrap">
                    {t("hero.badge_varieties_title", "160+ Varieties")}
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-muted whitespace-nowrap">
                    {t("hero.badge_varieties_sub", "Sweet Khorezm harvest")}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Floating Info Card 3: Free Entry (bottom-right) */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14, scale: 0.96 }}
              animate={
                startAnimation || shouldReduceMotion
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: 14, scale: 0.96 }
              }
              transition={{ duration: 0.55, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-0 sm:-right-3 lg:-right-5 bottom-[7%] sm:bottom-[9%] z-20"
            >
              <div className="hero-float-3 flex items-center gap-2.5 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-2xl bg-card/85 dark:bg-card/80 backdrop-blur-md border border-border/80 shadow-lg shadow-black/5 dark:shadow-black/35">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-accent/15 border border-accent/30 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#B87D14] dark:text-accent" aria-hidden="true" />
                </div>
                <div className="leading-tight pr-0.5">
                  <div className="text-[11px] sm:text-xs font-extrabold text-content whitespace-nowrap">
                    {t("hero.badge_entry_title", "Free Entry")}
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-muted whitespace-nowrap">
                    {t("hero.badge_entry_sub", "Arda Khiva • Ichan Qala")}
                  </div>
                </div>
              </div>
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
