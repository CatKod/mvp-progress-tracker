"use client";

import Link from "next/link";
import {
  Bell,
  BellOff,
  CheckCheck,
  Mail,
  MessageCircle,
  Send,
  Smartphone,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTrackerApi } from "@/components/tracker-provider";
import { useToast } from "@/components/toast-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/lib/i18n";
import { useDomainMessages } from "@/lib/i18n/messages";
import type { ReminderChannel } from "@/lib/types";
import { cn } from "@/lib/utils";

const CHANNELS: {
  id: ReminderChannel;
  icon: typeof Mail;
  labelKey: "p2.channelEmail" | "p2.channelBot" | "p2.channelPwa";
  descKey: "p2.channelEmailDesc" | "p2.channelBotDesc" | "p2.channelPwaDesc";
}[] = [
  { id: "email", icon: Mail, labelKey: "p2.channelEmail", descKey: "p2.channelEmailDesc" },
  { id: "telegram_bot", icon: MessageCircle, labelKey: "p2.channelBot", descKey: "p2.channelBotDesc" },
  { id: "pwa_in_app", icon: Smartphone, labelKey: "p2.channelPwa", descKey: "p2.channelPwaDesc" },
];

/**
 * Chức năng 4 (Task 8): Thông báo nhắc việc tự động theo Personal Deadline
 * qua Email / Bot / PWA (tránh giới hạn Web Push Notification trên trình duyệt iOS).
 */
