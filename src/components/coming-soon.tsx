"use client";

import Link from "next/link";
import { Construction } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n";

export function ComingSoon({
  screenNo,
  title,
  description,
}: {
  screenNo: number;
  title: string;
  description?: string;
}) {
  const { t } = useI18n();

  return (
    <div className="mx-auto max-w-2xl py-12">
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Construction className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-primary">
              {t("common.screen", { no: screenNo })}
            </p>
            <h2 className="mt-1 text-xl font-semibold text-foreground">{title}</h2>
          </div>
          {description && (
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>
          )}
          <Link
            href="/"
            className="inline-flex h-7 items-center rounded-lg border border-border bg-background px-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            {t("detail.backHome")}
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
