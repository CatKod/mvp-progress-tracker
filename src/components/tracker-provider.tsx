"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { useTracker, type TrackerApi } from "@/lib/use-tracker";
import { useI18n } from "@/lib/i18n";

const TrackerContext = createContext<TrackerApi | null>(null);

export function TrackerProvider({ children }: { children: ReactNode }) {
  const tracker = useTracker();
  const { locale, hydrated: i18nHydrated } = useI18n();
  const { setContentLocale, contentLocale, hydrated } = tracker;

  // Đổi ngôn ngữ → dịch lại nội dung mẫu (tên task, thành viên, cơ hội…).
  // Chỉ chạy khi locale thực sự khác nội dung hiện tại, và bỏ qua lần đầu
  // (state vừa hydrate) để không ghi đè dữ liệu người dùng.
  const lastApplied = useRef(locale);
  useEffect(() => {
    if (!i18nHydrated || !hydrated) return;
    if (lastApplied.current === locale) return;
    lastApplied.current = locale;
    if (contentLocale !== locale) setContentLocale(locale);
  }, [locale, i18nHydrated, hydrated, contentLocale, setContentLocale]);

  return <TrackerContext.Provider value={tracker}>{children}</TrackerContext.Provider>;
}

/** Hook truy cập state/action của tracker. Phải nằm trong <TrackerProvider>. */
export function useTrackerApi(): TrackerApi {
  const ctx = useContext(TrackerContext);
  if (!ctx) throw new Error("useTrackerApi phải được dùng bên trong <TrackerProvider>");
  return ctx;
}
