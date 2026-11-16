"use client";

import { useMemo, useState } from "react";
import { Bookmark, BookmarkCheck, Wallet } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTrackerApi } from "@/components/tracker-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { filterOpportunities } from "@/lib/domain";
import type { OpportunityKindFilter } from "@/lib/domain";
import { useI18n } from "@/lib/i18n";
import type { DictionaryKey } from "@/lib/i18n/types";
import type { OpportunityKind } from "@/lib/types";

const KINDS: { value: OpportunityKindFilter; labelKey: DictionaryKey }[] = [
  { value: "all", labelKey: "opp.all" },
  { value: "scholarship", labelKey: "opp.scholarship" },
  { value: "subsidy", labelKey: "opp.subsidy" },
  { value: "parttime", labelKey: "opp.parttime" },
];

/** Màn 11 — Cơ hội & Hỗ trợ (học bổng, trợ cấp, việc làm thêm). */
export default function OpportunityPage() {
  const { t, formatDate } = useI18n();
  const { hydrated, opportunities, toggleOpportunitySaved } = useTrackerApi();
  const [kind, setKind] = useState<OpportunityKindFilter>("all");
  const [savedOnly, setSavedOnly] = useState(false);

  const list = useMemo(
    () => filterOpportunities(opportunities, kind, savedOnly),
    [opportunities, kind, savedOnly],
  );

  if (!hydrated) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="space-y-6">
      <PageHeader
        screenNo={11}
        title={t("nav.opportunity")}
        description={t("opp.subtitle")}
      />

      <div className="flex flex-wrap items-center gap-2">
        {KINDS.map((k) => (
          <Button
            key={k.value}
            size="sm"
            variant={kind === k.value ? "default" : "outline"}
            onClick={() => setKind(k.value)}
          >
            {t(k.labelKey)}
          </Button>
        ))}
        <Button
          size="sm"
          variant={savedOnly ? "default" : "outline"}
          onClick={() => setSavedOnly((v) => !v)}
        >
          {savedOnly ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
          {t("opp.savedOnly")}
        </Button>
      </div>

      {list.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            {t("opp.empty")}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((o) => (
          <Card key={o.id} className="flex flex-col">
            <CardContent className="flex flex-1 flex-col gap-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold leading-snug text-foreground">{o.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{o.organization}</p>
                </div>
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Wallet className="h-4 w-4" />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <Badge variant="secondary" className="font-normal">
                  {t(`opp.${o.kind}` as DictionaryKey)}
                </Badge>
                <Badge variant="outline" className="font-normal">
                  {o.amount}
                </Badge>
              </div>

              <p className="text-xs leading-relaxed text-muted-foreground">{o.description}</p>

              <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                <span className="text-xs text-muted-foreground">
                  {t("opp.deadline")}: {formatDate(o.deadline)}
                </span>
                <Button
                  size="xs"
                  variant={o.saved ? "default" : "outline"}
                  onClick={() => toggleOpportunitySaved(o.id)}
                >
                  {o.saved ? (
                    <>
                      <BookmarkCheck className="h-3.5 w-3.5" />
                      {t("opp.unsave")}
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-3.5 w-3.5" />
                      {t("opp.save")}
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
