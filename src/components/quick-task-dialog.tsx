"use client";

import { useState } from "react";
import {
  BookOpen,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  HelpCircle,
  Plus,
  Users,
} from "lucide-react";
import { useTrackerApi } from "@/components/tracker-provider";
import { useToast } from "@/components/toast-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  addDays,
  deriveQuadrant,
  toISODate,
  validatePersonalDeadline,
} from "@/lib/domain";
import { useI18n } from "@/lib/i18n";
import {
  DIFFICULTIES,
  DIFFICULTY_BY_VALUE,
  IMPACTS,
  IMPACT_BY_VALUE,
  QUADRANTS,
  TASK_TEMPLATES,
  type Difficulty,
  type Impact,
  type Quadrant,
  type Task,
  type TaskTemplateId,
  type WorkspaceMode,
} from "@/lib/types";
import { cn } from "@/lib/utils";

const TEMPLATE_META: Record<
  TaskTemplateId,
  { icon: typeof BookOpen; labelKey: "tpl.homework" | "tpl.lab" | "tpl.group"; hintKey: "tpl.homeworkHint" | "tpl.labHint" | "tpl.groupHint" }
> = {
  homework: { icon: BookOpen, labelKey: "tpl.homework", hintKey: "tpl.homeworkHint" },
  lab_report: { icon: FlaskConical, labelKey: "tpl.lab", hintKey: "tpl.labHint" },
  group_project: { icon: Users, labelKey: "tpl.group", hintKey: "tpl.groupHint" },
};

