"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserRound } from "lucide-react";
import { useTrackerApi } from "@/components/tracker-provider";
import { FlowGate } from "@/components/flow-gate";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

/**
 * Màn 5 — Hồ sơ sinh viên.
 * Ngành, năm học, giới tính, MSSV và khung giờ rản (工数上限).
 */
export default function ProfilePage() {
  return (
    <FlowGate require="calendarConnected">
      <ProfileForm />
    </FlowGate>
  );
}

function ProfileForm() {
  const router = useRouter();
  const { t } = useI18n();
  const { hydrated, profile, setProfile, completeProfile, members, upsertMember } =
    useTrackerApi();

  const [capacity, setCapacity] = useState("20");
  const [saved, setSaved] = useState(false);

  if (!hydrated) return null;

  const submit = () => {
    setProfile({
      fullName: profile.fullName.trim(),
      faculty: profile.faculty.trim(),
      year: profile.year,
      gender: profile.gender,
      studentId: profile.studentId.trim(),
      onboarded: true,
    });
    // Khung giờ rản của chính người dùng = thành viên đầu tiên trong nhóm.
    if (members.length > 0) {
      upsertMember({
        id: members[0].id,
        name: members[0].name,
        capacityHours: Number(capacity) || 0,
      });
    }
    completeProfile();
    setSaved(true);
    router.push("/start");
  };

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <UserRound className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
          {t("screen.profile.title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("screen.profile.subtitle")}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("profile.fullName")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="fullName">{t("profile.fullName")}</Label>
            <Input
              id="fullName"
              value={profile.fullName}
              onChange={(e) => setProfile({ fullName: e.target.value })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="faculty">{t("profile.faculty")}</Label>
              <Input
                id="faculty"
                value={profile.faculty}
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
                onChange={(e) => setProfile({ year: Number(e.target.value) || 1 })}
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
                  <SelectValue />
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
                onChange={(e) => setProfile({ studentId: e.target.value })}
                inputMode="numeric"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="capacity">{t("profile.capacityHours")}</Label>
            <Input
              id="capacity"
              type="number"
              min={0}
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">{t("profile.freeSlotsHint")}</p>
          </div>

          <Button className="w-full" onClick={submit}>
            {saved ? t("profile.saved") : t("profile.save")}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
