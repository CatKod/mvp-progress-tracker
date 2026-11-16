"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  CalendarClock,
  CalendarDays,
  ChevronDown,
  CircleAlert,
  Clock,
  GraduationCap,
  LayoutDashboard,
  LayoutGrid,
  ListChecks,
  LogOut,
  Mail,
  Menu,
  Settings,
  UserRound,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTrackerApi } from "@/components/tracker-provider";
import { FlowGate } from "@/components/flow-gate";
import { useI18n } from "@/lib/i18n";
import { ALL_SCREENS, MOBILE_NAV, STORY_NAV } from "@/lib/navigation";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

/** Icon theo tên — map tập trung để `navigation.ts` không phụ thuộc lucide. */
const ICONS = {
  dashboard: LayoutDashboard,
  board: LayoutGrid,
  week: CalendarDays,
  priority: ListChecks,
  group: Users,
  opportunity: Wallet,
  settings: Settings,
  taskDetail: ListChecks,
  taskEdit: ListChecks,
  alerts: CircleAlert,
  notifications: Bell,
  myTasks: GraduationCap,
  capacity: Clock,
  personalDeadline: CalendarClock,
  workload: Users,
  extend: Mail,
  quietHours: Clock,
  peakMode: Zap,
  meetingVote: Users,
} as const;

type IconName = keyof typeof ICONS;

function NavIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name as IconName] ?? LayoutDashboard;
  return <Icon className={className} />;
}

