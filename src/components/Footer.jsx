import { NavLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import EnglishLogo from "../assets/english.png";
import ArabicLogo from "../assets/arabic.png";
import "../styles/footer.css";

const socials = [
    { name: "Facebook", icon: "facebook", href: "https://www.facebook.com/Frizerps/" },
    { name: "Instagram", icon: "instagram", href: "https://www.instagram.com/frizer.ps/" },
    { name: "WhatsApp", icon: "whatsapp", href: "https://wa.me/970599959531" },
];

export default function Footer() {
    const { t, i18n } = useTranslation();
    const { pathname } = useLocation();
    const inFlow = ["/feedback","/nomination","/guess","/invite"].includes(pathname);
    const isArabic = i18n.language?.startsWith("ar");
    return (
        <footer className="frizer-footer" dir={isArabic ? "rtl" : "ltr"} lang={isArabic ? "ar" : "en"}>
            <div className="frizer-footer-inner container">
                {!inFlow && <NavLink to="/" className="frizer-footer-brand" aria-label={t("navbar.home")}>
                    <img src={isArabic ? ArabicLogo : EnglishLogo} alt="FRIZER" />
                </NavLink>}
                <p className="frizer-footer-tagline">{t("footer.tagline")}</p>
                {!inFlow && <nav className="frizer-footer-nav" aria-label={t("footer.navigation")}>
                    <NavLink to="/" end>{t("navbar.home")}</NavLink>
                    <NavLink to="/feedback?mode=nomination">{t("navbar.nomination")}</NavLink>
                    <NavLink to="/feedback">{isArabic ? "أعطي رأيك" : "Give feedback"}</NavLink>
                </nav>}
                <div className="frizer-footer-social" aria-label={t("footer.social")}>
                    {socials.map(({ name, icon, href }) => (
                        <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name} title={name}>
                            <i className={`bi bi-${icon}`} aria-hidden="true" />
                        </a>
                    ))}
                </div>
                <div className="frizer-footer-copyright">
                    <span>{t("footer.copyright", { year: new Date().getFullYear() })}</span>
                    {!inFlow && (
                        <NavLink to="/admin/login" className="frizer-footer-admin">
                            <i className="bi bi-lock" aria-hidden="true" />
                            {t("footer.admin")}
                        </NavLink>
                    )}
                </div>
            </div>
        </footer>
    );
}
