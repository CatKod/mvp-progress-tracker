"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Chức năng 3 đã gộp vào Chức năng 1 (Ma trận Eisenhower + Sắp xếp nhanh) ở MVP Phase 2. */
export default function PriorityRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/board");
  }, [router]);
  return null;
}
