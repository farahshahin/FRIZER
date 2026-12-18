
import { useState, useEffect } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useNomination } from "../hooks/useNomination";
import useIsMobile from "../hooks/useMobile";

import EnglishLogo from "../assets/english.png";
import ArabicLogo from "../assets/arabic.png";

const linkClass = ({ isActive }) =>
    `frizer-link ${isActive ? "active" : ""}`;

const LanguageButton = ({ isArabic, onClick, tabIndex }) => (
    <button
        type="button"
        className="frizer-language"
        onClick={onClick}
        tabIndex={tabIndex}
        aria-label={isArabic ? "Change language to English" : "تغيير اللغة للعربية"}
    >
        <i className="bi bi-globe2" aria-hidden="true"></i>
        <span>{isArabic ? "English" : "العربية"}</span>
        <i className="bi bi-arrow-left-right language-arrow" aria-hidden="true"></i>
    </button>
);

const StartButton = ({ label, onClick }) => (
    <button
        type="button"
        className="frizer-start-btn"
        onClick={onClick}
    >
        <span>{label}</span>
        <i className="bi bi-arrow-up-right" aria-hidden="true"></i>
    </button>
);

const NavigationLinks = ({ isArabic, t, closeMenu }) => (
    <>
        <NavLink
            to="/"
            end
            className={linkClass}
            onClick={closeMenu}
        >
            {isArabic ? "الرئيسية" : "Home"}
        </NavLink>

        <NavLink
            to="/feedback?mode=nomination"
            className={linkClass}
            onClick={closeMenu}
        >
            {t("navbar.nomination")}
        </NavLink>

        <NavLink
            to="/feedback"
            className={linkClass}
            onClick={closeMenu}
        >
            {isArabic ? "أعطي رأيك" : "Give feedback"}
        </NavLink>
    </>
);


