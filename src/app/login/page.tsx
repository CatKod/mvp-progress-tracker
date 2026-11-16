"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn, Mail } from "lucide-react";
import { useTrackerApi } from "@/components/tracker-provider";
import { FlowGate } from "@/components/flow-gate";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";

type Mode = "login" | "register";

/**
 * Màn 3 — Đăng nhập / Đăng ký (mô phỏng, chỉ lưu trong localStorage).
 * Hỗ trợ 3 cách: Email, Google, MSSV.
 */
export default function LoginPage() {
  return (
    <FlowGate require="onboardingSeen">
      <LoginForm />
    </FlowGate>
  );
}

function LoginForm() {
  const router = useRouter();
  const { t } = useI18n();
  const { signIn, setProfile, hydrated } = useTrackerApi();

  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [studentId, setStudentId] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  if (!hydrated) return null;

  const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

  const submit = () => {
    const next: string[] = [];
    if (!validEmail(email)) next.push(t("login.errorEmail"));
    if (password.length < 6) next.push(t("login.errorPassword"));
    if (studentId.trim().length > 0 && studentId.trim().length < 6)
      next.push(t("login.errorStudentId"));
    setErrors(next);
    if (next.length > 0) return;

    signIn({ provider: "email", email: email.trim() });
    if (studentId.trim()) setProfile({ studentId: studentId.trim() });
    // Store ghi đồng bộ xuống localStorage ngay khi action chạy, nên màn kế
    // tiếp luôn đọc được session mới — không cần delay.
    router.push("/calendar");
  };

  const continueWithGoogle = () => {
    signIn({ provider: "google", email: "student@gmail.com" });
    router.push("/calendar");
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {t("screen.login.title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("screen.login.subtitle")}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {mode === "login" ? t("login.submit") : t("login.register")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">{t("login.email")}</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("login.emailPlaceholder")}
              autoComplete="email"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">{t("login.password")}</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t("login.passwordPlaceholder")}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="mssv">
              {t("login.studentId")} ({t("common.optional")})
            </Label>
            <Input
              id="mssv"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              inputMode="numeric"
            />
          </div>

          {errors.length > 0 && (
            <ul className="space-y-1 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          )}

          <Button className="w-full" onClick={submit}>
            <LogIn className="h-4 w-4" />
            {mode === "login" ? t("login.submit") : t("login.register")}
          </Button>

          <div className="relative py-1 text-center">
            <span className="relative z-10 bg-card px-2 text-xs text-muted-foreground">
              {t("login.orContinue")}
            </span>
            <span className="absolute inset-x-0 top-1/2 h-px bg-border" />
          </div>

          <Button variant="outline" className="w-full" onClick={continueWithGoogle}>
            <Mail className="h-4 w-4" />
            {t("login.google")}
          </Button>

          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setErrors([]);
            }}
            className="w-full text-center text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            {mode === "login" ? t("login.noAccount") : t("login.hasAccount")}
          </button>
        </CardContent>
      </Card>

      <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
        {t("login.mockNotice")}
      </p>
    </div>
  );
}
