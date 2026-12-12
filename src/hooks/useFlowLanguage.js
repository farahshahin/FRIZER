import {useTranslation} from "react-i18next";
import {translations} from "../lib/flowTranslations";
export function useLanguage(){const {i18n}=useTranslation();const lang=i18n.language?.startsWith("ar")?"ar":"en";return {lang,t:translations[lang]};}
