"use client";

import { useState } from "react";
import { Check, Mail } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTrackerApi } from "@/components/tracker-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { addDays } from "@/lib/domain";
import { buildExtensionTemplate } from "@/lib/extension-template";
import { useI18n } from "@/lib/i18n";

const LANGS = [
  { value: "vi", label: "Tiếng Việt" },
  { value: "en", label: "English" },
  { value: "ja", label: "日本語" },
] as const;

export default function ExtendPage() {
  const { t, formatDate } = useI18n();
  const { hydrated, visibleTasks, extensionRequests, addExtensionRequest } = useTrackerApi();
  const [taskId, setTaskId] = useState<string>("");
  const [days, setDays] = useState(2);
  const [copied, setCopied] = useState(false);

  if (!hydrated) return <Skeleton className="h-96 w-full" />;

  const task = visibleTasks.find((x) => x.id === taskId) ?? visibleTasks[0];

  if (!task) {
    return (
      <div className="space-y-6">
        <PageHeader
          screenNo={23}
          title={t("nav.extend")}
          description={t("extend.subtitle")}
        />
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            {t("common.empty")}
          </CardContent>
        </Card>
      </div>
    );
  }

  const copy = (lang: "vi" | "en" | "ja") => {
    const tpl = buildExtensionTemplate(task, days, lang);
    navigator.clipboard?.writeText(`${tpl.subject}\n\n${tpl.body}`);
    addExtensionRequest({
      taskId: task.id,
      requestedDays: days,
      newDeadline: addDays(task.deadline, days),
      message: tpl.body,
      template: lang,
    });
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        screenNo={23}
        title={t("nav.extend")}
        description={t("extend.subtitle")}
      />

      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Mail className="h-4 w-4 text-primary" />
            {t("extend.forTask", { title: task.title })}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="task-select">{t("edit.title")}</Label>
              <select
                id="task-select"
                className="h-8 w-full rounded-lg border border-input bg-card px-2.5 text-sm text-foreground outline-none focus-visible:border-ring"
                value={task.id}
                onChange={(e) => setTaskId(e.target.value)}
              >
                {visibleTasks.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="days">{t("extend.days")}</Label>
              <Input
                id="days"
                type="number"
                min={1}
                value={days}
                onChange={(e) => setDays(Number(e.target.value) || 1)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="current-deadline">{t("extend.currentDeadline")}</Label>
              <Input id="current-deadline" readOnly value={formatDate(task.deadline)} />
            </div>
          </div>

          <Tabs defaultValue="vi">
            <TabsList>
              {LANGS.map((l) => (
                <TabsTrigger key={l.value} value={l.value}>
                  {l.label}
                </TabsTrigger>
              ))}
            </TabsList>
            {LANGS.map((lang) => {
              const tpl = buildExtensionTemplate(task, days, lang.value);
              return (
                <TabsContent key={lang.value} value={lang.value} className="mt-3 space-y-2">
                  <div className="space-y-1.5">
                    <Label>{t("extend.subject")}</Label>
                    <Input readOnly value={tpl.subject} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>{t("extend.body")}</Label>
                    <Textarea readOnly rows={8} value={tpl.body} />
                  </div>
                  <Button variant="outline" size="sm" onClick={() => copy(lang.value)}>
                    {copied ? <Check className="h-4 w-4" /> : null}
                    {copied ? t("common.copied") : t("extend.copyRecord")}
                  </Button>
                </TabsContent>
              );
            })}
          </Tabs>
        </CardContent>
      </Card>

      {/* Lịch sử */}
      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle className="text-base">{t("extend.history")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {extensionRequests.length === 0 && (
            <p className="text-sm text-muted-foreground">{t("extend.historyEmpty")}</p>
          )}
          {extensionRequests.map((r) => {
            const linked = visibleTasks.find((x) => x.id === r.taskId);
            return (
              <div
                key={r.id}
                className="rounded-lg border border-border px-3 py-2 text-sm"
              >
                <p className="font-medium text-foreground">
                  {linked?.title ?? r.taskId}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {t("extend.requested", {
                    days: r.requestedDays,
                    date: formatDate(r.newDeadline),
                  })}
                </p>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
