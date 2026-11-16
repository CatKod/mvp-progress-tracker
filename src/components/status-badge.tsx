"use client";

import { Badge } from "@/components/ui/badge";
import { STATUS_BY_VALUE } from "@/lib/types";
import type { ProgressStatus } from "@/lib/types";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function StatusBadge({
  status,
  className,
}: {
  status: ProgressStatus;
  className?: string;
}) {
  const { t } = useI18n();
  const meta = STATUS_BY_VALUE[status];
  return (
    <Badge variant="outline" className={cn("font-normal", meta.badgeClass, className)}>
      {t(meta.labelKey)}
    </Badge>
  );
}
