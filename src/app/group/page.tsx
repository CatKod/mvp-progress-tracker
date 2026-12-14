"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Trash2, Users } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { useTrackerApi } from "@/components/tracker-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  const [newName, setNewName] = useState("");
  const [newHours, setNewHours] = useState("14");

  if (!hydrated) return <Skeleton className="h-96 w-full rounded-2xl" />;

  const totalHours = workload.reduce((s, w) => s + w.estimateTotal, 0);
  const totalCapacity = workload.reduce((s, w) => s + w.capacityHours, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("p2.modeGroup")}
        title={t("nav.group")}
        description={t("group.subtitle")}
      />

      <div className="grid gap-3.5 sm:grid-cols-3">
        <StatCard
          label={t("group.members")}
          value={members.length}
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard
          label={t("group.totalEstimate")}
          value={`${totalHours}${t("common.hoursShort")}`}
        />
        <StatCard
          label={t("group.totalCapacity")}
          value={`${totalCapacity}${t("common.hoursShort")}`}
          hint={t("group.allocated", {
            pct: Math.round((totalCapacity ? totalHours / totalCapacity : 0) * 100),
          })}
          tone={totalCapacity && totalHours > totalCapacity ? "bad" : "default"}
        />
      </div>

      {/* Members editor */}
      <div className="bento-card space-y-3 p-5">
        <h2 className="text-sm font-bold text-foreground">{t("group.members")}</h2>
        <div className="space-y-2">
          {members.map((m) => (
            <div
              key={m.id}
              className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-background/60 px-3 py-2"
            >
              <Input
                aria-label={t("group.memberName")}
                defaultValue={m.name}
                className="h-8 w-44"
                onBlur={(e) => {
                  if (e.target.value !== m.name && e.target.value.trim()) {
                    upsertMember({
                      id: m.id,
                      name: e.target.value.trim(),
                      capacityHours: m.capacityHours,
                    });
                  }
                }}
              />
              <div className="flex items-center gap-1.5">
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
              <Button
                variant="ghost"
                size="icon-xs"
                className="ml-auto text-muted-foreground hover:text-destructive"
                onClick={() => removeMember(m.id)}
                aria-label={t("common.delete")}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newName.trim()) return;
            upsertMember({ name: newName.trim(), capacityHours: Number(newHours) || 14 });
            setNewName("");
          }}
          className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-border p-3"
        >
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={t("group.newMember")}
            className="h-8 w-48"
          />
          <Input
            type="number"
            value={newHours}
            onChange={(e) => setNewHours(e.target.value)}
            className="h-8 w-20"
          />
          <Button type="submit" size="sm">
            <Plus className="h-3.5 w-3.5" />
            {t("group.addMember")}
          </Button>
        </form>
      </div>

      {/* Workload Table */}
      <div className="bento-card overflow-x-auto p-5">
        <h2 className="mb-3 text-sm font-bold text-foreground">{t("group.tableTitle")}</h2>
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
                <TableCell className="font-semibold">{w.member.name}</TableCell>
                <TableCell className="tabular-nums">{w.capacityHours}h</TableCell>
                <TableCell className="tabular-nums">{w.estimateTotal}h</TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={
                      w.utilization > 1
                        ? "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300"
                        : w.utilization > 0.85
                          ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                          : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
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
                        className="max-w-36 truncate rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground hover:text-foreground"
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
      </div>
    </div>
  );
}
