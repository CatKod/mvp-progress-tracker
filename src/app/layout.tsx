import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";
import { TrackerProvider } from "@/components/tracker-provider";
import { I18nProvider } from "@/lib/i18n";
import { AppShell } from "@/components/app-shell";

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin", "vietnamese"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "MVP Progress Tracker — Quản lý Thời gian & Task cho Sinh viên",
  description:
    "Theo dõi MVP theo 工数管理表 / 進捗管理表: phân bổ giờ, tiến độ, ưu tiên và cảnh báo trùng deadline.",
};

export const viewport: Viewport = {
  themeColor: "#0D9488",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className={`${jakartaSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full">
        <I18nProvider>
          <TrackerProvider>
            <AppShell>{children}</AppShell>
          </TrackerProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
