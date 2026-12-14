"use client";

import { useState } from "react";
import {
  CalendarClock,
  Database,
  Download,
  FlaskConical,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { FixedScheduleDialog } from "@/components/fixed-schedule-dialog";
import { useTrackerApi } from "@/components/tracker-provider";
import { useToast } from "@/components/toast-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { STORAGE_KEY } from "@/lib/use-tracker";
import { TEST_ACCOUNT_CREDENTIALS } from "@/lib/test-account";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Cài đặt Phase 2 (đã gỡ bỏ Chế độ Cao điểm & Khung giờ im lặng).
 * Bổ sung: Dark/Light Mode, Quản lý lịch cố định, Nạp/Reset Tài khoản Test.
 */
export default function SettingsPage() {
  const { t, locale, locales, labels, setLocale } = useI18n();
  const { toast } = useToast();
  const {
    hydrated,
    profile,
    setProfile,
    theme,
    setTheme,
    timeBudget,
    setTimeBudget,
    fixedSchedule,
    isTestAccount,
    signInTestAccount,
    exportJson,
    importJson,
    loadSampleData,
    clearAll,
  } = useTrackerApi();

  const [fixedOpen, setFixedOpen] = useState(false);

  if (!hydrated) return <Skeleton className="h-96 w-full rounded-2xl" />;

  return (
    <div className="space-y-6">
      <PageHeader title={t("nav.settings")} description={t("settings.subtitle")} />

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Giao diện & Ngôn ngữ */}
        <div className="bento-card space-y-5 p-5">
          <div>
            <h2 className="text-sm font-bold text-foreground">{t("p2.appearanceTitle")}</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">{t("p2.appearanceSubtitle")}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTheme("light")}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors",
                  theme === "light"
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-foreground hover:bg-muted",
                )}
              >
                <Sun className="h-4 w-4" />
                {t("p2.lightMode")}
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors",
                  theme === "dark"
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-foreground hover:bg-muted",
                )}
              >
                <Moon className="h-4 w-4" />
                {t("p2.darkMode")}
              </button>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <h3 className="text-sm font-bold text-foreground">{t("settings.language")}</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">{t("settings.languageHint")}</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {locales.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLocale(l)}
                  className={cn(
                    "rounded-xl border px-3 py-2 text-xs font-semibold transition-colors",
                    l === locale
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card text-foreground hover:bg-muted",
                  )}
                >
                  {labels[l]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Hồ sơ sinh viên */}
        <div className="bento-card space-y-4 p-5">
          <h2 className="text-sm font-bold text-foreground">{t("settings.profile")}</h2>
          <div className="space-y-1.5">
            <Label htmlFor="s-name">{t("profile.fullName")}</Label>
            <Input
              id="s-name"
              value={profile.fullName}
              onChange={(e) => setProfile({ fullName: e.target.value })}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="s-faculty">{t("profile.faculty")}</Label>
              <Input
                id="s-faculty"
                value={profile.faculty}
                onChange={(e) => setProfile({ faculty: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="s-year">{t("profile.year")}</Label>
              <Input
                id="s-year"
                type="number"
                min={1}
                max={5}
                value={profile.year}
                onChange={(e) => setProfile({ year: Number(e.target.value) || 1 })}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="s-mssv">{t("profile.studentId")}</Label>
            <Input
              id="s-mssv"
              value={profile.studentId}
              onChange={(e) => setProfile({ studentId: e.target.value })}
            />
          </div>
        </div>

        {/* Quỹ giờ & Lịch cố định */}
        <div className="bento-card space-y-4 p-5">
          <h2 className="text-sm font-bold text-foreground">{t("p2.capacityBudgetTitle")}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="s-day">{t("capacity.perDay")}</Label>
              <Input
                id="s-day"
                type="number"
                min={1}
                max={16}
                value={timeBudget.maxHoursPerDay}
                onChange={(e) =>
                  setTimeBudget({ maxHoursPerDay: Math.max(1, Number(e.target.value) || 6) })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="s-week">{t("capacity.perWeek")}</Label>
              <Input
                id="s-week"
                type="number"
                min={1}
                max={80}
                value={timeBudget.maxHoursPerWeek}
                onChange={(e) =>
                  setTimeBudget({ maxHoursPerWeek: Math.max(1, Number(e.target.value) || 30) })
                }
              />
            </div>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-border bg-muted/35 p-3">
            <div>
              <p className="text-xs font-semibold text-foreground">{t("fixed.modalTitle")}</p>
              <p className="text-[11px] text-muted-foreground">
                {fixedSchedule.length} {t("fixed.slotsLabel")}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setFixedOpen(true)}>
              <CalendarClock className="h-3.5 w-3.5" />
              {t("fixed.manageBtn")}
            </Button>
          </div>
        </div>

        {/* Dữ liệu & Tài khoản Test */}
        <div className="bento-card space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-foreground">{t("settings.data")}</h2>
            {isTestAccount && (
              <Badge variant="secondary" className="font-mono text-[10px] text-primary">
                {TEST_ACCOUNT_CREDENTIALS.email}
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">{t("settings.dataHint")}</p>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                signInTestAccount(locale, true);
                toast({ title: t("p2.testResetToast"), tone: "success" });
              }}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              {isTestAccount ? t("p2.resetTestBtn") : t("p2.switchTestBtn")}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                loadSampleData(locale);
                toast({ title: t("p2.sampleLoadedToast"), tone: "success" });
              }}
            >
              <Database className="h-3.5 w-3.5" />
              {t("p2.loadSampleBtn")}
            </Button>

            <Button variant="outline" size="sm" onClick={exportJson}>
              <Download className="h-3.5 w-3.5" />
              {t("settings.export")}
            </Button>

            <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium hover:bg-muted">
              <Upload className="h-3.5 w-3.5" />
              {t("settings.import")}
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const err = importJson(await file.text());
                  toast({
                    title: err ?? t("edit.saved"),
                    tone: err ? "error" : "success",
                  });
                }}
              />
            </label>

            <Button
              variant="outline"
              size="sm"
              className="text-destructive"
              onClick={() => {
                if (confirm(t("settings.clearConfirm"))) {
                  clearAll();
                  toast({ title: t("settings.clear"), tone: "default" });
                }
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t("settings.clear")}
            </Button>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <Badge variant="secondary" className="font-mono text-[10px] font-normal">
              {t("settings.storageKey", { key: STORAGE_KEY })}
            </Badge>
            <Button
              size="xs"
              variant="ghost"
              onClick={() => {
                signInTestAccount(locale, true);
                toast({ title: t("p2.testResetToast"), tone: "success" });
              }}
              className="text-xs text-muted-foreground"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </Button>
          </div>
        </div>
      </div>

      <FixedScheduleDialog open={fixedOpen} onOpenChange={setFixedOpen} />
    </div>
  );
}
