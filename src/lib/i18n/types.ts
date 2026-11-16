/**
 * Hằng số ngôn ngữ dùng chung — tách riêng để mọi module (kể cả file không
 * phải React) đều import được mà không kéo theo JSX runtime.
 */

export const LOCALES = ["vi", "ja", "en"] as const;

export type Locale = (typeof LOCALES)[number];

/** Mã ISO-4217 để format ngày/giờ theo ngôn ngữ. */
export const LOCALE_TAGS: Record<Locale, string> = {
  vi: "vi-VN",
  ja: "ja-JP",
  en: "en-US",
};

export const LOCALE_LABELS: Record<Locale, string> = {
  vi: "Tiếng Việt",
  ja: "日本語",
  en: "English",
};

/** Tên ngôn ngữ bản địa, dùng cho thuộc tính `lang` của `<html>`. */
export const LOCALE_HTML_LANG: Record<Locale, string> = {
  vi: "vi",
  ja: "ja",
  en: "en",
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export type { Dictionary, DictionaryKey } from "./vi";
