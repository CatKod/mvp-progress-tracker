"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTrackerApi } from "@/components/tracker-provider";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Chặn truy cập màn hình theo luồng nghiệp vụ (sơ đồ chuyển màn).
 *
 *   Màn 2  Onboarding  ← yêu cầu chưa xem onboarding
 *   Màn 3  Đăng nhập   ← yêu cầu đã xem onboarding
 *   Màn 4  Calendar    ← yêu cầu đã đăng nhập
 *   Màn 5  Hồ sơ       ← yêu cầu đã kết nối lịch
 *   Màn 0  Bắt đầu    ← yêu cầu đã hoàn tất hồ sơ (dẫn dắt lần đầu)
 *   Màn 6+ App         ← yêu cầu đã xem màn "Bắt đầu"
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

  // Đọc state ĐỒNG BỘ từ store: sau khi gọi action (đăng nhập, kết nối lịch,
  // lưu hồ sơ) màn kế tiếp có thể mount ngay, lúc này React state chưa kịp
  // render lại. getState() luôn trả về bản mới nhất đã ghi xuống localStorage.
  const snapshot = getState();
  const { onboardingSeen, session, calendarConnection, profile, startCompleted } = snapshot;

  const allowed =
    require === "onboardingSeen"
      ? onboardingSeen
      : require === "session"
        ? onboardingSeen && !!session
        : require === "calendarConnected"
          ? onboardingSeen && !!session && calendarConnection.connected
          : require === "profileCompleted"
            ? onboardingSeen &&
              !!session &&
              calendarConnection.connected &&
              profile.profileCompleted
            : onboardingSeen &&
              !!session &&
              calendarConnection.connected &&
              profile.profileCompleted &&
              startCompleted;

  useEffect(() => {
    if (!hydrated || allowed) return;
    // Đưa người dùng về đúng bước trước đó trong luồng.
    const target = !onboardingSeen
      ? "/onboarding"
      : !session
        ? "/login"
        : !calendarConnection.connected
          ? "/calendar"
          : !profile.profileCompleted
            ? "/profile"
            : "/start";
    router.replace(target);
  }, [
    hydrated,
    allowed,
    onboardingSeen,
    session,
    calendarConnection.connected,
    profile.profileCompleted,
    startCompleted,
    router,
  ]);

  if (!hydrated || !allowed) return <Skeleton className="h-96 w-full" />;

  return <>{children}</>;
}
