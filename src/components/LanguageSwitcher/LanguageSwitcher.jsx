import { useTranslation } from "react-i18next";

export default function LanguageSwitcher({ className = "" }) {
  const { i18n } = useTranslation();
  const next = i18n.resolvedLanguage === "ar" ? "en" : "ar";

  return (
    <button
      type="button"
      onClick={() => i18n.changeLanguage(next)}
      lang={next}
      className={`border border-prime-dark/20 px-3 py-2 text-sm font-bold text-prime-dark transition-colors hover:border-prime-orange hover:text-prime-orange ${
        next === "ar" ? "font-arabic" : "font-latin"
      } ${className}`}
    >
      {next === "ar" ? "العربية" : "English"}
    </button>
  );
}
