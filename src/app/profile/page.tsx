"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserRound } from "lucide-react";
import { useTrackerApi } from "@/components/tracker-provider";
import { useToast } from "@/components/toast-provider";
import { FlowGate } from "@/components/flow-gate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useI18n } from "@/lib/i18n";
import type { DictionaryKey } from "@/lib/i18n/types";
import type { StudentProfile } from "@/lib/types";

const GENDERS: StudentProfile["gender"][] = ["male", "female", "other", "unspecified"];

export default function ProfilePage() {
  return (
    <FlowGate require="session">
      <ProfileForm />
    </FlowGate>
  );
}

function ProfileForm() {
  const router = useRouter();
  const { t } = useI18n();
  const { toast } = useToast();
  const { hydrated, profile, setProfile, completeProfile, timeBudget, setTimeBudget } =
    useTrackerApi();

  const [maxDay, setMaxDay] = useState(String(timeBudget.maxHoursPerDay || 6));
  const [maxWeek, setMaxWeek] = useState(String(timeBudget.maxHoursPerWeek || 30));

  if (!hydrated) return null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setProfile({
      fullName: profile.fullName.trim() || "Sinh viên K68",
      faculty: profile.faculty.trim() || "CNTT Việt-Nhật (IT-E6)",
      year: profile.year || 3,
      gender: profile.gender,
      studentId: profile.studentId.trim(),
      onboarded: true,
    });
    setTimeBudget({
      maxHoursPerDay: Math.max(1, Number(maxDay) || 6),
      maxHoursPerWeek: Math.max(1, Number(maxWeek) || 30),
    });
    completeProfile();
    toast({ title: t("profile.saved"), tone: "success" });
    router.push("/");
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-4 py-10 sm:px-6">
      <div className="mb-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
          <UserRound className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground">
          {t("screen.profile.title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("screen.profile.subtitle")}</p>
      </div>

      <form onSubmit={submit} className="bento-card space-y-4 p-6">
        <div className="space-y-1.5">
          <Label htmlFor="fullName">{t("profile.fullName")}</Label>
          <Input
            id="fullName"
            value={profile.fullName}
            placeholder="Nguyễn Văn A"
            onChange={(e) => setProfile({ fullName: e.target.value })}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="faculty">{t("profile.faculty")}</Label>
            <Input
              id="faculty"
              value={profile.faculty}
              placeholder="CNTT Việt-Nhật (IT-E6)"
              onChange={(e) => setProfile({ faculty: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="year">{t("profile.year")}</Label>
            <Input
              id="year"
              type="number"
              min={1}
              max={5}
              value={profile.year}
              onChange={(e) => setProfile({ year: Number(e.target.value) || 3 })}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="gender">{t("profile.gender")}</Label>
            <Select
              value={profile.gender}
              onValueChange={(v) =>
                setProfile({ gender: (v as StudentProfile["gender"]) ?? "unspecified" })
              }
            >
              <SelectTrigger id="gender" className="w-full">
                <SelectValue>
                  {t(`profile.gender.${profile.gender}` as DictionaryKey)}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {GENDERS.map((g) => (
                  <SelectItem key={g} value={g}>
                    {t(`profile.gender.${g}` as DictionaryKey)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="studentId">{t("profile.studentId")}</Label>
            <Input
              id="studentId"
              value={profile.studentId}
              placeholder="20235654"
              onChange={(e) => setProfile({ studentId: e.target.value })}
              inputMode="numeric"
            />
          </div>
        </div>

        <div className="grid gap-4 rounded-xl border border-border bg-muted/35 p-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="maxDay">{t("capacity.perDay")}</Label>
            <Input
              id="maxDay"
              type="number"
              min={1}
              max={16}
              value={maxDay}
              onChange={(e) => setMaxDay(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="maxWeek">{t("capacity.perWeek")}</Label>
            <Input
              id="maxWeek"
              type="number"
              min={1}
              max={80}
              value={maxWeek}
              onChange={(e) => setMaxWeek(e.target.value)}
            />
          </div>
        </div>

        <Button type="submit" className="w-full rounded-xl" size="lg">
          {t("profile.save")}
        </Button>
      </form>
    </div>
  );
}
