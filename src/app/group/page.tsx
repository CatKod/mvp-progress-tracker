"use client";

import Link from "next/link";
import { Users } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { ContextLinks } from "@/components/context-links";
import { StatCard } from "@/components/stat-card";
import { useTrackerApi } from "@/components/tracker-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useI18n } from "@/lib/i18n";

export default function GroupPage() {
  const { t } = useI18n();
  const { hydrated, workload, members, upsertMember, removeMember } = useTrackerApi();

  if (!hydrated) return <Skeleton className="h-96 w-full" />;

  const totalHours = workload.reduce((s, w) => s + w.estimateTotal, 0);
  const totalCapacity = workload.reduce((s, w) => s + w.capacityHours, 0);

  return (
    <div className="space-y-6">
      <PageHeader screenNo={10} title={t("nav.group")} description={t("group.subtitle")} />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={t("group.members")}
          value={members.length}
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard label={t("group.totalEstimate")} value={`${totalHours}${t("common.hoursShort")}`} />
        <StatCard
          label={t("group.totalCapacity")}
          value={`${totalCapacity}${t("common.hoursShort")}`}
          hint={t("group.allocated", {
            pct: Math.round((totalCapacity ? totalHours / totalCapacity : 0) * 100),
          })}
          tone={totalCapacity && totalHours > totalCapacity ? "bad" : "default"}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("group.members")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {members.map((m) => (
            <div
              key={m.id}
              className="flex flex-wrap items-center gap-2 rounded-lg border border-border px-3 py-2"
            >
              <Input
                aria-label={t("group.memberName")}
                defaultValue={m.name}
                className="h-8 w-48"
                onBlur={(e) => {
                  if (e.target.value !== m.name && e.target.value.trim())
                    upsertMember({
                      id: m.id,
                      name: e.target.value.trim(),
                      capacityHours: m.capacityHours,
                    });
                }}
              />
              <div className="flex items-center gap-1">
                <span className="text-xs text-muted-foreground">{t("group.capacity")}</span>
                <Input
                  aria-label={t("group.capacity")}
                  type="number"
                  defaultValue={m.capacityHours}
                  className="h-8 w-20"
                  onBlur={(e) =>
                    upsertMember({
                      id: m.id,
                      name: m.name,
                      capacityHours: Number(e.target.value) || 0,
                    })
                  }
                />
                <span className="text-xs text-muted-foreground">{t("common.hoursShort")}</span>
              </div>
              <Badge variant="secondary" className="font-normal">
                {workload.find((w) => w.member.id === m.id)?.tasks.length ?? 0} {t("common.tasks")}
              </Badge>
              <Button variant="ghost" size="xs" onClick={() => removeMember(m.id)}>
                {t("common.delete")}
              </Button>
            </div>
          ))}

          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-border px-3 py-2">
            <Input
              id="new-member-name"
              aria-label={t("group.newMember")}
              placeholder={t("group.newMember")}
              className="h-8 w-48"
            />
            <Input
              id="new-member-hours"
              aria-label={t("group.capacity")}
              type="number"
              placeholder="20"
              defaultValue={20}
              className="h-8 w-20"
            />
            <Button
              size="sm"
              onClick={() => {
                const name = (document.getElementById("new-member-name") as HTMLInputElement)?.value?.trim();
                const hours =
                  Number((document.getElementById("new-member-hours") as HTMLInputElement)?.value) || 0;
                if (name) upsertMember({ name, capacityHours: hours });
                const nameEl = document.getElementById("new-member-name") as HTMLInputElement | null;
                if (nameEl) nameEl.value = "";
              }}
            >
              {t("group.addMember")}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("group.tableTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("group.colMember")}</TableHead>
                <TableHead>{t("group.colCapacity")}</TableHead>
                <TableHead>{t("group.colEstimate")}</TableHead>
                <TableHead>{t("group.colUtilization")}</TableHead>
                <TableHead>{t("group.colProgress")}</TableHead>
                <TableHead>{t("group.colTasks")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workload.map((w) => (
                <TableRow key={w.member.id}>
                  <TableCell className="font-medium">{w.member.name}</TableCell>
                  <TableCell className="tabular-nums">{w.capacityHours}h</TableCell>
                  <TableCell className="tabular-nums">{w.estimateTotal}h</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        w.utilization > 1
                          ? "border-red-200 bg-red-50 text-red-700"
                          : w.utilization > 0.85
                            ? "border-amber-200 bg-amber-50 text-amber-700"
                            : "border-emerald-200 bg-emerald-50 text-emerald-700"
                      }
                    >
                      {Math.round(w.utilization * 100)}%
                    </Badge>
                  </TableCell>
                  <TableCell className="min-w-32">
                    <Progress value={Math.round(w.progress * 100)} className="h-1.5" />
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {w.tasks.slice(0, 3).map((task) => (
                        <Link
                          key={task.id}
                          href={`/tasks/detail?id=${task.id}`}
                          className="max-w-32 truncate rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground hover:bg-border"
                        >
                          {task.title}
                        </Link>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <ContextLinks route="/group" />
    </div>
  );
}
