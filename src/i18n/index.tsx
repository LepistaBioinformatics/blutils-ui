import { createContext, Fragment, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { en } from "./locales/en";
import { es } from "./locales/es";
import { ptBR } from "./locales/pt-BR";
import { zhCN } from "./locales/zh-CN";

export const LOCALES = ["en", "pt-BR", "es", "zh-CN"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_STORAGE_KEY = "blutils-ui:locale";

/** Each language named in itself, as shown in the language selector. */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  "pt-BR": "Português (Brasil)",
  es: "Español",
  "zh-CN": "简体中文",
};

/** The short symbol of each language, shown in the compact language selector. */
export const LOCALE_SYMBOLS: Record<Locale, string> = {
  en: "EN",
  "pt-BR": "PT",
  es: "ES",
  "zh-CN": "中文",
};

/**
 * A message with one text per plural category; `other` is the fallback.
 * Any message group with a string `other` key is read as a plural, so do not
 * name an ordinary message `other`.
 */
export interface Plural {
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other: string;
}

/**
 * The shape a translation of `T` must have: the same keys, a string for each
 * string and a plural for each plural. A missing key is a compile error.
 */
export type Translation<T> = {
  [K in keyof T]: T[K] extends string ? string : T[K] extends { other: string } ? Plural : Translation<T[K]>;
};

type Paths<T> = {
  [K in keyof T & string]: T[K] extends string | { other: string } ? K : `${K}.${Paths<T[K]>}`;
}[keyof T & string];

export type Messages = typeof en;
export type MessageKey = Paths<Messages>;
export type MessageParams = Record<string, string | number>;

/** Returns the message of `key`, with `{name}` placeholders filled from `params`. */
export type Translate = (key: MessageKey, params?: MessageParams) => string;

const MESSAGES: Record<Locale, Translation<Messages>> = { en, "pt-BR": ptBR, es, "zh-CN": zhCN };

const PLACEHOLDER = /\{(\w+)\}/g;

function lookup(locale: Locale, key: string, count: unknown): string {
  let node: any = MESSAGES[locale];
  for (const part of key.split(".")) node = node?.[part];
  if (node === undefined && locale !== DEFAULT_LOCALE) return lookup(DEFAULT_LOCALE, key, count);
  if (typeof node === "string") return node;
  if (node && typeof node === "object" && typeof node.other === "string") {
    const category = typeof count === "number" ? new Intl.PluralRules(locale).select(count) : "other";
    return node[category] ?? node.other;
  }
  return key;
}

export function translate(locale: Locale, key: MessageKey, params?: MessageParams): string {
  const message = lookup(locale, key, params?.count);
  if (!params) return message;
  return message.replace(PLACEHOLDER, (whole, name) => (name in params ? String(params[name]) : whole));
}

/** Like `translate`, for messages whose placeholders are filled with elements. */
export function translateRich(locale: Locale, key: MessageKey, params: Record<string, ReactNode>): ReactNode {
  const count = params.count;
  const parts = lookup(locale, key, count).split(PLACEHOLDER);
  // `split` with one capture group alternates text and placeholder names.
  return parts.map((part, index) =>
    index % 2 === 0 ? part : <Fragment key={index}>{part in params ? params[part] : `{${part}}`}</Fragment>
  );
}

/** The locale of a BCP 47 tag such as `pt-PT` or `zh-Hans-CN`, if supported. */
export function matchLocale(tag: string | null | undefined): Locale | undefined {
  if (!tag) return undefined;
  const exact = LOCALES.find((locale) => locale.toLowerCase() === tag.toLowerCase());
  if (exact) return exact;
  const language = tag.toLowerCase().split("-")[0];
  return LOCALES.find((locale) => locale.toLowerCase().split("-")[0] === language);
}

/** The reader's stored choice, else the first supported browser language. */
export function detectLocale(): Locale {
  try {
    const stored = matchLocale(window.localStorage.getItem(LOCALE_STORAGE_KEY));
    if (stored) return stored;
  } catch {
    // storage may be unavailable (privacy mode); fall through to the browser
  }
  const preferred = typeof navigator === "undefined" ? [] : navigator.languages ?? [navigator.language];
  for (const tag of preferred) {
    const locale = matchLocale(tag);
    if (locale) return locale;
  }
  return DEFAULT_LOCALE;
}

export interface I18n {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Translate;
  /** `t` for messages whose placeholders are filled with elements. */
  rich: (key: MessageKey, params: Record<string, ReactNode>) => ReactNode;
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string;
}

function build(locale: Locale, setLocale: (locale: Locale) => void): I18n {
  return {
    locale,
    setLocale,
    t: (key, params) => translate(locale, key, params),
    rich: (key, params) => translateRich(locale, key, params),
    formatNumber: (value, options) => value.toLocaleString(locale, options),
  };
}

// Without a provider (isolated component tests) everything reads in English.
const I18nContext = createContext<I18n>(build(DEFAULT_LOCALE, () => undefined));

export function I18nProvider({ children, initialLocale }: { children: ReactNode; initialLocale?: Locale }) {
  const [locale, setLocaleState] = useState<Locale>(() => initialLocale ?? detectLocale());

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // the choice then lasts for this visit only
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo(() => build(locale, setLocale), [locale, setLocale]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  return useContext(I18nContext);
}

/** English `t`, for code that runs outside React (defaults of plain functions). */
export const translateEnglish: Translate = (key, params) => translate(DEFAULT_LOCALE, key, params);
