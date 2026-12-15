"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  CalendarClock,
  CalendarDays,
  ChevronDown,
  CircleAlert,
  Clock,
  FlaskConical,
  GraduationCap,
  LayoutDashboard,
  LayoutGrid,
  ListChecks,
  LogOut,
  Menu,
  Moon,
  Plus,
  Settings,
  Sun,
  UserRound,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTrackerApi } from "@/components/tracker-provider";
import { FlowGate } from "@/components/flow-gate";
import { QuickTaskDialog } from "@/components/quick-task-dialog";
import { useI18n } from "@/lib/i18n";
import { ALL_SCREENS, MOBILE_NAV, STORY_NAV } from "@/lib/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import type { WorkspaceMode } from "@/lib/types";

const ICONS = {
  dashboard: LayoutDashboard,
  board: LayoutGrid,
  week: CalendarDays,
  priority: ListChecks,
  group: Users,
  settings: Settings,
  taskDetail: ListChecks,
  taskEdit: ListChecks,
  alerts: CircleAlert,
  notifications: Bell,
  myTasks: GraduationCap,
  capacity: Clock,
  personalDeadline: CalendarClock,
  workload: Users,
} as const;

type IconName = keyof typeof ICONS;

function NavIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name as IconName] ?? LayoutDashboard;
  return <Icon className={className} />;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (["/splash", "/onboarding", "/login", "/calendar", "/profile", "/start"].includes(pathname)) {
    return <main className="min-h-screen bg-background">{children}</main>;
  }

  return (
    <FlowGate require="profileCompleted">
      <AppShellFrame>{children}</AppShellFrame>
    </FlowGate>
  );
}

function WorkspaceSegmented({
  value,
  onChange,
  compact = false,
}: {
  value: WorkspaceMode;
  onChange: (mode: WorkspaceMode) => void;
  compact?: boolean;
}) {
  const { t } = useI18n();
  return (
    <div
      role="radiogroup"
      aria-label={t("p2.workspaceScope")}
      className={cn(
        "grid grid-cols-2 rounded-xl border border-border bg-muted/70 p-0.5",
        compact ? "w-auto shrink-0" : "w-full",
      )}
    >
      <button
        type="button"
        role="radio"
        aria-checked={value === "personal"}
        onClick={() => onChange("personal")}
        className={cn(
          "inline-flex items-center justify-center gap-1 rounded-lg font-medium whitespace-nowrap transition-colors",
          compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1.5 text-xs",
          value === "personal"
            ? "bg-card text-foreground shadow-xs"
            : "text-muted-foreground hover:text-foreground dark:text-slate-300",
        )}
      >
        <UserRound className={cn("h-3.5 w-3.5 shrink-0", compact && "hidden sm:inline")} />
        <span>{t("p2.modePersonal")}</span>
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={value === "group"}
        onClick={() => onChange("group")}
        className={cn(
          "inline-flex items-center justify-center gap-1 rounded-lg font-medium whitespace-nowrap transition-colors",
          compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1.5 text-xs",
          value === "group"
            ? "bg-card text-foreground shadow-xs"
            : "text-muted-foreground hover:text-foreground dark:text-slate-300",
        )}
      >
        <Users className={cn("h-3.5 w-3.5 shrink-0", compact && "hidden sm:inline")} />
        <span>{t("p2.modeGroup")}</span>
      </button>
    </div>
  );
}

function AppShellFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    overall,
    profile,
    session,
    workspaceMode,
    setWorkspaceMode,
    theme,
    setTheme,
    isTestAccount,
    signOut,
  } = useTrackerApi();
  const { t, locale, labels, locales, setLocale } = useI18n();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const allNavItems = [...STORY_NAV.flatMap((g) => g.items), ...ALL_SCREENS];
  const active = allNavItems.find((s) => isActive(s.href));
  const currentTitle = active ? t(active.labelKey) : t("app.name");

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const handleSignOut = () => {
    signOut();
    router.replace("/login");
  };

  const renderBadge = (badgeType?: "alerts" | "notifications") => {
    if (badgeType === "alerts" && overall.conflictCount > 0) {
      return (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[10px] font-bold tabular-nums text-white">
          {overall.conflictCount}
        </span>
      );
    }
    if (badgeType === "notifications" && overall.unreadNotifications > 0) {
      return (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary/15 px-1.5 text-[10px] font-bold tabular-nums text-primary">
          {overall.unreadNotifications}
        </span>
      );
    }
    return null;
  };

  return (
    <div className="flex min-h-screen overflow-x-clip bg-background">
      {/* ---------------------------------------------------------- Sidebar (Desktop) */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        {/* Brand */}
        <div className="flex items-center gap-2.5 border-b border-sidebar-border px-4 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold tracking-tight text-foreground">
              {t("app.name")}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {profile.faculty || t("p2.brandTagline")}
            </p>
          </div>
        </div>

        {/* Workspace Mode Switcher: Cá nhân / Nhóm */}
        <div className="border-b border-sidebar-border px-3 py-3">
          <WorkspaceSegmented value={workspaceMode} onChange={setWorkspaceMode} />
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {STORY_NAV.map((group) => {
            const items = group.items.filter(
              (item) => !item.onlyMode || item.onlyMode === workspaceMode,
            );
            if (items.length === 0) return null;
            return (
              <div key={group.id}>
                <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">
                  {t(group.labelKey)}
                </p>
                <ul className="space-y-0.5">
                  {items.map((s) => {
                    const activeItem = isActive(s.href);
                    return (
                      <li key={s.href}>
                        <Link
                          href={s.href}
                          className={cn(
                            "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm transition-colors",
                            activeItem
                              ? "bg-primary/15 font-semibold text-primary"
                              : "text-foreground/85 hover:bg-muted/70 hover:text-foreground dark:text-slate-200",
                          )}
                        >
                          <NavIcon name={s.icon} className="h-4 w-4 shrink-0" />
                          <span className="flex-1 truncate">{t(s.labelKey)}</span>
                          {renderBadge(s.badgeType)}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* Account Footer */}
        <div className="border-t border-sidebar-border p-3 pb-5">
          <div className="rounded-xl border border-border/80 bg-card/70 p-2.5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-xs font-bold text-primary">
                {(profile.fullName || session?.email || "S").slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-xs font-semibold text-foreground">
                    {profile.fullName || t("nav.profile")}
                  </p>
                  {isTestAccount && (
                    <Badge
                      variant="secondary"
                      className="h-4 px-1.5 text-[9px] font-semibold text-primary"
                    >
                      TEST
                    </Badge>
                  )}
                </div>
                <p className="truncate text-[11px] text-muted-foreground">
                  {session?.email ?? ""}
                </p>
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-border/60 pt-2">
              <Link
                href="/profile"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
              >
                <UserRound className="h-3 w-3" />
                {t("nav.profile")}
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-destructive"
              >
                <LogOut className="h-3 w-3" />
                {t("nav.logout")}
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* ------------------------------------------------------------ Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky frosted control-layer header */}
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border/80 bg-card/85 px-3 backdrop-blur-md lg:gap-3 lg:px-7">
          {/* Mobile Drawer Menu */}
          <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
            <SheetTrigger
              aria-label={t("nav.menu")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-muted lg:hidden"
            >
              <Menu className="h-4.5 w-4.5" />
            </SheetTrigger>
            <SheetContent side="left" className="flex w-[280px] flex-col p-0">
              <SheetHeader className="border-b border-border px-4 py-4">
                <SheetTitle className="flex items-center gap-2 text-base">
                  <CalendarDays className="h-4.5 w-4.5 text-primary" />
                  {t("app.name")}
                </SheetTitle>
                <SheetDescription className="text-xs">
                  {profile.fullName
                    ? `${profile.fullName} · ${profile.studentId || ""}`
                    : t("p2.brandTagline")}
                </SheetDescription>
              </SheetHeader>
              <div className="border-b border-border px-3 py-3">
                <WorkspaceSegmented value={workspaceMode} onChange={setWorkspaceMode} />
              </div>
              <div className="flex-1 overflow-y-auto px-3 py-4">
                {STORY_NAV.map((group) => {
                  const items = group.items.filter(
                    (item) => !item.onlyMode || item.onlyMode === workspaceMode,
                  );
                  if (items.length === 0) return null;
                  return (
                    <div key={group.id} className="mb-5 last:mb-0">
                      <p className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {t(group.labelKey)}
                      </p>
                      <ul className="space-y-0.5">
                        {items.map((s) => (
                          <li key={s.href}>
                            <Link
                              href={s.href}
                              onClick={() => setDrawerOpen(false)}
                              className={cn(
                                "flex min-h-10 items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm transition-colors",
                                isActive(s.href)
                                  ? "bg-primary/15 font-semibold text-primary"
                                  : "text-foreground/85 hover:bg-muted dark:text-slate-200",
                              )}
                            >
                              <NavIcon name={s.icon} className="h-4 w-4 shrink-0" />
                              <span className="flex-1 truncate">{t(s.labelKey)}</span>
                              {renderBadge(s.badgeType)}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs">
                <Link
                  href="/profile"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
                >
                  <UserRound className="h-3.5 w-3.5" />
                  {t("nav.profile")}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    handleSignOut();
                  }}
                  className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-destructive"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {t("nav.logout")}
                </button>
              </div>
            </SheetContent>
          </Sheet>

          {/* Current page title */}
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span className="truncate text-sm font-semibold text-foreground">{currentTitle}</span>
            {isTestAccount && (
              <Badge
                variant="outline"
                className="hidden gap-1 border-primary/30 bg-primary/10 text-[10px] font-semibold text-primary sm:inline-flex"
              >
                <FlaskConical className="h-3 w-3" />
                {t("p2.testAccountBadge")}
              </Badge>
            )}
          </div>

          {/* Tablet compact workspace switcher (mobile users have it in the drawer) */}
          <div className="hidden sm:block lg:hidden">
            <WorkspaceSegmented value={workspaceMode} onChange={setWorkspaceMode} compact />
          </div>

          {/* Conflict red pill on desktop */}
          {overall.conflictCount > 0 && (
            <Link href="/alerts" className="hidden md:inline-flex">
              <Badge
                variant="destructive"
                className="gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold"
              >
                <CircleAlert className="h-3.5 w-3.5" />
                {overall.conflictCount} {t("nav.alerts")}
              </Badge>
            </Link>
          )}

          {/* Quick-Add CTA (Desktop) */}
          <Button
            size="sm"
            onClick={() => setQuickAddOpen(true)}
            className="hidden gap-1.5 rounded-xl sm:inline-flex"
          >
            <Plus className="h-4 w-4" />
            {t("dash.addTask")}
          </Button>

          {/* Dark / Light Theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? t("p2.lightMode") : t("p2.darkMode")}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Language Switcher */}
          <DropdownMenu>
            <DropdownMenuTrigger
              className="inline-flex h-9 items-center gap-1 rounded-xl border border-border bg-background px-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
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

          {/* Notifications Bell */}
          <Link
            href="/notifications"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label={t("nav.notifications")}
          >
            <Bell className="h-4 w-4" />
            {overall.unreadNotifications > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                {overall.unreadNotifications}
              </span>
            )}
          </Link>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 overflow-x-clip px-4 pt-5 pb-28 sm:px-6 lg:px-8 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Floating Quick-Add FAB (Mobile only) */}
      <button
        type="button"
        onClick={() => setQuickAddOpen(true)}
        aria-label={t("dash.addTask")}
        className="fixed right-4 bottom-20 z-30 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg transition-transform active:scale-95 sm:hidden"
      >
        <Plus className="h-6 w-6" />
      </button>

      {/* Mobile Bottom Nav (5 core items, >=44px tap targets) */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-stretch border-t border-border/90 bg-card/95 px-1 backdrop-blur-md lg:hidden">
        {MOBILE_NAV.map((s) => {
          const activeItem = isActive(s.href);
          const showAlertDot = s.badgeType === "alerts" && overall.conflictCount > 0;
          return (
            <Link
              key={s.href}
              href={s.href}
              className={cn(
                "relative flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg text-[10px] transition-colors",
                activeItem ? "font-semibold text-primary" : "text-muted-foreground",
              )}
            >
              <span className="relative">
                <NavIcon name={s.icon} className="h-5 w-5" />
                {showAlertDot && (
                  <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold text-white">
                    {overall.conflictCount}
                  </span>
                )}
              </span>
              <span className="max-w-full truncate px-0.5">{t(s.labelKey)}</span>
            </Link>
          );
        })}
      </nav>

      {/* Global Quick-Add Task Modal */}
      <QuickTaskDialog open={quickAddOpen} onOpenChange={setQuickAddOpen} />
    </div>
  );
}
