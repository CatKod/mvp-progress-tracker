"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Đã lược bỏ Bình chọn lịch họp (Thách thức ②) khỏi phạm vi MVP Phase 2. */
export default function MeetingVoteRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/group");
  }, [router]);
  return null;
}
