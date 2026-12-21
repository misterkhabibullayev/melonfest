import { Eye, Moon, Sun, Type } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useAccessibility } from "../context/AccessibilityContext";
import { MobileBottomSheet, useIsMobile } from "./MobileBottomSheet";

export const AccessibilityModal = ({ isOverHero = false }) => {
  const { t } = useTranslation();
  const {
    theme,
    toggleTheme,
    grayscale,
    toggleGrayscale,
    textSize,
    changeTextSize,
  } = useAccessibility();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const closeTimerRef = useRef(null);
  const isMobile = useIsMobile();

  const isDesktopMouse = (e) =>
    !isMobile &&
    e.pointerType === "mouse" &&
    typeof window !== "undefined" &&
    window.innerWidth >= 1024 &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const cancelScheduledClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handlePointerEnter = (e) => {
    if (!isDesktopMouse(e)) return;
    cancelScheduledClose();
    setIsOpen(true);
  };

  const handlePointerLeave = (e) => {
    if (!isDesktopMouse(e)) return;
    cancelScheduledClose();
    closeTimerRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 150);
  };

  useEffect(() => {
    return () => cancelScheduledClose();
  }, []);

  useEffect(() => {
    if (isMobile) return;
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobile]);

  const controlsContent = (
    <div className="space-y-5">
      {/* Font Size */}
      <div className="space-y-2">
        <label className="text-xs font-semibold flex items-center gap-1.5 text-content">
          <Type className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
          <span>{t("ui.font_size", "Yozuv o'lchami")}</span>
        </label>
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-body border border-border">
          {[
            {
              key: "small",
              label: "A-",
              title: t("ui.font_size_small", "Kichik yozuv o'lchami"),
            },
            {
              key: "normal",
              label: "A",
              title: t("ui.font_size_normal", "O'rta yozuv o'lchami"),
            },
            {
              key: "large",
              label: "A+",
              title: t("ui.font_size_large", "Katta yozuv o'lchami"),
            },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => changeTextSize(item.key)}
              className={`py-2.5 sm:py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer focus-ring ${
                textSize === item.key
                  ? "bg-primary text-primary-foreground"
                  : "text-muted hover:text-content hover:bg-card"
              }`}
              title={item.title}
              aria-label={item.title}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Theme Select */}
      <div className="space-y-2">
        <label className="text-xs font-semibold flex items-center gap-1.5 text-content">
          {theme === "dark" ? (
            <Moon className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
          ) : (
            <Sun className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
          )}
          <span>{t("ui.theme_select", "Mavzuni tanlang")}</span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => toggleTheme("light")}
            className={`flex items-center justify-center gap-2 py-2.5 sm:py-2 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer focus-ring ${
              theme === "light"
                ? "border-primary bg-primary/15 text-primary font-bold"
                : "border-border bg-body text-muted hover:bg-primary/10 hover:text-content"
            }`}
            aria-pressed={theme === "light"}
            title={t("ui.theme_light", "Kunduzgi")}
            aria-label={t("ui.theme_light", "Kunduzgi")}
          >
            <Sun className="w-4 h-4 text-accent" aria-hidden="true" />
            <span>{t("ui.theme_light", "Kunduzgi")}</span>
          </button>
          <button
            type="button"
            onClick={() => toggleTheme("dark")}
            className={`flex items-center justify-center gap-2 py-2.5 sm:py-2 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer focus-ring ${
              theme === "dark"
                ? "border-primary bg-primary/15 text-primary font-bold"
                : "border-border bg-body text-muted hover:bg-primary/10 hover:text-content"
            }`}
            aria-pressed={theme === "dark"}
            title={t("ui.theme_dark", "Tungi")}
            aria-label={t("ui.theme_dark", "Tungi")}
          >
            <Moon className="w-4 h-4 text-primary" aria-hidden="true" />
            <span>{t("ui.theme_dark", "Tungi")}</span>
          </button>
        </div>
      </div>

      {/* Grayscale Mode */}
      <button
        type="button"
        role="switch"
        aria-checked={grayscale}
        onClick={() => toggleGrayscale()}
        className="w-full pt-3 border-t border-border flex items-center justify-between text-left select-none cursor-pointer focus-ring rounded-lg"
        title={t("ui.grayscale", "Oq-qora rejim")}
        aria-label={t("ui.grayscale", "Oq-qora rejim")}
      >
        <div>
          <span className="text-xs font-semibold block text-content">
            {t("ui.grayscale", "Oq-qora rejim")}
          </span>
          <span className="text-[11px] sm:text-[10px] text-muted">
            Körişni yengillaştiriş
          </span>
        </div>
        <span
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors shrink-0 ${
            grayscale ? "bg-primary" : "bg-border"
          }`}
          aria-hidden="true"
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-surface transition-transform ${
              grayscale ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </span>
      </button>
    </div>
  );

  return (
    <div
      className="relative"
      ref={dropdownRef}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <button
        type="button"
        onClick={(e) => {
          // On desktop mouse, hover already opens/closes the popover cleanly
          if (
            !isMobile &&
            e.detail > 0 &&
            window.innerWidth >= 1024 &&
            window.matchMedia("(hover: hover) and (pointer: fine)").matches
          ) {
            setIsOpen(true);
            return;
          }
          setIsOpen((prev) => !prev);
        }}
        title={t("ui.accessibility", "Maxsus imkoniyatlar")}
        className={`p-2 rounded-xl transition-colors flex items-center justify-center cursor-pointer focus-ring ${
          isOpen || grayscale
            ? "text-primary bg-primary/10"
            : "text-muted hover:text-primary hover:bg-primary/10"
        }`}
        aria-label={t("ui.accessibility", "Maxsus imkoniyatlar")}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
      >
        <Eye
          className="w-4 h-4 sm:w-[18px] sm:h-[18px] stroke-[2]"
          aria-hidden="true"
        />
      </button>

      {/* Desktop / Tablet Anchored Popover (pt-2 hover bridge prevents accidental close across gap) */}
      {isOpen && !isMobile && (
        <div className="hidden sm:block absolute right-0 top-full pt-2 z-[200]">
          <div
            className="w-72 max-w-[calc(100vw-2rem)] p-5 rounded-2xl bg-card border border-border shadow-2xl shadow-black/10 dark:shadow-black/60 animate-in fade-in zoom-in-95 duration-150"
            role="dialog"
            aria-label={t("ui.accessibility", "Maxsus imkoniyatlar")}
          >
            <div className="pb-3 mb-4 border-b border-border">
              <h4 className="font-bold text-sm text-content">
                {t("ui.accessibility", "Maxsus imkoniyatlar")}
              </h4>
              <p className="text-[11px] text-muted">
                Sayt körinişini özingizga moslang
              </p>
            </div>
            {controlsContent}
          </div>
        </div>
      )}

      {/* Mobile Bottom Sheet Drawer */}
      <MobileBottomSheet
        isOpen={isOpen && isMobile}
        onClose={() => setIsOpen(false)}
        title={t("ui.accessibility", "Maxsus imkoniyatlar")}
        subtitle="Sayt körinişini özingizga moslang"
        closeLabel={t("section.close", "Yopiş")}
      >
        {controlsContent}
      </MobileBottomSheet>
    </div>
  );
};
