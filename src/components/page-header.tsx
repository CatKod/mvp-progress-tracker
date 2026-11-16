"use client";

import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";

/** Header dùng chung cho mọi màn hình. */
export function PageHeader({
  screenNo,
  title,
  description,
  actions,
}: {
  screenNo: number;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  const { t } = useI18n();

  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-primary">
          {t("common.screen", { no: screenNo })}
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
        {description && (
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
