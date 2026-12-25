import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Compass,
  Contrast,
  Eye,
  LogIn,
  MapPin,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { useAccessibility } from '../context/AccessibilityContext';
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap';
import { SiteSearchModal } from './SiteSearchModal';

export const HEADER_SURFACE_EVENT = 'qovunsayli:header-surface';

export const Header = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const {
    theme,
    toggleTheme,
    grayscale,
    toggleGrayscale,
    textSize,
    changeTextSize,
  } = useAccessibility();

  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [a11yMenuOpen, setA11yMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // 'hero' (transparent over hero video), 'photo' (transparent over expanded about2.webp),
  // or 'canvas' (adaptive Light/Dark translucent header over normal canvas)
  const [surfaceMode, setSurfaceMode] = useState('hero');

  const desktopLangRef = useRef(null);
  const mobileLangRef = useRef(null);
  const desktopA11yRef = useRef(null);
  const mobileA11yRef = useRef(null);
  const drawerRef = useRef(null);

  useDialogFocusTrap(mobileOpen, drawerRef, {
    onClose: () => setMobileOpen(false),
  });

  const isHome = location.pathname === '/';

  const activeLangCode = String(i18n.language || 'en')
    .slice(0, 2)
    .toLowerCase();
  const activeLang =
    siteConfig.languages.find((l) => l.code === activeLangCode) ||
    siteConfig.languages[0];

  useEffect(() => {
    setMobileOpen(false);
    setLangMenuOpen(false);
    setA11yMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isHome) {
      setSurfaceMode('canvas');
      return undefined;
    }

    let sectionMode = 'canvas';

    const syncMode = () => {
      const heroThreshold = Math.max(0, window.innerHeight - 130);
      if (window.scrollY < heroThreshold) {
        setSurfaceMode('hero');
      } else {
        setSurfaceMode(sectionMode);
      }
    };

    const handleSurfaceEvent = (e) => {
      const next = e?.detail?.mode;
      if (next === 'photo' || next === 'canvas') {
        sectionMode = next;
        syncMode();
      }
    };

    syncMode();
    window.addEventListener('scroll', syncMode, { passive: true });
    window.addEventListener('resize', syncMode);
    window.addEventListener(HEADER_SURFACE_EVENT, handleSurfaceEvent);

    return () => {
      window.removeEventListener('scroll', syncMode);
      window.removeEventListener('resize', syncMode);
      window.removeEventListener(HEADER_SURFACE_EVENT, handleSurfaceEvent);
    };
  }, [isHome]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  useEffect(() => {
    const handlePointerDown = (e) => {
      const target = e.target;
      const inLang =
        desktopLangRef.current?.contains(target) ||
        mobileLangRef.current?.contains(target);
      const inA11y =
        desktopA11yRef.current?.contains(target) ||
        mobileA11yRef.current?.contains(target);

      if (!inLang) setLangMenuOpen(false);
      if (!inA11y) setA11yMenuOpen(false);
    };

    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        setLangMenuOpen(false);
        setA11yMenuOpen(false);
        return;
      }
      if (e.key === 'Escape') {
        setLangMenuOpen(false);
        setA11yMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLanguageSelect = (code) => {
    i18n.changeLanguage(code);
    try {
      localStorage.setItem('i18nextLng', code);
    } catch {
      // Ignore storage failures in restricted contexts
    }
    setLangMenuOpen(false);
  };

  // Transparent white/gold mode over dark video hero & expanded photo; Light/Dark adaptive over canvas (no blur / no background fill on home)
  const isOverMedia = isHome && (surfaceMode === 'hero' || surfaceMode === 'photo');

  const headerBg = isHome
    ? 'bg-transparent'
    : 'bg-[#FAF8F3] dark:bg-[#06181D]';

  const inkPrimary = isOverMedia
    ? 'text-white'
    : 'text-[#13262A] dark:text-[#F1F6F6]';
  const inkSecondary = isOverMedia
    ? 'text-white/90 hover:text-[#F5C962]'
    : 'text-[#2E4A50] hover:text-[#0D4A53] dark:text-[#A9C2C6] dark:hover:text-[#F5C962]';
  const borderRule = isOverMedia
    ? 'border-[#F5C962]/25'
    : 'border-[#D6DEDC] dark:border-[#F5C962]/20';
  const lineGradientLeft = isOverMedia
    ? 'bg-gradient-to-r from-[#F5C962]/15 via-[#F5C962]/55 to-[#F5C962]/80'
    : 'bg-gradient-to-r from-[#0D4A53]/10 via-[#EAB343]/55 to-[#EAB343]';
  const lineGradientRight = isOverMedia
    ? 'bg-gradient-to-l from-[#F5C962]/15 via-[#F5C962]/55 to-[#F5C962]/80'
    : 'bg-gradient-to-l from-[#0D4A53]/10 via-[#EAB343]/55 to-[#EAB343]';
  const controlTone = isOverMedia
    ? 'border-white/25 text-white hover:border-[#F5C962]/80 hover:bg-[#EAB343]/15'
    : 'border-[#13262A]/20 dark:border-white/20 text-[#13262A] dark:text-[#F1F6F6] hover:border-[#EAB343] hover:bg-[#EAB343]/12';
  const accentIcon = isOverMedia
    ? 'text-[#F5C962]'
    : 'text-[#C88312] dark:text-[#F5C962]';

  const renderAccessibilityPopover = () => (
    <div
      role="dialog"
      aria-label={t('ui.accessibility')}
      className="absolute right-0 top-full mt-2.5 w-64 rounded-xl border border-[#D6DEDC] dark:border-[#223B40] bg-white dark:bg-[#102024] p-4 text-[#13262A] dark:text-[#F1F6F6] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.38)] z-50"
    >
      <div className="space-y-4">
        <div>
          <p className="mb-2 text-xs font-semibold text-[#2E4A50] dark:text-[#A9C2C6]">
            {t('ui.theme_select')}
          </p>
          <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-[#D6DEDC] dark:border-[#223B40] bg-[#FAF8F3] dark:bg-[#0C1719] p-1">
            <button
              type="button"
              onClick={() => toggleTheme('light')}
              className={[
                'flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors',
                theme === 'light'
                  ? 'bg-[#EAB343] text-[#13221C] shadow-sm'
                  : 'text-[#2E4A50] dark:text-[#A9C2C6] hover:text-[#13262A] dark:hover:text-white',
              ].join(' ')}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('ui.theme_light')}</span>
            </button>
            <button
              type="button"
              onClick={() => toggleTheme('dark')}
              className={[
                'flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors',
                theme === 'dark'
                  ? 'bg-[#EAB343] text-[#13221C] shadow-sm'
                  : 'text-[#2E4A50] dark:text-[#A9C2C6] hover:text-[#13262A] dark:hover:text-white',
              ].join(' ')}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('ui.theme_dark')}</span>
            </button>
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold text-[#2E4A50] dark:text-[#A9C2C6]">
            {t('ui.font_size')}
          </p>
          <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-[#D6DEDC] dark:border-[#223B40] bg-[#FAF8F3] dark:bg-[#0C1719] p-1">
            {[
              { id: 'small', label: 'A-', aria: t('ui.font_size_small') },
              { id: 'normal', label: 'A', aria: t('ui.font_size_normal') },
              { id: 'large', label: 'A+', aria: t('ui.font_size_large') },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-label={opt.aria}
                aria-pressed={textSize === opt.id}
                onClick={() => changeTextSize(opt.id)}
                className={[
                  'rounded-md py-1.5 text-xs font-semibold transition-colors',
                  textSize === opt.id
                    ? 'bg-[#EAB343] text-[#13221C]'
                    : 'text-[#2E4A50] dark:text-[#A9C2C6] hover:text-[#13262A] dark:hover:text-white',
                ].join(' ')}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={grayscale}
          onClick={() => toggleGrayscale()}
          className="flex w-full items-center justify-between rounded-lg border border-[#D6DEDC] dark:border-[#223B40] bg-[#FAF8F3] dark:bg-[#0C1719] px-3 py-2 text-xs font-medium text-[#13262A] dark:text-[#F1F6F6] transition-colors hover:border-[#EAB343]"
        >
          <span className="flex items-center gap-2">
            <Contrast
              className="h-3.5 w-3.5 text-[#C88312] dark:text-[#F5C962]"
              aria-hidden="true"
            />
            <span>{t('ui.grayscale')}</span>
          </span>
          <span
            aria-hidden="true"
            className={[
              'relative inline-flex h-5 w-9 items-center rounded-full transition-colors',
              grayscale ? 'bg-[#EAB343]' : 'bg-[#CBD5D2] dark:bg-[#2A454B]',
            ].join(' ')}
          >
            <span
              className={[
                'inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform',
                grayscale ? 'translate-x-4' : 'translate-x-1',
              ].join(' ')}
            />
          </span>
        </button>
      </div>
    </div>
  );

  const renderLanguageMenu = () => (
    <div
      role="menu"
      aria-label={t('ui.change_language')}
      className="absolute right-0 top-full mt-2.5 w-44 rounded-xl border border-[#D6DEDC] dark:border-[#223B40] bg-white dark:bg-[#102024] py-1.5 text-[#13262A] dark:text-[#F1F6F6] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.38)] z-50"
    >
      {siteConfig.languages.map((lang) => {
        const isCurrent = lang.code === activeLang.code;
        return (
          <button
            key={lang.code}
            type="button"
            role="menuitemradio"
            aria-checked={isCurrent}
            onClick={() => handleLanguageSelect(lang.code)}
            className={[
              'flex w-full items-center justify-between px-3.5 py-2 text-left text-[13px] transition-colors',
              isCurrent
                ? 'bg-[#EAB343]/15 text-[#9A6306] dark:text-[#F5C962] font-semibold'
                : 'text-[#13262A] dark:text-[#F1F6F6] hover:bg-[#FAF8F3] dark:hover:bg-[#162C31]',
            ].join(' ')}
          >
            <span className="flex items-center gap-2.5">
              <img
                src={lang.flag}
                alt=""
                aria-hidden="true"
                className="h-3.5 w-5 rounded-[2px] object-cover ring-1 ring-black/10"
              />
              <span>{lang.label}</span>
            </span>
            {isCurrent && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      <header
        className={[
          'fixed top-0 inset-x-0 z-50 w-full transition-colors duration-300',
          headerBg,
        ].join(' ')}
      >
        {/* TIER 1: Logo Header with Mathematically Equal-Width Left & Right Sides */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-5 py-2.5 lg:py-3">
            {/* Left Side (exact 1fr width matching Right Side) */}
            <div className="flex w-full min-w-0 items-center gap-3">
              {/* Mobile Left Controls */}
              <div className="flex items-center gap-1.5 lg:hidden">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  aria-label={t('ui.open_menu')}
                  aria-expanded={mobileOpen}
                  aria-controls="mobile-nav-drawer"
                  className={[
                    'inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors',
                    controlTone,
                  ].join(' ')}
                >
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  aria-label={t('search.button_label')}
                  className={[
                    'inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors',
                    controlTone,
                  ].join(' ')}
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Desktop Left Controls: Location + Khiva 360° + Symmetric Brand-Gold Hairline */}
              <div className="hidden lg:flex w-full min-w-0 items-center gap-3">
                <a
                  href={siteConfig.arda_khiva_map_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={t('header.open_map')}
                  className={[
                    'inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors',
                    controlTone,
                  ].join(' ')}
                >
                  <MapPin className={`h-3.5 w-3.5 shrink-0 ${accentIcon}`} aria-hidden="true" />
                  <span>{t('footer.location_footer')}</span>
                </a>

                <a
                  href={siteConfig.khiva_360}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={t('header.khiva_360_title')}
                  className={[
                    'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors',
                    controlTone,
                  ].join(' ')}
                >
                  <Compass className={`h-3.5 w-3.5 shrink-0 ${accentIcon}`} aria-hidden="true" />
                  <span>{t('contact.virtual_tour')}</span>
                  <ArrowUpRight className={`h-3.5 w-3.5 shrink-0 ${accentIcon}`} aria-hidden="true" />
                </a>

                <div
                  aria-hidden="true"
                  className="flex flex-1 min-w-[20px] items-center"
                >
                  <span className={`h-px flex-1 ${lineGradientLeft}`} />
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#F5C962]" />
                </div>
              </div>
            </div>

            {/* Center: Pure Logo Emblem ONLY (No text below) */}
            <Link
              to="/"
              aria-label={t('ui.home_link')}
              className="group flex items-center justify-center px-1 sm:px-2 focus-visible:rounded-full"
            >
              <img
                src="/media/logo.png"
                alt={siteConfig.title}
                className="h-11 sm:h-12 lg:h-14 w-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.32)] transition-transform duration-300 ease-out group-hover:scale-105"
              />
            </Link>

            {/* Right Side (exact 1fr width matching Left Side) */}
            <div className="flex w-full min-w-0 items-center justify-end gap-3">
              {/* Desktop Right Controls: Symmetric Brand-Gold Hairline + Maxsus imkoniyatlar + Kirish */}
              <div className="hidden lg:flex w-full min-w-0 items-center justify-end gap-3">
                <div
                  aria-hidden="true"
                  className="flex flex-1 min-w-[20px] items-center"
                >
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#F5C962]" />
                  <span className={`h-px flex-1 ${lineGradientRight}`} />
                </div>

                <div ref={desktopA11yRef} className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setA11yMenuOpen((prev) => !prev);
                      setLangMenuOpen(false);
                    }}
                    aria-expanded={a11yMenuOpen}
                    aria-haspopup="dialog"
                    className={[
                      'inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors',
                      controlTone,
                    ].join(' ')}
                  >
                    <Eye className={`h-4 w-4 shrink-0 ${accentIcon}`} aria-hidden="true" />
                    <span>{t('ui.accessibility')}</span>
                  </button>
                  {a11yMenuOpen && renderAccessibilityPopover()}
                </div>

                <Link
                  to="/login"
                  className="btn-brand-primary inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-[13px] font-semibold whitespace-nowrap"
                >
                  <LogIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t('ui.login')}</span>
                </Link>
              </div>

              {/* Mobile Right Controls: Accessibility + Language */}
              <div className="flex items-center gap-1.5 lg:hidden">
                <div ref={mobileA11yRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setA11yMenuOpen((prev) => !prev);
                      setLangMenuOpen(false);
                    }}
                    aria-label={t('ui.accessibility')}
                    aria-expanded={a11yMenuOpen}
                    aria-haspopup="dialog"
                    className={[
                      'inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors',
                      controlTone,
                    ].join(' ')}
                  >
                    <Eye className={`h-4 w-4 ${accentIcon}`} aria-hidden="true" />
                  </button>
                  {a11yMenuOpen && renderAccessibilityPopover()}
                </div>

                <div ref={mobileLangRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setLangMenuOpen((prev) => !prev);
                      setA11yMenuOpen(false);
                    }}
                    aria-expanded={langMenuOpen}
                    aria-haspopup="menu"
                    aria-label={t('ui.change_language')}
                    className={[
                      'inline-flex h-10 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors',
                      controlTone,
                    ].join(' ')}
                  >
                    <img
                      src={activeLang.flag}
                      alt=""
                      aria-hidden="true"
                      className="h-3 w-4 rounded-[2px] object-cover ring-1 ring-black/15"
                    />
                    <span>{activeLang.short}</span>
                    <ChevronDown
                      className={[
                        'h-3 w-3 transition-transform duration-200',
                        langMenuOpen ? 'rotate-180' : '',
                      ].join(' ')}
                      aria-hidden="true"
                    />
                  </button>
                  {langMenuOpen && renderLanguageMenu()}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* TIER 2: Full-Width Navbar Spreading Below Logo Header (Desktop) */}
        <div className={`hidden lg:block border-t border-b ${borderRule}`}>
          <div className="mx-auto flex h-11 max-w-7xl items-center justify-between gap-6 px-6">
            {/* Primary Navigation Links */}
            <nav
              aria-label="Primary navigation"
              className="flex items-center gap-5 xl:gap-8 min-w-0"
            >
              {siteConfig.navLinks.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    [
                      'group relative py-2.5 text-[13.5px] xl:text-[14.5px] font-medium tracking-[0.01em] whitespace-nowrap transition-colors duration-200',
                      isActive
                        ? isOverMedia
                          ? 'text-[#F5C962] font-semibold'
                          : 'text-[#9A6306] dark:text-[#F5C962] font-semibold'
                        : inkSecondary,
                    ].join(' ')
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{t(item.titleKey)}</span>
                      <span
                        aria-hidden="true"
                        className={[
                          'pointer-events-none absolute inset-x-0 bottom-0 h-[2px] rounded-full transition-transform duration-200 origin-center',
                          isActive
                            ? 'scale-x-100 bg-[#EAB343]'
                            : 'scale-x-0 bg-[#EAB343]/75 group-hover:scale-x-100',
                        ].join(' ')}
                      />
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            {/* Right Side of Navbar: Language Button + Search Button */}
            <div className="flex items-center gap-2 shrink-0">
              <div ref={desktopLangRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setLangMenuOpen((prev) => !prev);
                    setA11yMenuOpen(false);
                  }}
                  aria-expanded={langMenuOpen}
                  aria-haspopup="menu"
                  aria-label={t('ui.change_language')}
                  className={[
                    'inline-flex h-8 items-center gap-2 rounded-full border px-3 text-xs font-semibold transition-colors',
                    controlTone,
                  ].join(' ')}
                >
                  <img
                    src={activeLang.flag}
                    alt=""
                    aria-hidden="true"
                    className="h-3.5 w-5 rounded-[2px] object-cover ring-1 ring-black/15"
                  />
                  <span>{activeLang.short}</span>
                  <ChevronDown
                    className={[
                      `h-3.5 w-3.5 transition-transform duration-200 ${accentIcon}`,
                      langMenuOpen ? 'rotate-180' : '',
                    ].join(' ')}
                    aria-hidden="true"
                  />
                </button>
                {langMenuOpen && renderLanguageMenu()}
              </div>

              <button
                type="button"
                onClick={() => {
                  setSearchOpen(true);
                  setLangMenuOpen(false);
                  setA11yMenuOpen(false);
                }}
                aria-label={t('search.button_label')}
                title={`${t('search.button_label')} (Ctrl+K)`}
                className={[
                  'inline-flex h-8 items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors',
                  controlTone,
                ].join(' ')}
              >
                <Search className={`h-3.5 w-3.5 ${accentIcon}`} aria-hidden="true" />
                <kbd
                  className={`hidden xl:inline-block font-sans text-[11px] opacity-85 ${inkPrimary}`}
                >
                  Ctrl K
                </kbd>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t('ui.open_menu')}
          id="mobile-nav-drawer"
        >
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-[#061519]/65 backdrop-blur-sm"
            aria-hidden="true"
          />

          <div
            ref={drawerRef}
            className="fixed inset-y-0 left-0 flex w-full max-w-[320px] flex-col border-r border-[#D6DEDC] dark:border-[#223B40] bg-white dark:bg-[#102024] text-[#13262A] dark:text-[#F1F6F6] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#F5C962]/25 bg-[#0D4A53] dark:bg-[#081417] px-5 py-3.5 text-white">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                aria-label={t('ui.home_link')}
                className="flex items-center"
              >
                <img
                  src="/media/logo.png"
                  alt={siteConfig.title}
                  className="h-10 w-auto object-contain"
                />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label={t('ui.close_menu')}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-white/90 hover:bg-white/10 transition-colors"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-5">
              <nav aria-label="Mobile navigation" className="space-y-1">
                {siteConfig.navLinks.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      [
                        'flex items-center justify-between rounded-lg px-3.5 py-3 text-[15px] font-medium transition-colors',
                        isActive
                          ? 'bg-[#EAB343]/15 text-[#9A6306] dark:text-[#F5C962] font-semibold'
                          : 'text-[#13262A] dark:text-[#F1F6F6] hover:bg-[#FAF8F3] dark:hover:bg-[#162C31]',
                      ].join(' ')
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span>{t(item.titleKey)}</span>
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rotate-45 bg-[#EAB343]"
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </nav>

              <div className="mt-6 space-y-2.5 border-t border-[#D6DEDC] dark:border-[#223B40] pt-5">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-brand-primary flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>{t('ui.login')}</span>
                </Link>

                <a
                  href={siteConfig.khiva_360}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-[#D6DEDC] dark:border-[#223B40] bg-[#FAF8F3] dark:bg-[#0C1719] px-3.5 py-2.5 text-sm font-medium text-[#13262A] dark:text-[#F1F6F6]"
                >
                  <span className="flex items-center gap-2">
                    <Compass className="h-4 w-4 text-[#C88312] dark:text-[#F5C962]" aria-hidden="true" />
                    <span>{t('contact.virtual_tour')}</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#C88312] dark:text-[#F5C962]" aria-hidden="true" />
                </a>

                <a
                  href={siteConfig.arda_khiva_map_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-[#2E4A50] dark:text-[#A9C2C6] hover:text-[#13262A] dark:hover:text-white transition-colors"
                >
                  <MapPin className="h-4 w-4 text-[#C88312] dark:text-[#F5C962]" aria-hidden="true" />
                  <span>{t('footer.location_footer')}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Site-wide Search Modal */}
      <SiteSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
    </>
  );
};
