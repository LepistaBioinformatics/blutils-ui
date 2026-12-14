import { HiOutlineTranslate } from "react-icons/hi";
import { Locale, LOCALE_NAMES, LOCALE_SYMBOLS, LOCALES, useI18n } from "@/i18n";

/**
 * Picks the interface language. Options show only the symbol of the language
 * to stay compact; the full name, in the language itself, is their accessible
 * name and tooltip.
 */
export function LanguageSelector() {
  const { locale, setLocale, t } = useI18n();

  return (
    <label className="flex items-center gap-1 rounded-lg px-2 text-sm text-gray-500 focus-within:ring-2 focus-within:ring-gray-300 hover:bg-gray-100 dark:text-gray-400 dark:focus-within:ring-gray-600 dark:hover:bg-gray-700">
      <HiOutlineTranslate aria-hidden className="h-5 w-5 shrink-0" />
      <select
        aria-label={t("shell.language")}
        title={t("shell.language")}
        value={locale}
        onChange={(event) => setLocale(event.target.value as Locale)}
        className="cursor-pointer border-0 bg-transparent py-2 pl-1 pr-7 text-sm font-medium text-gray-700 focus:ring-0 dark:text-gray-200"
      >
        {LOCALES.map((code) => (
          <option
            key={code}
            value={code}
            lang={code}
            aria-label={LOCALE_NAMES[code]}
            title={LOCALE_NAMES[code]}
            className="text-gray-900"
          >
            {LOCALE_SYMBOLS[code]}
          </option>
        ))}
      </select>
    </label>
  );
}
