"use client";

import { Clock3 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTrackerApi } from "@/components/tracker-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/lib/i18n";

export default function CapacityPage() {
  const { t } = useI18n();
  const { hydrated, timeBudget, setTimeBudget, overall } = useTrackerApi();

  if (!hydrated) return <Skeleton className="h-96 w-full" />;

  const overWeek = overall.estimateTotal > timeBudget.maxHoursPerWeek;

  return (
    <div className="space-y-6">
      <PageHeader
        screenNo={14}
        title={t("nav.capacity")}
        description={t("capacity.subtitle")}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock3 className="h-4 w-4 text-primary" />
              {t("capacity.limits")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="perday">{t("capacity.perDay")}</Label>
              <Input
                id="perday"
                type="number"
                min={0}
                value={timeBudget.maxHoursPerDay}
                onChange={(e) => setTimeBudget({ maxHoursPerDay: Number(e.target.value) || 0 })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="perweek">{t("capacity.perWeek")}</Label>
              <Input
                id="perweek"
                type="number"
                min={0}
                value={timeBudget.maxHoursPerWeek}
                onChange={(e) => setTimeBudget({ maxHoursPerWeek: Number(e.target.value) || 0 })}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("capacity.current")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <Row label={t("capacity.totalWeek")} value={`${overall.estimateTotal}h`} />
            <Row label={t("capacity.totalCapacity")} value={`${overall.capacityTotal}h`} />
            <Row
              label={t("capacity.overBudget")}
              value={overWeek ? t("capacity.overYes") : t("capacity.overNo")}
              tone={overWeek ? "bad" : "good"}
            />
            <Row
              label={t("capacity.avgDay")}
              value={`${Math.round(overall.estimateTotal / 7)}h`}
            />
            <Row
              label={t("capacity.avgTask")}
              value={`${Math.round(overall.estimateTotal / Math.max(1, overall.totalTasks))}h / ${t("common.tasks")}`}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "good" | "bad";
}) {
  return (
    <div className="flex items-center justify-between border-b border-border/60 pb-2 last:border-b-0">
      <span className="text-muted-foreground">{label}</span>
      <span
        className={
          tone === "bad"
            ? "font-medium text-destructive"
            : tone === "good"
              ? "font-medium text-emerald-600"
              : "font-medium text-foreground"
        }
      >
        {value}
      </span>
    </div>
  );
}
