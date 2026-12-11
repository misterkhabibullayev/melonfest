import {
  ChevronDown,
  CircleUser,
  LogOut,
  Menu,
  Ticket,
  User,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, useLocation } from "react-router-dom";
import { siteConfig } from "../config/siteConfig";
import { useAuth } from "../context/AuthContext";
import { AccessibilityModal } from "./AccessibilityModal";
import { LanguageDropdown } from "./LanguageDropdown";
import { MobileDrawer } from "./MobileDrawer";

export const Header = () => {
  const { t } = useTranslation();
  const { user, logoutUser } = useAuth();
  const { pathname } = useLocation();
  const isHomePage = pathname === "/";

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  const isOverHero = isHomePage;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      {/* ================= MAIN NAVIGATION ROW ================= */}
      <header
        className={`${
          isHomePage ? "fixed left-0 right-0" : "sticky"
        } top-3 sm:top-5 z-50 px-3 sm:px-5 lg:px-6`}
      >
        <div
          className={`backdrop-blur-lg mx-auto max-w-7xl rounded-[28px] sm:rounded-[40px] border border-border/70 shadow-sm ${
            isOverHero ? "bg-card/85" : "bg-card/95"
          }`}
        >
          <div className="px-3 sm:px-6">
            <div className="flex items-center justify-between py-2 sm:py-3 gap-2 sm:gap-4">
            {/* Logo and Mobile Toggle */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              {/* Mobile Menu Hamburger Button */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="xl:hidden p-2 rounded-full transition-colors focus-ring cursor-pointer min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center border bg-body hover:bg-accent hover:text-accent-foreground hover:border-accent text-content border-border shrink-0"
                title={t("ui.open_menu", "Mobil menyuni ochish")}
                aria-label={t("ui.open_menu", "Mobil menyuni ochish")}
              >
                <Menu className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" aria-hidden="true" />
              </button>

              {/* Authentic Logo */}
              <Link
                to="/"
                className="flex items-center gap-2 sm:gap-3 group focus-ring rounded-xl p-0.5 sm:p-1 min-w-0"
                title={t("ui.home_link", "Qovun sayli bosh sahifasi")}
                aria-label={t("ui.home_link", "Qovun sayli bosh sahifasi")}
              >
                <img
                  src="/media/logo.png"
                  alt="Qovun sayli logotipi"
                  className="h-9 sm:h-12 md:h-14 w-auto object-contain shrink-0"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "/media/logo.png";
                  }}
                />
                <div className="flex flex-col leading-tight min-w-0">
                  <span
                    className="text-sm sm:text-lg font-black tracking-wide transition-colors text-content truncate"
                  >
                    Qovun Sayli
                  </span>
                  <span
                    className="text-[10px] sm:text-xs tracking-wider font-medium transition-colors text-primary"
                  >
                    festivali
                  </span>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation Links */}
            <nav
              className="hidden xl:flex items-center gap-1 lg:gap-2"
              aria-label="Asosiy menyu"
            >
              {siteConfig.navLinks.map((item) => {
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/"}
                    className={({ isActive }) =>
                      `px-3 py-1.5 rounded-xl text-xs font-semibold transition-all relative group cursor-pointer focus-ring ${
                        isActive
                          ? "text-primary"
                          : "text-content hover:text-primary"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span>{t(item.titleKey)}</span>
                        {isActive && (
                          <span
                            className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-primary"
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>

            {/* Right Utilities & User Auth Action */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="flex items-center gap-1 sm:gap-1.5">
                <AccessibilityModal isOverHero={isOverHero} />
                <LanguageDropdown isOverHero={isOverHero} />
              </div>

              <span
                className="w-[1px] h-5 shrink-0 mx-0.5 sm:mx-1 transition-colors bg-border"
                aria-hidden="true"
              />

              {user ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-2 py-1.5 px-3 sm:py-2 sm:px-3.5 rounded-xl border transition-all focus-ring cursor-pointer bg-primary/15 hover:bg-primary/25 border-primary/30 hover:border-primary/50 text-content"
                    aria-expanded={isUserMenuOpen}
                    aria-haspopup="true"
                    title={t("ui.user_menu", "Foydalanuvchi menyusi")}
                    aria-label={t("ui.user_menu", "Foydalanuvchi menyusi")}
                  >
                    <div
                      className="w-6 h-6 rounded-full bg-primary text-primary-foreground font-black flex items-center justify-center text-[10px]"
                      aria-hidden="true"
                    >
                      {user.first_name?.[0]}
                      {user.last_name?.[0]}
                    </div>
                    <span className="hidden sm:inline text-xs font-bold">
                      {user.first_name}
                    </span>
                    <ChevronDown
                      className="w-3.5 h-3.5 text-muted"
                      aria-hidden="true"
                    />
                  </button>

                  {isUserMenuOpen && (
                    <div className="card absolute right-0 mt-2 w-56 p-2 z-[200] shadow-2xl border border-border backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150">
                      <div className="p-2.5 border-b border-border">
                        <div className="font-bold text-xs text-content">
                          {user.first_name} {user.last_name}
                        </div>
                        <div className="text-[10px] text-muted truncate">
                          {user.email}
                        </div>
                      </div>
                      <div className="py-1">
                        <Link
                          to="/profile"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg text-muted hover:bg-body hover:text-content transition-colors cursor-pointer"
                        >
                          <User className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t("ui.profile", "Profil")}</span>
                        </Link>
                        <Link
                          to="/tickets/me"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg text-muted hover:bg-body hover:text-content transition-colors cursor-pointer"
                        >
                          <Ticket className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t("ui.my_tickets", "Chiptalarim")}</span>
                        </Link>
                      </div>
                      <div className="pt-1 border-t border-border">
                        <button
                          onClick={() => {
                            logoutUser();
                            setIsUserMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg text-urgent hover:bg-urgent/10 transition-colors cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t("ui.logout", "Chiqish")}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="button-primary group gap-0 sm:gap-2 p-2 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm border border-transparent focus-ring shrink-0"
                  title={t("ui.login", "Kirish")}
                  aria-label={t("ui.login", "Kirish")}
                >
                  <CircleUser
                    className="w-[18px] h-[18px] sm:w-4 sm:h-4 shrink-0 stroke-[2.2]"
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">{t("ui.login", "Kirish")}</span>
                </Link>
              )}
            </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <MobileDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
    </>
  );
};
