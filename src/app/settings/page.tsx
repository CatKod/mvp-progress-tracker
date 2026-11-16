"use client";

import Link from "next/link";
import { Settings as SettingsIcon } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTrackerApi } from "@/components/tracker-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { STORAGE_KEY } from "@/lib/use-tracker";
import { useI18n } from "@/lib/i18n";

export default function SettingsPage() {
  const { t, locale, locales, labels, setLocale } = useI18n();
  const {
    hydrated,
    profile,
    setProfile,
    quietHours,
    setQuietHours,
    peakMode,
    setPeakMode,
    timeBudget,
    setTimeBudget,
    exportJson,
    importJson,
    resetToSample,
    clearAll,
  } = useTrackerApi();

  if (!hydrated) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="space-y-6">
      <PageHeader screenNo={12} title={t("nav.settings")} description={t("settings.subtitle")} />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Ngôn ngữ */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("settings.language")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">{t("settings.languageHint")}</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {locales.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLocale(l)}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                    l === locale
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card text-foreground hover:bg-muted"
                  }`}
                >
                  {labels[l]}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Hồ sơ */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("settings.profile")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">{t("profile.fullName")}</Label>
              <Input
                id="name"
                value={profile.fullName}
                onChange={(e) => setProfile({ fullName: e.target.value })}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="faculty">{t("profile.faculty")}</Label>
                <Input
                  id="faculty"
                  value={profile.faculty}
                  onChange={(e) => setProfile({ faculty: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="year">{t("profile.year")}</Label>
                <Input
                  id="year"
                  type="number"
                  min={1}
                  max={5}
                  value={profile.year}
                  onChange={(e) => setProfile({ year: Number(e.target.value) || 1 })}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mssv">{t("profile.studentId")}</Label>
              <Input
                id="mssv"
                value={profile.studentId}
                onChange={(e) => setProfile({ studentId: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Thông báo */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("settings.notifications")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="qd">{t("capacity.perDay")}</Label>
              <Input
                id="qd"
                type="number"
                min={0}
                value={timeBudget.maxHoursPerDay}
                onChange={(e) => setTimeBudget({ maxHoursPerDay: Number(e.target.value) || 0 })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="qw">{t("capacity.perWeek")}</Label>
              <Input
                id="qw"
                type="number"
                min={0}
                value={timeBudget.maxHoursPerWeek}
                onChange={(e) => setTimeBudget({ maxHoursPerWeek: Number(e.target.value) || 0 })}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="quiet">{t("quiet.enable")}</Label>
              <Switch
                id="quiet"
                checked={quietHours.enabled}
                onCheckedChange={(v) => setQuietHours({ enabled: v })}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="peak">{t("peak.enable")}</Label>
              <Switch
                id="peak"
                checked={peakMode.enabled}
                onCheckedChange={(v) => setPeakMode({ enabled: v })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Dữ liệu */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <SettingsIcon className="h-4 w-4 text-primary" />
              {t("settings.data")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">{t("settings.dataHint")}</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={exportJson}>
                {t("settings.export")}
              </Button>
              <label className="inline-flex h-7 cursor-pointer items-center rounded-lg border border-border bg-background px-2.5 text-sm font-medium hover:bg-muted">
                {t("settings.import")}
                <input
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const err = importJson(await file.text());
                    if (err) alert(err);
                  }}
                />
              </label>
              <Button
                variant="outline"
                size="sm"
                onClick={() => resetToSample(locale)}
              >
                {t("settings.reset")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-destructive"
                onClick={() => {
                  if (confirm(t("settings.clearConfirm"))) clearAll();
                }}
              >
                {t("settings.clear")}
              </Button>
            </div>
            <Badge variant="secondary" className="font-normal">
              {t("settings.storageKey", { key: STORAGE_KEY })}
            </Badge>
          </CardContent>
        </Card>
      </div>

      <p className="text-xs text-muted-foreground">
        {t("settings.firstRun")}{" "}
        <Link href="/" className="text-primary hover:underline">
          {t("nav.dashboard")}
        </Link>
      </p>
    </div>
  );
}