/**
 * Điều hướng theo CÂU CHUYỆN, không theo danh sách 24 màn.
 *
 * - Sidebar (desktop) chỉ hiện ~10 điểm vào thuộc 5 nhóm: Hôm nay · Việc của tôi
 *   · Nhóm · Theo dõi · Cài đặt. Các màn chuyên sâu (13–24) mở từ ngữ cảnh.
 * - Mobile có bottom nav 4 mục + sheet "Tất cả màn hình".
 * - Toàn bộ 24 màn vẫn tồn tại trong sheet, không mất màn nào nào.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Màn 1–5 hiển thị full-screen, không có khung ứng dụng.
  // `/start` (màn 0) cũng full-screen — nó là màn dẫn dắt, không cần sidebar.
  if (
    ["/splash", "/onboarding", "/login", "/calendar", "/profile", "/start"].includes(pathname)
  ) {
    return <main className="min-h-screen bg-background">{children}</main>;
  }

  // Màn 6+ chỉ mở sau khi hoàn tất luồng đăng nhập (màn 1 → 5 → màn 0).
  return (
    <FlowGate require="startCompleted">
      <AppShellFrame>{children}</AppShellFrame>
    </FlowGate>
  );
}

function AppShellFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { overall, profile, session, signOut } = useTrackerApi();
  const { t, locale, labels, locales, setLocale } = useI18n();
  const unreadNotifications = overall.unreadNotifications;
  const [allOpen, setAllOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  // Tiêu đề màn hiện tại: ưu tiên mục trong nhóm câu chuyện, fallback sang
  // danh sách đầy đủ (cho các màn mở theo ngữ cảnh).
  const allNavItems = [
    ...STORY_NAV.flatMap((g) => g.items),
    ...ALL_SCREENS,
  ];
  const active = allNavItems.find((s) => isActive(s.href));
  const currentTitle = active ? t(active.labelKey) : "MVP Tracker";

  return (
    <div className="flex min-h-screen bg-background">
      {/* ---------------------------------------------------------- Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card lg:flex">
        <div className="flex items-center gap-2.5 border-b border-border px-5 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">{t("app.name")}</p>
            <p className="truncate text-xs text-muted-foreground">
              {profile.faculty || t("screen.profile.title")}
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-4">
          {STORY_NAV.map((group) => (
            <div key={group.id}>
              <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                {t(group.labelKey)}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((s) => (
                  <li key={s.href}>
                    <Link
                      href={s.href}
                      className={cn(
                        "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors",
                        isActive(s.href)
                          ? "bg-primary/10 font-medium text-primary"
                          : "text-foreground/80 hover:bg-muted",
                      )}
                    >
                      <NavIcon name={s.icon} className="h-4 w-4 shrink-0" />
                      <span className="flex-1 truncate">{t(s.labelKey)}</span>
                      <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground/60">
                        {s.screenNo}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Chân sidebar — `pb-8` chừa chỗ cho các widget/floating action ở góc
            dưới-trái (ví dụ dev indicator của Next.js) không đè lên nút Đăng xuất. */}
        <div className="border-t border-border px-4 py-3 pb-8 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">{profile.fullName || t("nav.profile")}</p>
          <p className="truncate">{session?.email ?? t("nav.profile")}</p>
          <div className="mt-2 flex items-center gap-3">
            <Link
              href="/profile"
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <UserRound className="h-3 w-3" />
              {t("nav.profile")}
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-3 w-3" />
              {t("nav.logout")}
            </button>
          </div>
        </div>
      </aside>

      {/* ------------------------------------------------------------ Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-border bg-card/90 px-4 py-3 backdrop-blur lg:gap-3 lg:px-8">
          {/* Nút menu — chỉ hiện trên mobile */}
          <Sheet>
            <SheetTrigger
              aria-label={t("nav.menu")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-background text-foreground transition-colors hover:bg-muted lg:hidden"
            >
              <Menu className="h-4.5 w-4.5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-[280px] p-0">
              <SheetHeader className="border-b border-border pb-4">
                <SheetTitle className="text-base">{t("app.name")}</SheetTitle>
                <SheetDescription className="text-xs">
                  {t("nav.allScreensHint")}
                </SheetDescription>
              </SheetHeader>
              <div className="flex-1 overflow-y-auto px-3 py-4">
                {STORY_NAV.map((group) => (
                  <div key={group.id} className="mb-7 last:mb-0">
                    <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      {t(group.labelKey)}
                    </p>
                    <ul className="space-y-0.5">
                      {group.items.map((s) => (
                        <li key={s.href}>
                          <Link
                            href={s.href}
                            onClick={() => setAllOpen(false)}
                            className={cn(
                              "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors",
                              isActive(s.href)
                                ? "bg-primary/10 font-medium text-primary"
                                : "text-foreground/80 hover:bg-muted",
                            )}
                          >
                            <NavIcon name={s.icon} className="h-4 w-4 shrink-0" />
                            <span className="flex-1 truncate">{t(s.labelKey)}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="border-t border-border px-4 py-3">
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                >
                  <UserRound className="h-3 w-3" />
                  {t("nav.profile")}
                </Link>
              </div>
            </SheetContent>
          </Sheet>

          <div className="lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <CalendarDays className="h-4 w-4" />
            </div>
          </div>

          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span className="truncate text-sm font-medium text-foreground">{currentTitle}</span>
          </div>

          {overall.overdue > 0 && (
            <Badge variant="destructive" className="hidden gap-1 sm:inline-flex">
              <CircleAlert className="h-3 w-3" />
              {overall.overdue} {t("common.overdue").toLowerCase()}
            </Badge>
          )}

          {/* Chuyển ngôn ngữ.
              LƯU Ý: `DropdownMenuLabel` của Base UI là `Menu.GroupLabel` — bắt buộc
              phải nằm trong `DropdownMenuGroup`, nếu không sẽ ném lỗi
              "MenuGroupContext is missing" và crash khi bấm nút đổi ngôn ngữ. */}
          <DropdownMenu>
            <DropdownMenuTrigger
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              aria-label={t("common.language")}
            >
              <span className="uppercase">{locale}</span>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-36">
              <DropdownMenuGroup>
                <DropdownMenuLabel>{t("common.language")}</DropdownMenuLabel>
                {locales.map((l) => (
                  <DropdownMenuItem
                    key={l}
                    onClick={() => setLocale(l)}
                    className={cn(l === locale && "bg-primary/10 font-medium text-primary")}
                  >
                    {labels[l]}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Link
            href="/notifications"
            className="relative rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label={t("nav.notifications")}
          >
            <Bell className="h-4 w-4" />
            {unreadNotifications > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
                {unreadNotifications}
              </span>
            )}
          </Link>
        </header>

        {/* Nội dung — chừa chỗ cho bottom nav trên mobile */}
        <main className="flex-1 px-4 pt-6 pb-24 lg:px-8 lg:pb-6">{children}</main>
      </div>

      {/* ------------------------------------------------- Bottom nav (mobile) */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex h-14 items-stretch border-t border-border bg-card/95 backdrop-blur lg:hidden">
        {MOBILE_NAV.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] transition-colors",
              isActive(s.href) ? "font-medium text-primary" : "text-muted-foreground",
            )}
          >
            <NavIcon name={s.icon} className="h-5 w-5" />
            <span className="max-w-full truncate px-1">{t(s.labelKey)}</span>
          </Link>
        ))}
        <button
          type="button"
          onClick={() => setAllOpen(true)}
          className="flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] text-muted-foreground transition-colors"
        >
          <Menu className="h-5 w-5" />
          <span className="max-w-full truncate px-1">{t("nav.allScreens")}</span>
        </button>
      </nav>

      {/* ------------------------------------ Sheet "Tất cả màn hình" (mobile) */}
      <Sheet open={allOpen} onOpenChange={setAllOpen}>
        <SheetContent side="bottom" className="max-h-[80vh] p-0">
          <SheetHeader className="border-b border-border pb-4">
            <SheetTitle className="text-base">{t("nav.allScreens")}</SheetTitle>
            <SheetDescription className="text-xs">
              {t("nav.allScreensHint")}
            </SheetDescription>
          </SheetHeader>
          <div className="overflow-y-auto px-3 py-4">
            <ul className="space-y-0.5">
              {ALL_SCREENS.map((s) => (
                <li key={s.href}>
                  <Link
                    href={s.href}
                    onClick={() => setAllOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors",
                      isActive(s.href)
                        ? "bg-primary/10 font-medium text-primary"
                        : "text-foreground/80 hover:bg-muted",
                    )}
                  >
                    <NavIcon name={s.icon} className="h-4 w-4 shrink-0" />
                    <span className="flex-1 truncate">{t(s.labelKey)}</span>
                    <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground/60">
                      {s.screenNo}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