export function QuickTaskDialog({
  open,
  onOpenChange,
  editTask,
  defaultQuadrant,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editTask?: Task | null;
  defaultQuadrant?: Quadrant;
}) {
  const { workspaceMode } = useTrackerApi();
  const formKey = `${open ? "open" : "closed"}-${editTask?.id ?? "new"}-${workspaceMode}-${defaultQuadrant ?? ""}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && (
        <QuickTaskDialogBody
          key={formKey}
          onClose={() => onOpenChange(false)}
          editTask={editTask}
          defaultQuadrant={defaultQuadrant}
        />
      )}
    </Dialog>
  );
}

function QuickTaskDialogBody({
  onClose,
  editTask,
  defaultQuadrant,
}: {
  onClose: () => void;
  editTask?: Task | null;
  defaultQuadrant?: Quadrant;
}) {
  const { t } = useI18n();
  const { toast } = useToast();
  const { workspaceMode, members, profile, upsertTask } = useTrackerApi();

  const defaultDeadline = editTask?.deadline || addDays(toISODate(new Date()), 4);
  const [templateId, setTemplateId] = useState<TaskTemplateId | undefined>(editTask?.templateId);
  const [scope, setScope] = useState<WorkspaceMode>(editTask?.scope ?? workspaceMode);
  const [title, setTitle] = useState(editTask?.title ?? "");
  const [subject, setSubject] = useState(editTask?.subject ?? "");
  const [deadline, setDeadline] = useState(defaultDeadline);
  const [personalDeadline, setPersonalDeadline] = useState(
    editTask ? editTask.personalDeadline : addDays(defaultDeadline, -2),
  );
  const [estimateHours, setEstimateHours] = useState(
    editTask ? String(editTask.estimateHours) : "2",
  );
  const [quadrant, setQuadrant] = useState<Quadrant>(
    editTask?.quadrant ?? defaultQuadrant ?? "important_urgent",
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(editTask?.difficulty ?? "medium");
  const [impact, setImpact] = useState<Impact>(editTask?.impact ?? "high");
  const [assignee, setAssignee] = useState(
    editTask?.assignee ?? profile.fullName ?? members[0]?.name ?? "",
  );
  const [detail, setDetail] = useState(editTask?.detail ?? "");
  const [showAdvanced, setShowAdvanced] = useState(Boolean(editTask?.detail || editTask?.subject));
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
    if (deadline) {
      setPersonalDeadline(addDays(deadline, -preset.personalOffsetDays));
    }
    if (!title.trim()) {
      setTitle(t(TEMPLATE_META[id].labelKey) + " — ");
    }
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

    upsertTask({
      id: editTask?.id,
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
      status: editTask?.status ?? "not_started",
      blocks: editTask?.blocks ?? [],
    });

    toast({
      title: editTask ? t("edit.saved") : t("p2.taskCreated"),
      description: `${title.trim()} • ${hours}h`,
      tone: "success",
    });
    onClose();
  };

  return (
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Plus className="h-4 w-4" />
            </span>
            {editTask ? t("edit.titleEdit") : t("p2.quickAddTitle")}
          </DialogTitle>
          <DialogDescription>{t("p2.quickAddSubtitle")}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 3 Template chọn nhanh 1 chạm */}
          {!editTask && (
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                {t("p2.templatesLabel")}
              </Label>
              <div className="grid grid-cols-3 gap-2">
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
                        "flex flex-col items-start gap-1 rounded-xl border p-2.5 text-left transition-all",
                        active
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-card hover:border-primary/40 hover:bg-muted/40",
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="text-xs font-semibold leading-tight">
                        {t(meta.labelKey)}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {t(meta.hintKey)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tên task */}
          <div className="space-y-1.5">
            <Label htmlFor="qt-title">
              {t("edit.title")} <span className="text-destructive">*</span>
            </Label>
            <Input
              id="qt-title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              placeholder={t("p2.taskTitlePlaceholder")}
              autoFocus
            />
          </div>

          {/* Deadline chính thức + Personal Deadline với ràng buộc maxDate + Tooltip */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="qt-deadline">
                {t("edit.deadline")} <span className="text-destructive">*</span>
              </Label>
              <Input
                id="qt-deadline"
                type="date"
                value={deadline}
                onChange={(e) => {
                  const next = e.target.value;
                  setDeadline(next);
                  if (next) {
                    const suggested = addDays(next, -2);
                    if (!personalDeadline || !validatePersonalDeadline(next, personalDeadline).valid) {
                      setPersonalDeadline(suggested);
                    }
                    setQuadrant(deriveQuadrant({ difficulty, impact, deadline: next }));
                  }
                }}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <Label htmlFor="qt-pd" className="inline-flex items-center gap-1">
                  <CalendarClock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  {t("edit.personalDeadline")}
                </Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger
                      type="button"
                      className="text-muted-foreground hover:text-foreground"
                      aria-label={t("p2.pdTooltip")}
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs text-xs">
                      {t("p2.pdTooltip")}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <Input
                id="qt-pd"
                type="date"
                value={personalDeadline}
                max={maxPersonalDate}
                onChange={(e) => {
                  setPersonalDeadline(e.target.value);
                  if (error) setError(null);
                }}
                className={cn(!pdCheck.valid && "border-destructive focus-visible:ring-destructive")}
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

          {/* Số giờ dự kiến + Phạm vi Cá nhân/Nhóm */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="qt-hours">
                {t("edit.estimate")} <span className="text-destructive">*</span>
              </Label>
              <Input
                id="qt-hours"
                type="number"
                min={0.5}
                step={0.5}
                value={estimateHours}
                onChange={(e) => setEstimateHours(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label>{t("p2.workspaceScope")}</Label>
              <div
                role="radiogroup"
                aria-label={t("p2.workspaceScope")}
                className="grid grid-cols-2 rounded-lg border border-border bg-muted/60 p-0.5"
              >
                {(["personal", "group"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={scope === m}
                    onClick={() => setScope(m)}
                    className={cn(
                      "rounded-md py-1.5 text-xs font-medium transition-all",
                      scope === m
                        ? "bg-card text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {m === "personal" ? t("p2.modePersonal") : t("p2.modeGroup")}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Góc Eisenhower */}
          <div className="space-y-1.5">
            <Label>{t("edit.quadrant")}</Label>
            <div className="grid grid-cols-2 gap-1.5">
              {QUADRANTS.map((q) => (
                <button
                  key={q.value}
                  type="button"
                  onClick={() => setQuadrant(q.value)}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors",
                    quadrant === q.value
                      ? "border-primary bg-primary/10 font-medium text-foreground"
                      : "border-border bg-card text-muted-foreground hover:bg-muted/50",
                  )}
                >
                  <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full", q.accentClass)} />
                  <span className="truncate">{t(q.labelKey)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Thu gọn tùy chọn nâng cao để giữ form siêu gọn */}
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            {showAdvanced ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            {t("p2.advancedOptions")}
          </button>

          {showAdvanced && (
            <div className="space-y-3 rounded-xl border border-border/80 bg-muted/30 p-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="qt-subject">{t("edit.subject")}</Label>
                  <Input
                    id="qt-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="IT3190, IT4409..."
                  />
                </div>
                {scope === "group" && members.length > 0 && (
                  <div className="space-y-1.5">
                    <Label>{t("edit.assignee")}</Label>
                    <Select
                      value={assignee || "none"}
                      onValueChange={(v) => setAssignee(v === "none" ? "" : (v ?? ""))}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder={t("edit.assigneeNone")}>
                          {assignee || t("edit.assigneeNone")}
                        </SelectValue>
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
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>{t("edit.difficulty")}</Label>
                  <Select
                    value={difficulty}
                    onValueChange={(v) => setDifficulty(v as Difficulty)}
                  >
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
                <Label htmlFor="qt-detail">{t("edit.detail")}</Label>
                <Textarea
                  id="qt-detail"
                  rows={2}
                  value={detail}
                  onChange={(e) => setDetail(e.target.value)}
                />
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {t("common.cancel")}
            </Button>
            <Button type="submit">{editTask ? t("edit.save") : t("edit.create")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
  );
}
