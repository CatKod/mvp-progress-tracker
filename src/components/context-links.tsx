"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CONTEXT_LINKS } from "@/lib/navigation";
import { useI18n } from "@/lib/i18n";

/**
 * "Xem thêm" theo ngữ cảnh — điểm vào tới các màn chuyên sâu mà không
 * phải đưa tất cả vào sidebar.
 *
 * Ví dụ: đang ở `/group` thì hiện link tới "Bảng khối lượng" và "Bình chọn lịch họp";
 * đang ở `/week` thì hiện "Ngân sách thời gian" và "Khung giờ im lặng".
 */
export function ContextLinks({ route }: { route: string }) {
  const { t } = useI18n();
  const links = CONTEXT_LINKS[route];
  if (!links || links.length === 0) return null;

  return (
    <div className="mt-8 border-t border-border pt-4">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {t("nav.related")}
      </p>
      <div className="flex flex-wrap gap-2">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-muted"
          >
            {t(l.labelKey)}
            <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
          </Link>
        ))}
      </div>
    </div>
  );
}
