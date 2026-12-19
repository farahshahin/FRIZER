import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
    en: {
        translation: {
            footer: {
                tagline: "Good taste is worth sharing!",
                navigation: "Footer navigation",
                social: "Social media",
                admin: "Admin login",
                copyright: "© {{year}} FRIZER NOMINATE. All rights reserved.",
            },
            navbar: {
                nomination: "Nomination",
                feedback: "Feedback",
                start: "Start a Nomination",
                explore: "Explore FRIZER",
                tagline: "Try it. Nominate someone.",
                home: "Home",
                close: "Close menu",
                open: "Open menu",
                language: "Change language",
            },
            home: {
                title: "A Bite Worth Sharing",
                description:
                    "Try something delicious and nominate someone who deserves to experience it next.",
                button: "Start a Nomination",
            },
            nomination: {
                title: "Make Your Nomination",
                description: "Choose someone who should try the next delicious bite.",
            },
            feedback: {
                title: "We Love Your Feedback",
                description: "Tell us about your experience with FRIZER.",
            },
        },
    },

    ar: {
        translation: {
            footer: {
                tagline: "الطعم الحلو ما بنخليه لحالنا!",
                navigation: "روابط التذييل",
                social: "وسائل التواصل الاجتماعي",
                admin: "دخول الإدارة",
                copyright: "© {{year}} FRIZER NOMINATE. جميع الحقوق محفوظة.",
            },
            navbar: {
                nomination: "الترشيح",
                feedback: "فيدباك",
                start: "ابدأ الترشيح",
                explore: "اكتشف FRIZER",
                tagline: "جرّبها، ورشّح شخصًا.",
                home: "الرئيسية",
                close: "إغلاق القائمة",
                open: "فتح القائمة",
                language: "تغيير اللغة",
            },
            home: {
                title: "لقمة تستحق المشاركة",
                description:
                    "جرّب شيئًا لذيذًا ورشّح شخصًا يستحق تجربته بعدك.",
                button: "ابدأ الترشيح",
            },
            nomination: {
                title: "ابدأ ترشيحك",
                description: "اختَر شخصًا يستحق تجربة اللقمة القادمة.",
            },
            feedback: {
                title: "رأيك يهمنا",
                description: "شاركنا تجربتك مع FRIZER.",
            },
        },
    },
};

const savedLanguage = localStorage.getItem("frizer-language") || "en";

i18n.use(initReactI18next).init({
    resources,
    lng: savedLanguage,
    fallbackLng: "en",
    interpolation: {
        escapeValue: false,
    },
});

export default i18n;
