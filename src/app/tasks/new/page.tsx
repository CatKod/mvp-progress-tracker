"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { useTrackerApi } from "@/components/tracker-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  DIFFICULTIES,
  DIFFICULTY_BY_VALUE,
  IMPACTS,
  IMPACT_BY_VALUE,
  PROGRESS_STATUSES,
  QUADRANTS,
  QUADRANT_BY_VALUE,
  TASK_CATEGORIES,
  CATEGORY_BY_VALUE,
} from "@/lib/types";
import type {
  Difficulty,
  Impact,
  ProgressStatus,
  Quadrant,
  TaskCategory,
} from "@/lib/types";
import { addDays, deriveQuadrant, toISODate } from "@/lib/domain";
import { useI18n } from "@/lib/i18n";

function Form() {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const { hydrated, tasks, members, upsertTask } = useTrackerApi();
  const editId = searchParams.get("edit");

  const [feature, setFeature] = useState("Tính năng tạo & quản lý Task");
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [detail, setDetail] = useState("");
  const [deadline, setDeadline] = useState(toISODate(new Date()));
  const [personalDeadline, setPersonalDeadline] = useState("");
  const [assignee, setAssignee] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [impact, setImpact] = useState<Impact>("medium");
  const [quadrant, setQuadrant] = useState<Quadrant>("important_not_urgent");
  const [estimateHours, setEstimateHours] = useState("8");
  const [status, setStatus] = useState<ProgressStatus>("not_started");
  const [issues, setIssues] = useState("");
  const [memo, setMemo] = useState("");
  const [category, setCategory] = useState<TaskCategory>("study");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!hydrated || !editId) return;
    const task = tasks.find((x) => x.id === editId);
    if (!task) return;
    setFeature(task.feature);
    setTitle(task.title);
    setSubject(task.subject);
    setDetail(task.detail);
    setDeadline(task.deadline);
    setPersonalDeadline(task.personalDeadline);
    setAssignee(task.assignee);
    setDifficulty(task.difficulty);
    setImpact(task.impact);
    setQuadrant(task.quadrant);
    setEstimateHours(String(task.estimateHours));
    setStatus(task.status);
    setIssues(task.issues);
    setMemo(task.memo);
    setCategory(task.category);
  }, [hydrated, editId, tasks]);

  if (!hydrated) return <Skeleton className="h-96 w-full" />;

  const handleSubmit = () => {
    if (!title.trim()) {
      setError(t("edit.titleRequired"));
      return;
    }
    setError(null);
    upsertTask({
      id: editId ?? undefined,
      feature,
      title: title.trim(),
      subject,
      detail,
      deadline,
      personalDeadline,
      assignee,
      difficulty,
      impact,
      quadrant,
      estimateHours: Number(estimateHours) || 0,
      status,
      issues,
      memo,
      category,
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
    if (!editId) {
      setTitle("");
      setDetail("");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        screenNo={18}
        title={editId ? t("edit.titleEdit") : t("edit.titleNew")}
        description={t("edit.subtitle")}
        actions={
          <Button onClick={handleSubmit} disabled={!title.trim()}>
            {editId ? t("edit.save") : t("edit.create")}
          </Button>
        }
      />

      {saved && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {t("edit.saved")}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("edit.basic")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="feature">{t("edit.feature")}</Label>
              <Input id="feature" value={feature} onChange={(e) => setFeature(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="title">
                {t("edit.title")} *
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t("edit.title")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="subject">{t("edit.subject")}</Label>
              <Input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="detail">{t("edit.detail")}</Label>
              <Textarea
                id="detail"
                rows={3}
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="assignee">{t("edit.assignee")}</Label>
              <Select
                value={assignee || "none"}
                onValueChange={(v) => setAssignee(v === "none" ? "" : (v ?? ""))}
              >
                <SelectTrigger id="assignee" className="w-full">
                  <SelectValue placeholder={t("edit.assigneeNone")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{t("edit.assigneeNone")}</SelectItem>
                  {members.map((m) => (
                    <SelectItem key={m.id} value={m.name}>
                      {m.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("edit.deadlinePriority")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="deadline">{t("edit.deadline")}</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => {
                    setDeadline(e.target.value);
                    setQuadrant(
                      deriveQuadrant({ difficulty, impact, deadline: e.target.value }),
                    );
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pd">{t("edit.personalDeadline")}</Label>
                <Input
                  id="pd"
                  type="date"
                  value={personalDeadline}
                  onChange={(e) => setPersonalDeadline(e.target.value)}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => setPersonalDeadline(addDays(deadline, -2))}
                >
                  {t("edit.pdAuto")}
                </Button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>{t("edit.difficulty")}</Label>
                <Select
                  value={difficulty}
                  onValueChange={(v) => {
                    const d = v as Difficulty;
                    setDifficulty(d);
                    setQuadrant(deriveQuadrant({ difficulty: d, impact, deadline }));
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DIFFICULTIES.map((d) => (
                      <SelectItem key={d.value} value={d.value}>
                        {t(DIFFICULTY_BY_VALUE[d.value].labelKey)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>{t("edit.impact")}</Label>
                <Select
                  value={impact}
                  onValueChange={(v) => {
                    const i = v as Impact;
                    setImpact(i);
                    setQuadrant(deriveQuadrant({ difficulty, impact: i, deadline }));
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {IMPACTS.map((i) => (
                      <SelectItem key={i.value} value={i.value}>
                        {t(IMPACT_BY_VALUE[i.value].labelKey)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>{t("edit.quadrant")}</Label>
              <Select value={quadrant} onValueChange={(v) => setQuadrant(v as Quadrant)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {QUADRANTS.map((q) => (
                    <SelectItem key={q.value} value={q.value}>
                      {t(q.labelKey)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="hours">{t("edit.estimate")}</Label>
                <Input
                  id="hours"
                  type="number"
                  min={0}
                  value={estimateHours}
                  onChange={(e) => setEstimateHours(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>{t("edit.status")}</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as ProgressStatus)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROGRESS_STATUSES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {t(s.labelKey)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>{t("edit.category")}</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as TaskCategory)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TASK_CATEGORIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {t(CATEGORY_BY_VALUE[c.value].labelKey)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">{t("edit.notesMemo")}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="issues">{t("edit.issues")}</Label>
              <Textarea
                id="issues"
                rows={3}
                value={issues}
                onChange={(e) => setIssues(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="memo">{t("edit.memo")}</Label>
              <Textarea
                id="memo"
                rows={3}
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function TaskFormPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <Form />
    </Suspense>
  );
}
