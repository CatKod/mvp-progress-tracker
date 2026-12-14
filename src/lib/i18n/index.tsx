"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { en } from "./en";
import { ja } from "./ja";
import { vi } from "./vi";
import {
  LOCALES,
  LOCALE_HTML_LANG,
  LOCALE_LABELS,
  LOCALE_TAGS,
  isLocale,
  type DictionaryKey,
  type Locale,
} from "./types";
import type { Dictionary } from "./vi";

export {
  LOCALES,
  LOCALE_HTML_LANG,
  LOCALE_LABELS,
  LOCALE_TAGS,
  isLocale,
  type DictionaryKey,
  type Locale,
};

const DICTIONARIES: Record<Locale, Dictionary> = { vi, ja, en };

const LOCALE_STORAGE_KEY = "mvp-progress-tracker:locale";

export type TranslateVars = Record<string, string | number>;

/** Thay thế `{placeholder}` trong chuỗi dịch. */
function interpolate(template: string, vars?: TranslateVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  );
}

export interface I18nApi {
  locale: Locale;
  locales: readonly Locale[];
  labels: Record<Locale, string>;
  tags: Record<Locale, string>;
  htmlLang: string;
  hydrated: boolean;
  setLocale: (locale: Locale) => void;
  /** Dịch một key; hỗ trợ nội suy `{name}`. */
  t: (key: DictionaryKey, vars?: TranslateVars) => string;
  /** Format ngày theo ngôn ngữ hiện tại. */
  formatDate: (iso: string) => string;
  formatDateTime: (iso: string) => string;
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string;
}

const I18nContext = createContext<I18nApi | null>(null);

function readStoredLocale(): Locale {
  if (typeof window === "undefined") return "vi";
  try {
    const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isLocale(raw) ? raw : "vi";
  } catch {
    return "vi";
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("vi");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setLocaleState(readStoredLocale());
      setHydrated(true);
    });
  }, []);

  // Đồng bộ thuộc tính `lang` của <html> để screen reader đọc đúng ngôn ngữ.
  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.lang = LOCALE_HTML_LANG[locale];
  }, [locale, hydrated]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      /* bỏ qua lỗi quota */
    }
  }, []);

  const t = useCallback(
    (key: DictionaryKey, vars?: TranslateVars) =>
      interpolate(DICTIONARIES[locale][key] ?? DICTIONARIES.vi[key] ?? key, vars),
    [locale],
  );

  const value = useMemo<I18nApi>(
    () => ({
      locale,
      locales: LOCALES,
      labels: LOCALE_LABELS,
      tags: LOCALE_TAGS,
      htmlLang: LOCALE_HTML_LANG[locale],
      hydrated,
      setLocale,
      t,
      formatDate: (iso) =>
        iso
          ? new Date(`${iso}T00:00:00`).toLocaleDateString(LOCALE_TAGS[locale], {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
            })
          : "—",
      formatDateTime: (iso) =>
        iso ? new Date(iso).toLocaleString(LOCALE_TAGS[locale]) : "—",
      formatNumber: (n, options) => new Intl.NumberFormat(LOCALE_TAGS[locale], options).format(n),
    }),
    [locale, hydrated, setLocale, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** Hook truy cập hệ thống ngôn ngữ. Phải nằm bên trong `<I18nProvider>`. */
export function useI18n(): I18nApi {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n phải được dùng bên trong <I18nProvider>");
  return ctx;
}