export default function Navbar() {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { reset } = useNomination();
    const inFlow = ["/feedback","/nomination","/guess","/invite"].includes(pathname);
    const leave = () => { reset(); closeMenu(); navigate("/"); };
    const isMobile = useIsMobile(992);

    const [menuOpen, setMenuOpen] = useState(false);

    const isArabic = i18n.language?.startsWith("ar");
    const logo = isArabic ? ArabicLogo : EnglishLogo;

    const closeMenu = () => setMenuOpen(false);

    useEffect(() => {
        document.documentElement.lang = isArabic ? "ar" : "en";
        document.documentElement.dir = isArabic ? "rtl" : "ltr";
    }, [isArabic]);

    useEffect(() => {
        closeMenu();
    }, [isMobile]);

    useEffect(() => {
        const handleEscape = (event) => {
            if (event.key === "Escape") closeMenu();
        };

        window.addEventListener("keydown", handleEscape);

        return () => window.removeEventListener("keydown", handleEscape);
    }, []);

    useEffect(() => {
        document.body.style.overflow = menuOpen ? "hidden" : "";

        return () => {
            document.body.style.overflow = "";
        };
    }, [menuOpen]);

    const changeLanguage = () => {
        const language = isArabic ? "en" : "ar";

        i18n.changeLanguage(language);
        localStorage.setItem("frizer-language", language);

        closeMenu();
    };

    const startNomination = () => {
        closeMenu();
        reset();
        navigate("/feedback?mode=nomination");
    };

    return (
        <>
            <header className="frizer-header">
                <nav
                    className={`frizer-navbar ${isArabic ? "arabic" : "english"}`}
                    dir={isArabic ? "rtl" : "ltr"}
                >
                    {/* Logo */}
                    <NavLink
                        to="/"
                        className="frizer-brand"
                        onClick={() => { if(inFlow) reset(); closeMenu(); }}
                        aria-label="FRIZER Home"
                    >
                        <img src={logo} alt="FRIZER" className="frizer-logo" />
                    </NavLink>

                    {inFlow && <div className="d-flex align-items-center gap-2"><LanguageButton isArabic={isArabic} onClick={changeLanguage}/><button type="button" className="frizer-language" onClick={leave}>{isArabic ? "خروج" : "Exit"}</button></div>}
                    {/* Desktop Navigation */}
                    {!isMobile && !inFlow && (
                        <div className="frizer-nav-center">
                            <NavigationLinks isArabic={isArabic} t={t} closeMenu={closeMenu}/>
                        </div>
                    )}

                    {/* Desktop Actions */}
                    {!isMobile && !inFlow && (
                        <div className="frizer-actions">
                            <StartButton label={t("navbar.start")} onClick={startNomination}/>
                            <LanguageButton isArabic={isArabic} onClick={changeLanguage}/>
                        </div>
                    )}

                    {/* Mobile Actions */}
                    {isMobile && !inFlow && (
                        <div className="frizer-mobile-actions">
                            <button
                                type="button"
                                className="frizer-menu-toggle"
                                onClick={() => setMenuOpen(true)}
                                aria-label={isArabic ? "فتح القائمة" : "Open menu"}
                                aria-expanded={menuOpen}
                            >
                                <i className="bi bi-list" aria-hidden="true"></i>
                            </button>

                            <StartButton label={t("navbar.start")} onClick={startNomination}/>
                        </div>
                    )}
                </nav>
            </header>

            {/* Fullscreen Mobile Menu */}
            {isMobile && !inFlow && (
                <div
                    className={`frizer-fullscreen-menu ${menuOpen ? "show" : ""}`}
                    aria-hidden={!menuOpen}
                    dir={isArabic ? "rtl" : "ltr"}
                >
                    {/* Top Close Button */}
                    <div className="frizer-fullscreen-top">
                        <button
                            type="button"
                            className="frizer-menu-close"
                            onClick={closeMenu}
                            aria-label={isArabic ? "إغلاق القائمة" : "Close menu"}
                            tabIndex={menuOpen ? 0 : -1}
                        >
                            <i className="bi bi-x-lg" aria-hidden="true"></i>
                        </button>
                    </div>

                    {/* Menu Content */}
                    <div className="frizer-fullscreen-content">
                        <div className="frizer-fullscreen-links">
                            <NavLink
                                to="/"
                                end
                                className={linkClass}
                                onClick={closeMenu}
                                tabIndex={menuOpen ? 0 : -1}
                            >
                                {isArabic ? "الرئيسية" : "Home"}
                            </NavLink>

                            <NavLink
                                to="/feedback?mode=nomination"
                                className={linkClass}
                                onClick={closeMenu}
                                tabIndex={menuOpen ? 0 : -1}
                            >
                                {t("navbar.nomination")}
                            </NavLink>

                            <NavLink
                                to="/feedback"
                                className={linkClass}
                                onClick={closeMenu}
                                tabIndex={menuOpen ? 0 : -1}
                            >
                                {isArabic ? "أعطي رأيك" : "Give feedback"}
                            </NavLink>
                        </div>

                        <div className="frizer-fullscreen-language">
                            <LanguageButton isArabic={isArabic} onClick={changeLanguage} tabIndex={menuOpen ? 0 : -1}/>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
        /* HEADER */

        .frizer-header {
          position: relative;
          z-index: 1000;
          width: 100%;
          background: #fff;
          border-bottom: 1px solid #eee;
        }

        .frizer-navbar {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          height: 62px;
          padding-inline: 26px;
          gap: 18px;
          box-sizing: border-box;
        }

        /* LOGO */

        .frizer-brand {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          flex-shrink: 0;
          text-decoration: none;
        }

        .frizer-logo {
          display: block;
          width: 112px;
          max-height: 44px;
          object-fit: contain;
          transition: transform .25s ease;
        }

        .frizer-brand:hover .frizer-logo {
          transform: scale(1.04);
        }

        /* DESKTOP LINKS */

        .frizer-nav-center {
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 32px;
          white-space: nowrap;
        }

        .frizer-link {
          position: relative;
          display: inline-flex;
          align-items: center;
          padding: 8px 0;
          color: #222;
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          transition: color .25s ease;
        }

        .frizer-link::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: 1px;
          height: 2px;
          border-radius: 20px;
          background: #ff7900;
          transform: scaleX(0);
          transition: transform .25s ease;
        }

        .frizer-link:hover,
        .frizer-link.active {
          color: #ff7900;
        }

        .frizer-link:hover::after,
        .frizer-link.active::after {
          transform: scaleX(1);
        }

        /* ACTIONS */

        .frizer-actions {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
        }

        .frizer-navbar.english .frizer-actions {
          margin-left: auto;
          direction: ltr;
        }

        .frizer-navbar.arabic .frizer-actions {
          margin-right: auto;
          direction: ltr;
        }

        /* LANGUAGE */

        .frizer-language {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 9px 13px;
          border: 1px solid transparent;
          border-radius: 50px;
          background: #fff;
          color: #222;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
          cursor: pointer;
          transition: .25s ease;
        }

        .frizer-language:hover {
          color: #ff7900;
          background: #fff0df;
          border-color: #ffd8b1;
          transform: translateY(-1px);
        }

        .frizer-language i {
          font-size: 14px;
        }

        .language-arrow {
          opacity: .7;
        }

        /* START BUTTON */

        .frizer-start-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 10px 18px;
          border: 1px solid #ff7900;
          border-radius: 50px;
          background: #ff7900;
          color: #fff;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
          cursor: pointer;
          transition: .25s ease;
        }

        .frizer-start-btn i {
          font-size: 13px;
          transition: transform .25s ease;
        }

        .frizer-start-btn:hover {
          color: #fff;
          background: #e96c00;
          border-color: #e96c00;
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(255,121,0,.2);
        }

        .frizer-start-btn:hover i {
          transform: translate(2px,-2px);
        }

        /* MOBILE ACTIONS */

        .frizer-mobile-actions {
          display: none;
        }

        .frizer-menu-toggle {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 38px;
          height: 38px;
          border: 1px solid #eee;
          border-radius: 11px;
          background: #fff;
          color: #222;
          font-size: 23px;
          cursor: pointer;
          transition: .25s ease;
        }

        .frizer-menu-toggle:hover {
          color: #ff7900;
          background: #fff0df;
          border-color: #ffd8b1;
          transform: translateY(-1px);
        }

        /* FULLSCREEN MENU */

        .frizer-fullscreen-menu {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          flex-direction: column;
          width: 100%;
          height: 100vh;
          height: 100dvh;
          padding: 20px 24px;
          box-sizing: border-box;
          background: #fff;
          color: #222;
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transform: translateY(-35px);
          transition:
            opacity .35s ease,
            transform .4s cubic-bezier(.22,1,.36,1),
            visibility .35s ease;
        }

        .frizer-fullscreen-menu.show {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
          transform: translateY(0);
        }

        /* CLOSE */

        .frizer-fullscreen-top {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          flex-shrink: 0;
          width: 100%;
        }

        .frizer-menu-close {
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #eee;
          border-radius: 12px;
          background: #fff;
          color: #222;
          font-size: 20px;
          cursor: pointer;
          transition: .25s ease;
        }

        .frizer-menu-close:hover {
          color: #ff7900;
          background: #fff0df;
          border-color: #ffd5ad;
          transform: rotate(90deg);
        }

        /* CONTENT POSITION - HIGHER */

        .frizer-fullscreen-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          padding-top: clamp(55px, 12vh, 115px);
          padding-bottom: 30px;
          text-align: center;
          overflow-y: auto;
        }

        .frizer-fullscreen-links {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 14px;
        }

        /* MENU LINKS */

        .frizer-fullscreen-menu .frizer-link {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 12px 24px;
          border-radius: 12px;
          color: #222;
          background: transparent;
          font-size: clamp(27px, 6vw, 38px);
          font-weight: 700;
          line-height: 1.25;
          text-decoration: none;
          opacity: 0;
          transform: translateY(-14px);
          transition:
            opacity .4s ease,
            transform .4s ease,
            color .25s ease,
            background .25s ease;
        }

        .frizer-fullscreen-menu.show .frizer-link {
          opacity: 1;
          transform: translateY(0);
        }

        .frizer-fullscreen-menu.show
        .frizer-link:nth-child(1) {
          transition-delay: .08s;
        }

        .frizer-fullscreen-menu.show
        .frizer-link:nth-child(2) {
          transition-delay: .15s;
        }

        .frizer-fullscreen-menu.show
        .frizer-link:nth-child(3) {
          transition-delay: .22s;
        }

        .frizer-fullscreen-menu .frizer-link::after {
          display: none;
        }

        .frizer-fullscreen-menu .frizer-link:hover,
        .frizer-fullscreen-menu .frizer-link.active {
          color: #ff7900;
          background: #fff0df;
        }

        /* LANGUAGE IN MENU */

        .frizer-fullscreen-language {
          margin-top: 30px;
          display: flex;
          justify-content: center;
          opacity: 0;
          transform: translateY(-10px);
          transition:
            opacity .4s ease .25s,
            transform .4s ease .25s;
        }

        .frizer-fullscreen-menu.show
        .frizer-fullscreen-language {
          opacity: 1;
          transform: translateY(0);
        }

        .frizer-fullscreen-menu .frizer-language {
          padding: 12px 22px;
          border: 1px solid #eee;
          border-radius: 50px;
          color: #222;
          background: #fff;
        }

        .frizer-fullscreen-menu .frizer-language:hover {
          color: #ff7900;
          background: #fff0df;
          border-color: #ffd5ad;
        }

        /* RESPONSIVE */

        @media (max-width: 1100px) {
          .frizer-navbar {
            padding-inline: 18px;
          }

          .frizer-nav-center {
            gap: 22px;
          }

          .frizer-logo {
            width: 102px;
          }
        }

        @media (max-width: 991.98px) {
          .frizer-navbar {
            height: 58px;
            padding-inline: 14px;
          }

          .frizer-logo {
            width: 95px;
          }

          .frizer-mobile-actions {
            display: flex;
            align-items: center;
            gap: 9px;
            direction: ltr;
          }

          .frizer-start-btn {
            padding: 9px 14px;
            font-size: 11px;
          }

          .frizer-fullscreen-menu {
            padding: 20px 24px;
          }
        }

        @media (max-width: 420px) {
          .frizer-navbar {
            padding-inline: 11px;
          }

          .frizer-logo {
            width: 82px;
          }

          .frizer-mobile-actions {
            gap: 7px;
          }

          .frizer-start-btn {
            padding: 8px 11px;
            font-size: 10px;
          }

          .frizer-menu-toggle {
            width: 35px;
            height: 35px;
          }

          .frizer-fullscreen-menu .frizer-link {
            font-size: 36px;
          }
        }

        @media (max-height: 650px) {
          .frizer-fullscreen-content {
            padding-top: 35px;
          }

          .frizer-fullscreen-links {
            gap: 6px;
          }

          .frizer-fullscreen-menu .frizer-link {
            padding: 8px 20px;
            font-size: 28px;
          }

          .frizer-fullscreen-language {
            margin-top: 18px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .frizer-fullscreen-menu,
          .frizer-fullscreen-menu *,
          .frizer-header * {
            transition: none !important;
            animation: none !important;
          }
        }
      `}</style>
        </>
    );
}
