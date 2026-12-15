"use client";

import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  FlaskConical,
  LogIn,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useTrackerApi } from "@/components/tracker-provider";
import { useToast } from "@/components/toast-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";
import { isTestAccountEmail, TEST_ACCOUNT_CREDENTIALS } from "@/lib/test-account";

type Mode = "login" | "register";

/**
 * Màn Đăng nhập / Đăng ký (Phase 2):
 * - Hỗ trợ đăng nhập Tài khoản Test (`test@hust.edu.vn` / `123456`) bằng form hoặc 1-Click.
 * - Tài khoản mới hoàn toàn mặc định ẩn dữ liệu mẫu (không gian sạch theo SPEC Phase 2).
 */
export default function LoginPage() {
  const { t, locale, locales, labels, setLocale } = useI18n();
  const { toast } = useToast();
  const { signIn, signInTestAccount, setProfile, hydrated } = useTrackerApi();

  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [studentId, setStudentId] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  if (!hydrated) return null;

  const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

  const handleTestQuickLogin = () => {
    signInTestAccount(locale, false);
    toast({
      title: t("p2.testLoginSuccess"),
      description: `${TEST_ACCOUNT_CREDENTIALS.fullName} (${TEST_ACCOUNT_CREDENTIALS.email})`,
      tone: "success",
    });
    window.location.href = new URL("/", window.location.origin).toString();
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: string[] = [];
    if (!validEmail(email)) next.push(t("login.errorEmail"));
    if (password.length < 6) next.push(t("login.errorPassword"));
    if (studentId.trim().length > 0 && studentId.trim().length < 6) {
      next.push(t("login.errorStudentId"));
    }
    setErrors(next);
    if (next.length > 0) return;

    if (isTestAccountEmail(email)) {
      if (password !== TEST_ACCOUNT_CREDENTIALS.password) {
        setErrors([t("p2.testWrongPassword")]);
        return;
      }
      handleTestQuickLogin();
      return;
    }

    const res = signIn({ provider: "email", email: email.trim(), locale });
    if (studentId.trim()) setProfile({ studentId: studentId.trim() });

    if (res.existing) {
      window.location.href = new URL("/", window.location.origin).toString();
    } else {
      window.location.href = new URL("/profile", window.location.origin).toString();
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Top Language Bar */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <CalendarDays className="h-5 w-5" />
          </div>
          <span className="text-sm font-bold tracking-tight text-foreground">{t("app.name")}</span>
        </div>
        <div className="flex items-center gap-1 rounded-xl border border-border bg-card p-0.5">
          {locales.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLocale(l)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                l === locale
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {labels[l]}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Bento Layout */}
      <div className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Left: Test Account Spotlight Card */}
        <div className="space-y-4 lg:col-span-6">
          <Badge
            variant="outline"
            className="gap-1.5 border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
          >
            <Sparkles className="h-3.5 w-3.5" />
            MVP Phase 2 · IT-E6 K68
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {t("p2.loginHeroTitle")}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {t("p2.loginHeroSubtitle")}
          </p>

          {/* Test Account Card */}
          <div className="bento-card border-primary/35 bg-primary/[0.04] p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <FlaskConical className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-foreground">{t("p2.testAccountTitle")}</h2>
                  <p className="text-xs text-muted-foreground">{t("p2.testAccountSubtitle")}</p>
                </div>
              </div>
              <Badge variant="secondary" className="font-mono text-[11px]">
                READY
              </Badge>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-border/80 bg-card p-3 text-xs">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Email
                </p>
                <p className="mt-0.5 font-mono font-semibold text-foreground">
                  {TEST_ACCOUNT_CREDENTIALS.email}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("login.password")}
                </p>
                <p className="mt-0.5 font-mono font-semibold text-foreground">
                  {TEST_ACCOUNT_CREDENTIALS.password}
                </p>
              </div>
            </div>

            <ul className="mt-3 space-y-1.5 text-xs text-muted-foreground">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-primary" />
                {t("p2.testBullet1")}
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-primary" />
                {t("p2.testBullet2")}
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-primary" />
                {t("p2.testBullet3")}
              </li>
            </ul>

            <Button className="mt-4 w-full gap-2 rounded-xl" size="lg" onClick={handleTestQuickLogin}>
              <FlaskConical className="h-4 w-4" />
              {t("p2.testQuickLoginBtn")}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Right: Standard Login / Register Form */}
        <div className="lg:col-span-6">
          <div className="bento-card p-6 sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  {mode === "login" ? t("login.submit") : t("login.register")}
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">{t("p2.newAccountCleanHint")}</p>
              </div>
              <div
                role="radiogroup"
                className="grid shrink-0 grid-cols-2 rounded-lg border border-border bg-muted/60 p-0.5 text-xs"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={mode === "login"}
                  onClick={() => {
                    setMode("login");
                    setErrors([]);
                  }}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1 font-medium transition-colors ${
                    mode === "login" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground"
                  }`}
                >
                  {t("login.submit")}
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={mode === "register"}
                  onClick={() => {
                    setMode("register");
                    setErrors([]);
                  }}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1 font-medium transition-colors ${
                    mode === "register"
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground"
                  }`}
                >
                  {t("login.register")}
                </button>
              </div>
            </div>

            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">{t("login.email")}</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="test@hust.edu.vn"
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

              {mode === "register" && (
                <div className="space-y-1.5">
                  <Label htmlFor="mssv">
                    {t("login.studentId")} ({t("common.optional")})
                  </Label>
                  <Input
                    id="mssv"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="20235654"
                    inputMode="numeric"
                  />
                </div>
              )}

              {errors.length > 0 && (
                <ul
                  role="alert"
                  className="space-y-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
                >
                  {errors.map((err) => (
                    <li key={err}>{err}</li>
                  ))}
                </ul>
              )}

              <Button type="submit" variant="outline" className="w-full gap-2 rounded-xl" size="lg">
                <LogIn className="h-4 w-4" />
                {mode === "login" ? t("login.submit") : t("login.register")}
              </Button>
            </form>

            <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-[11px] leading-relaxed text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              {t("login.mockNotice")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
