import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";
import { TrackerProvider } from "@/components/tracker-provider";
import { ToastProvider } from "@/components/toast-provider";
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
  title: "MVP Tracker — Quản lý Deadline & Thời gian cho Sinh viên",
  description:
    "Quản lý task theo Ma trận Eisenhower, cảnh báo đỏ trùng hạn, Personal Deadline nhắc việc tự động và Time-blocking đêm 07:00–03:00.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "MVP Tracker",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0f766e" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1120" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="vi"
      className={`${jakartaSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full">
        <I18nProvider>
          <ToastProvider>
            <TrackerProvider>
              <AppShell>{children}</AppShell>
            </TrackerProvider>
          </ToastProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