export default function NotificationsPage() {
  const { t, formatDateTime } = useI18n();
  const { reminderTitle, reminderBody } = useDomainMessages();
  const { toast } = useToast();
  const {
    hydrated,
    notifications,
    reminderSettings,
    setReminderSettings,
    sendTestReminder,
    markNotificationRead,
    markAllNotificationsRead,
  } = useTrackerApi();

  if (!hydrated) return <Skeleton className="h-96 w-full rounded-2xl" />;

  const handleSendTest = () => {
    const entry = sendTestReminder();
    toast({
      title: t("p2.testSentToast"),
      description: `${entry.recipient} · ${entry.subject}`,
      tone: "success",
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Email · Bot · PWA (iOS Safe)"
        title={t("nav.notifications")}
        description={t("p2.notificationsSubtitle")}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
              <CheckCheck className="h-4 w-4" />
              {t("notifications.markAll")}
            </Button>
            <Button size="sm" onClick={handleSendTest}>
              <Send className="h-3.5 w-3.5" />
              {t("p2.sendTestBtn")}
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Reminder Channel Config (Task 8) */}
        <div className="space-y-4 lg:col-span-5">
          <div className="bento-card space-y-4 p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-foreground">{t("p2.reminderConfigTitle")}</h2>
                <p className="text-xs text-muted-foreground">{t("p2.iosNote")}</p>
              </div>
              <Switch
                checked={reminderSettings.enabled}
                onCheckedChange={(v) => setReminderSettings({ enabled: v })}
                aria-label={t("p2.reminderConfigTitle")}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                {t("p2.channelLabel")}
              </Label>
              <div className="space-y-2">
                {CHANNELS.map((ch) => {
                  const Icon = ch.icon;
                  const active = reminderSettings.channel === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setReminderSettings({ channel: ch.id })}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors",
                        active
                          ? "border-primary bg-primary/8"
                          : "border-border bg-background/60 hover:bg-muted/50",
                      )}
                    >
                      <div
                        className={cn(
                          "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                          active
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-foreground">{t(ch.labelKey)}</p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                          {t(ch.descKey)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {reminderSettings.channel === "email" && (
              <div className="space-y-1.5">
                <Label htmlFor="rem-email">{t("login.email")}</Label>
                <Input
                  id="rem-email"
                  type="email"
                  value={reminderSettings.emailAddress}
                  onChange={(e) => setReminderSettings({ emailAddress: e.target.value })}
                  placeholder="test@hust.edu.vn"
                />
              </div>
            )}

            {reminderSettings.channel === "telegram_bot" && (
              <div className="space-y-1.5">
                <Label htmlFor="rem-bot">Telegram / Zalo Handle</Label>
                <Input
                  id="rem-bot"
                  value={reminderSettings.telegramHandle}
                  onChange={(e) => setReminderSettings({ telegramHandle: e.target.value })}
                  placeholder="@student_k68"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>{t("p2.remindBeforeLabel")}</Label>
                <div className="grid grid-cols-2 gap-1.5">
                  {([1, 2] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setReminderSettings({ remindDaysBefore: d })}
                      className={cn(
                        "rounded-lg border py-1.5 text-xs font-semibold",
                        reminderSettings.remindDaysBefore === d
                          ? "border-primary bg-primary/12 text-primary"
                          : "border-border bg-card text-muted-foreground",
                      )}
                    >
                      -{d} {t("common.days")}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rem-hour">{t("p2.dailyRemindHour")}</Label>
                <Input
                  id="rem-hour"
                  type="number"
                  min={6}
                  max={23}
                  value={reminderSettings.dailyReminderHour}
                  onChange={(e) =>
                    setReminderSettings({
                      dailyReminderHour: Math.max(6, Math.min(23, Number(e.target.value) || 21)),
                    })
                  }
                />
              </div>
            </div>

            <Button className="w-full gap-2 rounded-xl" onClick={handleSendTest}>
              <Send className="h-4 w-4" />
              {t("p2.sendTestBtn")}
            </Button>
          </div>

          {/* Delivery Log */}
          <div className="bento-card p-5">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {t("p2.deliveryLogTitle")} ({reminderSettings.deliveryLog.length})
            </h3>
            {reminderSettings.deliveryLog.length === 0 ? (
              <p className="text-xs text-muted-foreground">{t("p2.deliveryLogEmpty")}</p>
            ) : (
              <div className="space-y-2.5">
                {reminderSettings.deliveryLog.slice(0, 6).map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl border border-border/80 bg-background/60 p-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <Badge variant="secondary" className="text-[10px] uppercase">
                        {log.channel.replace("_", " ")}
                      </Badge>
                      <span className="text-[10px] tabular-nums text-muted-foreground">
                        {formatDateTime(log.sentAt)}
                      </span>
                    </div>
                    <p className="mt-1.5 font-semibold text-foreground">{log.subject}</p>
                    <p className="mt-0.5 text-muted-foreground">{log.preview}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Active Notifications Inbox */}
        <div className="space-y-3 lg:col-span-7">
          {notifications.length === 0 ? (
            <div className="bento-card py-14 text-center text-sm text-muted-foreground">
              {t("notifications.empty")}
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={cn(
                  "bento-card flex items-start gap-3 p-4 transition-opacity",
                  n.read && "opacity-65",
                )}
              >
                <div
                  className={cn(
                    "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                    n.read ? "bg-muted text-muted-foreground" : "bg-primary/12 text-primary",
                  )}
                >
                  {n.read ? <BellOff className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-foreground">
                      {reminderTitle(n.title)}
                    </p>
                    {!n.read && (
                      <Badge variant="destructive" className="text-[10px]">
                        {t("notifications.new")}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {reminderBody(n.body)}
                  </p>
                  <p className="mt-1 text-[11px] tabular-nums text-muted-foreground">
                    {formatDateTime(n.at)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1 sm:flex-row">
                  {!n.read && (
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => markNotificationRead(n.id)}
                    >
                      {t("notifications.read")}
                    </Button>
                  )}
                  {n.taskId && (
                    <Link
                      href={`/tasks/detail?id=${n.taskId}`}
                      className="inline-flex h-7 items-center rounded-lg px-2 text-xs font-medium text-primary hover:bg-primary/10"
                    >
                      {t("notifications.viewTask")}
                    </Link>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
