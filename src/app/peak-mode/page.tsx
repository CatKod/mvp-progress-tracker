"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Đã gỡ bỏ Chế độ Cao điểm ở MVP Phase 2 → điều hướng về Ma trận Eisenhower. */
export default function PeakModeRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/board");
  }, [router]);
  return null;
}
