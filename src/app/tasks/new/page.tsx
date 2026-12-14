"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import {
  BookOpen,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  HelpCircle,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTrackerApi } from "@/components/tracker-provider";
import { useToast } from "@/components/toast-provider";
import { Button } from "@/components/ui/button";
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  DIFFICULTIES,
  DIFFICULTY_BY_VALUE,
  IMPACTS,
  IMPACT_BY_VALUE,
  PROGRESS_STATUSES,
  QUADRANTS,
  TASK_TEMPLATES,
  type Difficulty,
  type Impact,
  type ProgressStatus,
  type Quadrant,
  type Task,
  type TaskTemplateId,
  type WorkspaceMode,
} from "@/lib/types";
import {
  addDays,
  deriveQuadrant,
  toISODate,
  validatePersonalDeadline,
} from "@/lib/domain";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const TEMPLATE_META: Record<
  TaskTemplateId,
  { icon: typeof BookOpen; labelKey: "tpl.homework" | "tpl.lab" | "tpl.group"; hintKey: "tpl.homeworkHint" | "tpl.labHint" | "tpl.groupHint" }
> = {
  homework: { icon: BookOpen, labelKey: "tpl.homework", hintKey: "tpl.homeworkHint" },
  lab_report: { icon: FlaskConical, labelKey: "tpl.lab", hintKey: "tpl.labHint" },
  group_project: { icon: Users, labelKey: "tpl.group", hintKey: "tpl.groupHint" },
};

function Form() {
  const searchParams = useSearchParams();
  const { hydrated, tasks } = useTrackerApi();
  const editId = searchParams.get("edit");

  if (!hydrated) return <Skeleton className="h-96 w-full rounded-2xl" />;

  const editTask = editId ? tasks.find((x) => x.id === editId) ?? null : null;
  return <TaskFormBody key={editTask?.id ?? "new"} editId={editId} initialTask={editTask} />;
}

