"use client";

import { Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { StepHeader } from "@/components/flow";
import { PayInput, PhotoPicker, ShiftPicker, StartPicker, VideoPicker } from "@/components/pickers";
import { FlowLayout, useRequireSession } from "@/components/shell";
import { WorkerTile } from "@/components/tiles";
import { Button, Chip, Field, TextArea } from "@/components/ui";
import { Portrait } from "@/components/visuals";
import { SPOKEN_LANGUAGES, type PayUnit, type Shift, type SpokenLanguage } from "@/lib/catalog";
import { actions } from "@/lib/store";
import type { EmployeeProfile, StartWhen } from "@/lib/types";
import { uiActions } from "@/lib/ui";
import { accountToWorker, useT } from "@/lib/world";

const STEPS = ["photo", "skills", "video", "hours", "pay", "availability", "review"] as const;
type Step = (typeof STEPS)[number];
const YEARS = [0, 2, 4, 7, 12];

export default function ProfileSetupPage() {
  const account = useRequireSession();
  const t = useT();
  const router = useRouter();
  const p = account?.profile;
  const [step, setStep] = useState<Step>("photo");
  const [photo, setPhoto] = useState<string | undefined>(p?.photo);
  const [avatarSeed, setAvatarSeed] = useState<string | undefined>(p && !p.photo ? p.avatarSeed : undefined);
  const [about, setAbout] = useState(p?.about ?? "");
  const [years, setYears] = useState(p?.years ?? 2);
  const [videoName, setVideoName] = useState<string | undefined>(p?.videoName);
  const [shifts, setShifts] = useState<Shift[]>(p?.shifts ?? ["morning", "afternoon"]);
  const [startTime, setStartTime] = useState(p?.startTime ?? "09:00");
  const [endTime, setEndTime] = useState(p?.endTime ?? "18:00");
  const [amount, setAmount] = useState<number | "">(p?.pay.amount ?? "");
  const [unit, setUnit] = useState<PayUnit>(p?.pay.unit ?? "day");
  const [negotiable, setNegotiable] = useState(p?.negotiable ?? true);
  const [startWhen, setStartWhen] = useState<StartWhen>(p?.startWhen ?? "today");
  const [languages, setLanguages] = useState<SpokenLanguage[]>(p?.languages ?? ["telugu"]);

  useEffect(() => {
    if (account && account.role !== "employee") router.replace("/home");
  }, [account, router]);

  if (!account || account.role !== "employee") return null;

  const index = STEPS.indexOf(step);
  const next = () => setStep(STEPS[index + 1]);
  const back = () => (index > 0 ? setStep(STEPS[index - 1]) : router.back());

  const profile: EmployeeProfile = {
    photo,
    avatarSeed: avatarSeed ?? `${account.id}-f`,
    about: about.trim(),
    years,
    hasVideo: !!videoName,
    videoName,
    shifts,
    startTime,
    endTime,
    pay: { amount: amount || 0, unit },
    negotiable,
    startWhen,
    languages,
  };
  const preview = accountToWorker({ ...account, profile });

  const header = (title: string, subtitle?: string) => (
    <StepHeader step={index + 1} total={STEPS.length} onBack={back} title={title} subtitle={subtitle} />
  );

  let body: React.ReactNode;
  if (step === "photo") {
    const hasPhoto = !!photo || !!avatarSeed;
    body = (
      <div className="space-y-6">
        {header(t("profile.photoTitle"), t("profile.photoHint"))}
        {hasPhoto && preview && <Portrait worker={preview} className="mx-auto size-48" rounded="rounded-3xl" />}
        <div className="grid gap-2">
          <PhotoPicker
            label={t("profile.takePhoto")}
            capture="user"
            onPicked={(d) => {
              setPhoto(d);
              setAvatarSeed(undefined);
            }}
          />
          <div className="grid grid-cols-2 gap-2">
            {(["f", "m"] as const).map((g) => (
              <Button
                key={g}
                variant="ghost"
                onClick={() => {
                  setPhoto(undefined);
                  setAvatarSeed(`${account.id}-${Math.random().toString(36).slice(2, 6)}-${g}`);
                }}
              >
                <Sparkles className="size-4 text-accent-strong" />
                {t("profile.useAvatar")} {g === "f" ? "♀" : "♂"}
              </Button>
            ))}
          </div>
        </div>
        {!hasPhoto && <p className="text-sm text-muted">{t("profile.photoRequired")}</p>}
        <Button size="lg" className="w-full" disabled={!hasPhoto} onClick={next}>
          {t("common.continue")}
        </Button>
      </div>
    );
  } else if (step === "skills") {
    body = (
      <div className="space-y-6">
        {header(t("profile.skillsTitle"))}
        <Field label={t("profile.aboutLabel")}>
          <TextArea value={about} onChange={(e) => setAbout(e.target.value)} placeholder={t("profile.aboutPlaceholder")} maxLength={400} />
        </Field>
        <Field label={t("profile.experience")}>
          <div className="flex flex-wrap gap-2">
            {YEARS.map((y, i) => (
              <Chip key={y} selected={years === y} onClick={() => setYears(y)}>
                {t(`exp.${["lt1", "1to3", "3to5", "5to10", "10plus"][i]}` as never)}
              </Chip>
            ))}
          </div>
        </Field>
        <Button size="lg" className="w-full" onClick={next}>
          {t("common.continue")}
        </Button>
      </div>
    );
  } else if (step === "video") {
    body = (
      <div className="space-y-6">
        {header(t("profile.videoTitle"), t("profile.videoHint"))}
        <VideoPicker label={t("profile.addVideo")} fileName={videoName} onPicked={setVideoName} onRemove={() => setVideoName(undefined)} />
        <div className="grid gap-2">
          <Button size="lg" onClick={next}>
            {t("common.continue")}
          </Button>
          {!videoName && (
            <Button variant="ghost" onClick={next}>
              {t("common.skip")}
            </Button>
          )}
        </div>
      </div>
    );
  } else if (step === "hours") {
    body = (
      <div className="space-y-6">
        {header(t("profile.hoursTitle"))}
        <ShiftPicker
          shifts={shifts}
          onShifts={setShifts}
          start={startTime}
          end={endTime}
          onTimes={(a, b) => {
            setStartTime(a);
            setEndTime(b);
          }}
        />
        <Button size="lg" className="w-full" disabled={!shifts.length} onClick={next}>
          {t("common.continue")}
        </Button>
      </div>
    );
  } else if (step === "pay") {
    body = (
      <div className="space-y-6">
        {header(t("profile.payTitle"))}
        <PayInput
          amount={amount}
          unit={unit}
          onChange={(a, u) => {
            setAmount(a);
            setUnit(u);
          }}
        />
        <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border bg-card p-4">
          <input type="checkbox" checked={negotiable} onChange={(e) => setNegotiable(e.target.checked)} className="size-5 accent-[var(--primary)]" />
          <span className="text-[15px]">{t("profile.negotiable")}</span>
        </label>
        <Button size="lg" className="w-full" disabled={!amount} onClick={next}>
          {t("common.continue")}
        </Button>
      </div>
    );
  } else if (step === "availability") {
    body = (
      <div className="space-y-6">
        {header(t("profile.availTitle"))}
        <StartPicker value={startWhen} onChange={setStartWhen} />
        <Field label={t("profile.languages")}>
          <div className="flex flex-wrap gap-2">
            {SPOKEN_LANGUAGES.map((l) => (
              <Chip
                key={l}
                selected={languages.includes(l)}
                onClick={() => setLanguages((ls) => (ls.includes(l) ? ls.filter((x) => x !== l) : [...ls, l]))}
              >
                {t(`lang.${l}`)}
              </Chip>
            ))}
          </div>
        </Field>
        <Button size="lg" className="w-full" disabled={!languages.length} onClick={next}>
          {t("common.continue")}
        </Button>
      </div>
    );
  } else {
    body = (
      <div className="space-y-6">
        {header(t("profile.reviewTitle"))}
        <div className="mx-auto w-48">{preview && <WorkerTile worker={preview} km={0.8} />}</div>
        <Button
          size="lg"
          className="w-full"
          onClick={() => {
            actions.updateAccount(account.id, { profile, available: true, searchingSince: account.profile ? account.searchingSince : Date.now() });
            uiActions.toast(t("profilePage.availableOn"));
            router.push("/home");
          }}
        >
          {t("profile.publish")}
        </Button>
      </div>
    );
  }

  return <FlowLayout onClose={() => router.push("/home")}>{body}</FlowLayout>;
}
