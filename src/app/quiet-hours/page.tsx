"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Đã gỡ bỏ Khung giờ im lặng ở MVP Phase 2 → điều hướng về Trung tâm Thông báo. */
export default function QuietHoursRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/notifications");
  }, [router]);
  return null;
}
