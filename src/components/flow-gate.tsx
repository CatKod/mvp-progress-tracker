"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTrackerApi } from "@/components/tracker-provider";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Bảo vệ truy cập theo luồng Phase 2 tinh gọn:
 *   - `/login`   ← vào trực tiếp hoặc sau onboarding
 *   - `/profile` ← yêu cầu đã đăng nhập (`session`)
 *   - App chính  ← yêu cầu đã đăng nhập & hoàn tất hồ sơ (`profileCompleted`)
 *   (Tài khoản Test tự động thỏa toàn bộ điều kiện → vào thẳng Dashboard.)
 */
export function FlowGate({
  require,
  children,
}: {
  require:
    | "onboardingSeen"
    | "session"
    | "calendarConnected"
    | "profileCompleted"
    | "startCompleted";
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { hydrated, getState } = useTrackerApi();

  const snapshot = getState();
  const { session, profile } = snapshot;

  const allowed =
    require === "onboardingSeen"
      ? true
      : require === "session" || require === "calendarConnected"
        ? !!session
        : !!session && profile.profileCompleted;

  useEffect(() => {
    if (!hydrated || allowed) return;
    const target = !session ? "/login" : "/profile";
    router.replace(target);
  }, [hydrated, allowed, session, profile.profileCompleted, router]);

  if (!hydrated || !allowed) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 p-6">
        <Skeleton className="h-10 w-56 rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  return <>{children}</>;
}
