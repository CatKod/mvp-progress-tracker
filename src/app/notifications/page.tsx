"use client";

import Link from "next/link";
import { Bell, BellOff, MoonStar } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTrackerApi } from "@/components/tracker-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/lib/i18n";
import { useDomainMessages } from "@/lib/i18n/messages";

export default function NotificationsPage() {
  const { t, formatDateTime } = useI18n();
  const { reminderTitle, reminderBody } = useDomainMessages();
  const {
    hydrated,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    refreshNotifications,
    inQuietHours,
  } = useTrackerApi();

  if (!hydrated) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="space-y-6">
      <PageHeader
        screenNo={20}
        title={t("nav.notifications")}
        description={t("notifications.subtitle")}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={refreshNotifications}>
              {t("notifications.refresh")}
            </Button>
            <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
              {t("notifications.markAll")}
            </Button>
          </>
        }
      />

      {inQuietHours && (
        <div className="flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-indigo-800">
          <MoonStar className="h-4 w-4" />
          {t("notifications.quietNotice")}
        </div>
      )}

      {notifications.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            {t("notifications.empty")}
          </CardContent>
        </Card>
      )}

      <div className="space-y-2">
        {notifications.map((n) => (
          <Card key={n.id} className={n.read ? "opacity-60" : ""}>
            <CardContent className="flex items-start gap-3 pt-4">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                {n.read ? <BellOff className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-foreground">{reminderTitle(n.title)}</p>
                  {!n.read && (
                    <Badge variant="destructive" className="font-normal">
                      {t("notifications.new")}
                    </Badge>
                  )}
                  {n.muted && (
                    <Badge variant="secondary" className="font-normal">
                      <MoonStar className="mr-1 h-3 w-3" />
                      {t("nav.quietHours")}
                    </Badge>
                  )}
                </div>
                <p className="mt-0.5 text-sm text-muted-foreground">{reminderBody(n.body)}</p>
                <p className="mt-1 text-xs text-muted-foreground">{formatDateTime(n.at)}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                {!n.read && (
                  <Button variant="ghost" size="xs" onClick={() => markNotificationRead(n.id)}>
                    {t("notifications.read")}
                  </Button>
                )}
                {n.taskId && (
                  <Link
                    href={`/tasks/detail?id=${n.taskId}`}
                    className="inline-flex h-6 items-center rounded-lg px-2 text-xs text-primary hover:bg-primary/10"
                  >
                    {t("notifications.viewTask")}
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