function TaskFormBody({
  editId,
  initialTask,
}: {
  editId: string | null;
  initialTask: Task | null;
}) {
  const router = useRouter();
  const { t } = useI18n();
  const { toast } = useToast();
  const { members, workspaceMode, profile, upsertTask } = useTrackerApi();

  const defaultDeadline = initialTask?.deadline || addDays(toISODate(new Date()), 4);
  const [templateId, setTemplateId] = useState<TaskTemplateId | undefined>(initialTask?.templateId);
  const [scope, setScope] = useState<WorkspaceMode>(initialTask?.scope ?? workspaceMode);
  const [title, setTitle] = useState(initialTask?.title ?? "");
  const [subject, setSubject] = useState(initialTask?.subject ?? "");
  const [detail, setDetail] = useState(initialTask?.detail ?? "");
  const [deadline, setDeadline] = useState(defaultDeadline);
  const [personalDeadline, setPersonalDeadline] = useState(
    initialTask ? initialTask.personalDeadline : addDays(defaultDeadline, -2),
  );
  const [assignee, setAssignee] = useState(initialTask?.assignee ?? "");
  const [difficulty, setDifficulty] = useState<Difficulty>(initialTask?.difficulty ?? "medium");
  const [impact, setImpact] = useState<Impact>(initialTask?.impact ?? "high");
  const [quadrant, setQuadrant] = useState<Quadrant>(initialTask?.quadrant ?? "important_urgent");
  const [estimateHours, setEstimateHours] = useState(
    initialTask ? String(initialTask.estimateHours) : "2",
  );
  const [status, setStatus] = useState<ProgressStatus>(initialTask?.status ?? "not_started");
  const [issues, setIssues] = useState(initialTask?.issues ?? "");
  const [memo, setMemo] = useState(initialTask?.memo ?? "");
  const [showAdvanced, setShowAdvanced] = useState(Boolean(initialTask));
  const [error, setError] = useState<string | null>(null);

  const applyTemplate = (id: TaskTemplateId) => {
    const preset = TASK_TEMPLATES.find((p) => p.id === id);
    if (!preset) return;
    setTemplateId(id);
    setEstimateHours(String(preset.estimateHours));
    setDifficulty(preset.difficulty);
    setImpact(preset.impact);
    setQuadrant(preset.quadrant);
    setScope(preset.scope);
    if (deadline) setPersonalDeadline(addDays(deadline, -preset.personalOffsetDays));
    if (!title.trim()) setTitle(`${t(TEMPLATE_META[id].labelKey)} — `);
  };

  const maxPersonalDate = deadline ? addDays(deadline, -1) : undefined;
  const pdCheck = validatePersonalDeadline(deadline, personalDeadline);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(t("edit.titleRequired"));
      return;
    }
    if (!deadline) {
      setError(t("p2.deadlineRequired"));
      return;
    }
    const hours = Number(estimateHours);
    if (!Number.isFinite(hours) || hours <= 0) {
      setError(t("p2.hoursRequired"));
      return;
    }
    if (!pdCheck.valid) {
      setError(t("p2.pdBeforeOfficialError"));
      return;
    }

    setError(null);
    upsertTask({
      id: editId ?? undefined,
      scope,
      templateId,
      feature: subject.trim() || t("tpl.homework"),
      title: title.trim(),
      subject: subject.trim(),
      detail: detail.trim(),
      deadline,
      personalDeadline,
      assignee: assignee || profile.fullName || "",
      difficulty,
      impact,
      quadrant,
      estimateHours: hours,
      status,
      issues: issues.trim(),
      memo: memo.trim(),
      category: "study",
    });

    toast({
      title: editId ? t("edit.saved") : t("p2.taskCreated"),
      description: `${title.trim()} • ${hours}h`,
      tone: "success",
    });
    router.push("/board");
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        eyebrow={editId ? t("common.edit") : t("p2.templatesLabel")}
        title={editId ? t("edit.titleEdit") : t("edit.titleNew")}
        description={t("p2.quickAddSubtitle")}
      />

      <form onSubmit={handleSubmit} className="bento-card space-y-5 p-6">
        {!editId && (
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">
              {t("p2.templatesLabel")}
            </Label>
            <div className="grid gap-2 sm:grid-cols-3">
              {TASK_TEMPLATES.map((preset) => {
                const meta = TEMPLATE_META[preset.id];
                const Icon = meta.icon;
                const active = templateId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyTemplate(preset.id)}
                    className={cn(
                      "flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-all",
                      active
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background/60 hover:border-primary/40",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-xs font-bold">{t(meta.labelKey)}</span>
                    <span className="text-[11px] text-muted-foreground">{t(meta.hintKey)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="f-title">
            {t("edit.title")} <span className="text-destructive">*</span>
          </Label>
          <Input
            id="f-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t("p2.taskTitlePlaceholder")}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="f-deadline">
              {t("edit.deadline")} <span className="text-destructive">*</span>
            </Label>
            <Input
              id="f-deadline"
              type="date"
              value={deadline}
              onChange={(e) => {
                const next = e.target.value;
                setDeadline(next);
                if (next) {
                  if (!personalDeadline || !validatePersonalDeadline(next, personalDeadline).valid) {
                    setPersonalDeadline(addDays(next, -2));
                  }
                  setQuadrant(deriveQuadrant({ difficulty, impact, deadline: next }));
                }
              }}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="f-pd" className="inline-flex items-center gap-1">
                <CalendarClock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                {t("edit.personalDeadline")}
              </Label>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger type="button" className="text-muted-foreground">
                    <HelpCircle className="h-3.5 w-3.5" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs text-xs">{t("p2.pdTooltip")}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <Input
              id="f-pd"
              type="date"
              value={personalDeadline}
              max={maxPersonalDate}
              onChange={(e) => setPersonalDeadline(e.target.value)}
              className={cn(!pdCheck.valid && "border-destructive")}
            />
            <div className="flex gap-1.5">
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => deadline && setPersonalDeadline(addDays(deadline, -1))}
              >
                -1 {t("common.days")}
              </Button>
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => deadline && setPersonalDeadline(addDays(deadline, -2))}
              >
                -2 {t("common.days")}
              </Button>
            </div>
            {!pdCheck.valid && (
              <p className="text-[11px] font-medium text-destructive">
                {t("p2.pdBeforeOfficialError")}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="f-hours">
              {t("edit.estimate")} <span className="text-destructive">*</span>
            </Label>
            <Input
              id="f-hours"
              type="number"
              min={0.5}
              step={0.5}
              value={estimateHours}
              onChange={(e) => setEstimateHours(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label>{t("p2.workspaceScope")}</Label>
            <div className="grid grid-cols-2 rounded-xl border border-border bg-muted/60 p-0.5">
              {(["personal", "group"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setScope(m)}
                  className={cn(
                    "rounded-lg py-1.5 text-xs font-medium",
                    scope === m ? "bg-card text-foreground shadow-xs" : "text-muted-foreground",
                  )}
                >
                  {m === "personal" ? t("p2.modePersonal") : t("p2.modeGroup")}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>{t("edit.quadrant")}</Label>
          <div className="grid gap-2 sm:grid-cols-2">
            {QUADRANTS.map((q) => (
              <button
                key={q.value}
                type="button"
                onClick={() => setQuadrant(q.value)}
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors",
                  quadrant === q.value
                    ? "border-primary bg-primary/10 font-semibold text-foreground"
                    : "border-border bg-background/60 text-muted-foreground hover:bg-muted/50",
                )}
              >
                <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full", q.accentClass)} />
                <span>{t(q.labelKey)}</span>
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
        >
          {showAdvanced ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          {t("p2.advancedOptions")}
        </button>

        {showAdvanced && (
          <div className="space-y-4 rounded-xl border border-border bg-muted/30 p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="f-subject">{t("edit.subject")}</Label>
                <Input id="f-subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>{t("edit.status")}</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as ProgressStatus)}>
                  <SelectTrigger className="w-full">
                    <SelectValue>
                      {t(PROGRESS_STATUSES.find((s) => s.value === status)!.labelKey)}
                    </SelectValue>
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

            {scope === "group" && members.length > 0 && (
              <div className="space-y-1.5">
                <Label>{t("edit.assignee")}</Label>
                <Select
                  value={assignee || "none"}
                  onValueChange={(v) => setAssignee(v === "none" ? "" : (v ?? ""))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue>{assignee || t("edit.assigneeNone")}</SelectValue>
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
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>{t("edit.difficulty")}</Label>
                <Select value={difficulty} onValueChange={(v) => setDifficulty(v as Difficulty)}>
                  <SelectTrigger className="w-full">
                    <SelectValue>{t(DIFFICULTY_BY_VALUE[difficulty].labelKey)}</SelectValue>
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
                <Select value={impact} onValueChange={(v) => setImpact(v as Impact)}>
                  <SelectTrigger className="w-full">
                    <SelectValue>{t(IMPACT_BY_VALUE[impact].labelKey)}</SelectValue>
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
              <Label htmlFor="f-detail">{t("edit.detail")}</Label>
              <Textarea id="f-detail" rows={2} value={detail} onChange={(e) => setDetail(e.target.value)} />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="f-issues">{t("edit.issues")}</Label>
                <Textarea id="f-issues" rows={2} value={issues} onChange={(e) => setIssues(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="f-memo">{t("edit.memo")}</Label>
                <Textarea id="f-memo" rows={2} value={memo} onChange={(e) => setMemo(e.target.value)} />
              </div>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            {t("common.cancel")}
          </Button>
          <Button type="submit">{editId ? t("edit.save") : t("edit.create")}</Button>
        </div>
      </form>
    </div>
  );
}

export default function TaskFormPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
      <Form />
    </Suspense>
  );
}
