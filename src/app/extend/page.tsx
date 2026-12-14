"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Đã gỡ bỏ mẫu email xin gia hạn ở MVP Phase 2 → điều hướng về Cảnh báo deadline. */
export default function ExtendRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/alerts");
  }, [router]);
  return null;
}
