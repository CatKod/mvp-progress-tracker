"use client";

import Link from "next/link";
import { CircleAlert } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { ContextLinks } from "@/components/context-links";
import { useTrackerApi } from "@/components/tracker-provider";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/lib/i18n";
import { useDomainMessages } from "@/lib/i18n/messages";

export default function AlertsPage() {
  const { t, formatDate } = useI18n();
  const { conflictMessage } = useDomainMessages();
  const { hydrated, conflicts, tasks } = useTrackerApi();

  if (!hydrated) return <Skeleton className="h-96 w-full" />;

  const byId = (id: string) => tasks.find((task) => task.id === id);

  return (
    <div className="space-y-6">
      <PageHeader
        screenNo={19}
        title={t("nav.alerts")}
        description={t("alerts.subtitle")}
      />

      {conflicts.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            {t("alerts.empty")}
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {conflicts.map((c) => (
          <Card
            key={c.id}
            className={c.kind === "same_day" ? "border-red-200" : "border-amber-200"}
          >
            <CardContent className="pt-4">
              <div className="flex items-start gap-3">
                <CircleAlert
                  className={
                    c.kind === "same_day"
                      ? "mt-0.5 h-5 w-5 shrink-0 text-red-500"
                      : "mt-0.5 h-5 w-5 shrink-0 text-amber-500"
                  }
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-foreground">
                      {conflictMessage(c)}
                    </p>
                    <Badge
                      variant="outline"
                      className={
                        c.kind === "same_day"
                          ? "border-red-200 bg-red-50 text-red-700"
                          : "border-amber-200 bg-amber-50 text-amber-700"
                      }
                    >
                      {c.kind === "same_day" ? t("alerts.sameDay") : t("alerts.tooClose")}
                    </Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {c.taskIds.map((id) => {
                      const task = byId(id);
                      if (!task) return null;
                      return (
                        <Link
                          key={id}
                          href={`/tasks/detail?id=${id}`}
                          className="rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs text-foreground hover:border-primary hover:bg-primary/10"
                        >
                          {task.title} ・ {task.estimateHours}h
                        </Link>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {t("alerts.totalLoad", {
                      hours: c.totalHours,
                      date: formatDate(c.date),
                    })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <ContextLinks route="/alerts" />
    </div>
  );
}
