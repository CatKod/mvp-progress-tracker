"use client";

import Link from "next/link";
import { CalendarClock, ListChecks } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { ContextLinks } from "@/components/context-links";
import { useTrackerApi } from "@/components/tracker-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { DIFFICULTIES, IMPACTS } from "@/lib/types";
import { useI18n } from "@/lib/i18n";
import { useDomainMessages } from "@/lib/i18n/messages";

export default function PriorityPage() {
  const { t } = useI18n();
  const { priorityReason } = useDomainMessages();
  const { hydrated, priority } = useTrackerApi();

  if (!hydrated) return <Skeleton className="h-96 w-full" />;

  const max = priority.length ? priority[0].score : 1;

  return (
    <div className="space-y-6">
      <PageHeader
        screenNo={9}
        title={t("nav.priority")}
        description={t("priority.subtitle")}
        actions={
          <Link
            href="/personal-deadline"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <CalendarClock className="h-4 w-4" />
            {t("nav.personalDeadline")}
          </Link>
        }
      />

      <Card>
        <CardContent className="pt-4">
          <div className="mb-3 flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-primary" />
            <p className="text-sm font-medium text-foreground">
              {t("priority.list", { n: priority.length })}
            </p>
          </div>
          <div className="space-y-3">
            {priority.length === 0 && (
              <p className="text-sm text-muted-foreground">{t("priority.empty")}</p>
            )}
            {priority.map((p, idx) => (
              <div key={p.task.id} className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/tasks/detail?id=${p.task.id}`}
                      className="truncate text-sm font-medium text-foreground hover:text-primary"
                    >
                      {p.task.title}
                    </Link>
                    <StatusBadge status={p.task.status} />
                    <Badge variant="outline" className="font-normal">
                      {t("priority.difficulty", {
                        value: t(
                          DIFFICULTIES.find((d) => d.value === p.task.difficulty)?.labelKey ??
                            "difficulty.medium",
                        ),
                      })}
                    </Badge>
                    <Badge variant="outline" className="font-normal">
                      {t("priority.impact", {
                        value: t(
                          IMPACTS.find((i) => i.value === p.task.impact)?.labelKey ??
                            "impact.medium",
                        ),
                      })}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{priorityReason(p.reason)}</p>
                  <Progress value={Math.round((p.score / max) * 100)} className="mt-1.5 h-1.5" />
                </div>
                <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground">
                  {p.score}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <ContextLinks route="/priority" />
    </div>
  );
}
