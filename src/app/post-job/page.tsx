"use client";

import clsx from "clsx";
import { Info, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { StepHeader } from "@/components/flow";
import { Counter, PayInput, PhotoPicker, ShiftPicker, StartPicker, VideoPicker } from "@/components/pickers";
import { FlowLayout, useRequireSession } from "@/components/shell";
import { JobTile } from "@/components/tiles";
import { Button, Chip, Field, TextArea } from "@/components/ui";
import { CategoryIcon, JobImage } from "@/components/visuals";
import {
  BUSINESS_DEFAULT_ROLES,
  CATEGORY_IDS,
  JOB_TYPES,
  toPerDay,
  type CategoryId,
  type JobType,
  type PayUnit,
  type Shift,
} from "@/lib/catalog";
import { actions, newId } from "@/lib/store";
import type { Job, StartWhen } from "@/lib/types";
import { uiActions } from "@/lib/ui";
import { areaName, areaWithCity, catName, distanceKm, formatMoney, timeLabel, useT, useWorld } from "@/lib/world";
import { useStore } from "@/lib/store";

const STEPS = ["role", "about", "type", "pay", "photo", "review"] as const;
type Step = (typeof STEPS)[number];

export default function PostJobPage() {
  const account = useRequireSession();
  const t = useT();
  const { lang } = useStore();
  const router = useRouter();
  const world = useWorld();
  const [step, setStep] = useState<Step>("role");
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [openings, setOpenings] = useState(1);
  const [description, setDescription] = useState("");
  const [videoName, setVideoName] = useState<string | undefined>();
  const [jobType, setJobType] = useState<JobType>("full");
  const [shifts, setShifts] = useState<Shift[]>(["morning", "afternoon"]);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("18:00");
  const [amount, setAmount] = useState<number | "">("");
  const [unit, setUnit] = useState<PayUnit>("month");
  const [startWhen, setStartWhen] = useState<StartWhen>("week");
  const [photo, setPhoto] = useState<string | undefined>();
  const [usingSample, setUsingSample] = useState(false);

  const suggestedRoles = useMemo(() => {
    if (!account) return [];
    const type = account.employerType === "household" ? "household" : account.businessType ?? "retail_shop";
    return BUSINESS_DEFAULT_ROLES[type];
  }, [account]);

  // Typical pay nearby, from workers within 15 km doing this job (#11 in the requirements).
  const typical = useMemo(() => {
    if (!account || !category) return null;
    const perDay = world.workers
      .filter((w) => w.categories.includes(category) && distanceKm(account.lat, account.lng, w.lat, w.lng) < 15)
      .map((w) => toPerDay(w.pay.amount, w.pay.unit))
      .sort((a, b) => a - b);
    if (perDay.length < 4) return null;
    const lo = perDay[Math.floor(perDay.length * 0.25)];
    const hi = perDay[Math.floor(perDay.length * 0.75)];
    const conv = (d: number) => (unit === "hour" ? Math.round(d / 8 / 10) * 10 : unit === "month" ? Math.round((d * 26) / 500) * 500 : Math.round(d / 50) * 50);
    return `${formatMoney(conv(lo))}–${formatMoney(conv(hi))}${t(`unitShort.${unit}`)}`;
  }, [account, category, world, unit, t]);

  if (!account) return null;
  if (account.role !== "employer") return <RoleRedirect />;

  const index = STEPS.indexOf(step);
  const next = () => setStep(STEPS[index + 1]);
  const back = () => (index > 0 ? setStep(STEPS[index - 1]) : router.back());

  const draft: Job = {
    kind: "job",
    id: "draft",
    employerId: account.id,
    accountId: account.id,
    employerName: account.name,
    businessName: account.businessName ?? "",
    businessType: account.businessType ?? "household",
    employerVerified: account.idVerified,
    employerRating: 0,
    employerReviews: 0,
    category: category ?? "salesperson",
    openings,
    filled: 0,
    description: description.trim() || undefined,
    descKey: description.trim() ? undefined : 0,
    hasVideo: !!videoName,
    jobType,
    shifts,
    startTime,
    endTime,
    pay: { amount: amount || 0, unit },
    startWhen,
    regionId: account.regionId,
    lat: account.lat,
    lng: account.lng,
    status: "online",
    createdAt: 0,
    photo,
    state: "active",
  };

  const publish = () => {
    const job: Job = { ...draft, id: newId("job"), createdAt: Date.now() };
    actions.addJob(job);
    uiActions.toast(t("job.posted"));
    router.push("/home");
  };

  const header = (title: string, subtitle?: string) => (
    <StepHeader step={index + 1} total={STEPS.length} onBack={back} title={title} subtitle={subtitle} />
  );

  let body: React.ReactNode;
  if (step === "role") {
    const ordered = [...suggestedRoles, ...CATEGORY_IDS.filter((c) => !suggestedRoles.includes(c))];
    body = (
      <div className="space-y-6">
        {header(t("job.roleTitle"))}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {ordered.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={clsx(
                "flex min-h-14 items-center gap-2 rounded-xl border-2 p-2.5 text-left text-sm font-semibold transition-colors",
                category === c ? "border-primary bg-primary-soft text-primary" : "border-border bg-card hover:border-primary/40",
              )}
            >
              <CategoryIcon id={c} className="size-5 shrink-0" />
              {catName(t, c)}
            </button>
          ))}
        </div>
        <Field label={t("job.openings")}>
          <Counter value={openings} onChange={setOpenings} label={t("job.openings")} />
        </Field>
        <Button size="lg" className="w-full" disabled={!category} onClick={next}>
          {t("common.continue")}
        </Button>
      </div>
    );
  } else if (step === "about") {
    const suggestions = [t("job.sugg1"), t("job.sugg2"), t("job.sugg3"), t("job.sugg4")];
    body = (
      <div className="space-y-6">
        {header(t("job.aboutTitle"))}
        <Field label={t("job.descLabel")}>
          <TextArea value={description} onChange={(e) => setDescription(e.target.value)} placeholder={t("job.descPlaceholder")} maxLength={400} />
        </Field>
        <div>
          <div className="mb-2 text-sm text-muted">{t("job.tapToAdd")}</div>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <Chip key={s} selected={description.includes(s)} onClick={() => !description.includes(s) && setDescription((d) => (d.trim() ? `${d.trim()} ${s}.` : `${s}.`))}>
                {s}
              </Chip>
            ))}
          </div>
        </div>
        <Field label={`${t("job.videoLabel")} · ${t("common.optional")}`} hint={t("job.videoHint")}>
          <VideoPicker label={t("job.addVideo")} fileName={videoName} onPicked={setVideoName} onRemove={() => setVideoName(undefined)} />
        </Field>
        <Button size="lg" className="w-full" onClick={next}>
          {t("common.continue")}
        </Button>
      </div>
    );
  } else if (step === "type") {
    body = (
      <div className="space-y-6">
        {header(t("job.typeTitle"))}
        <div className="grid grid-cols-3 gap-2">
          {JOB_TYPES.map((jt) => (
            <Chip key={jt} selected={jobType === jt} className="justify-center" onClick={() => setJobType(jt)}>
              {t(`jobType.${jt}`)}
            </Chip>
          ))}
        </div>
        <Field label={t("job.timings")}>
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
        </Field>
        <Button size="lg" className="w-full" disabled={!shifts.length} onClick={next}>
          {t("common.continue")}
        </Button>
      </div>
    );
  } else if (step === "pay") {
    body = (
      <div className="space-y-6">
        {header(t("job.payTitle"))}
        <Field label={t("job.payLabel")}>
          <PayInput
            amount={amount}
            unit={unit}
            units={["hour", "day", "month"]}
            onChange={(a, u) => {
              setAmount(a);
              setUnit(u);
            }}
          />
        </Field>
        {typical && category && (
          <p className="flex gap-2 rounded-xl bg-primary-soft p-3 text-sm text-primary">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            {t("job.typicalPay", { role: catName(t, category), area: areaName(t, account.regionId), range: typical })}
          </p>
        )}
        <Field label={t("job.startDate")}>
          <StartPicker value={startWhen} onChange={setStartWhen} />
        </Field>
        <Button size="lg" className="w-full" disabled={!amount} onClick={next}>
          {t("common.continue")}
        </Button>
      </div>
    );
  } else if (step === "photo") {
    body = (
      <div className="space-y-6">
        {header(t("job.photoTitle"), t("job.photoHint"))}
        {(photo || usingSample) && <JobImage job={draft} className="aspect-video w-full" />}
        <div className="grid gap-2 sm:grid-cols-2">
          <PhotoPicker
            label={t("job.addPhoto")}
            capture="environment"
            onPicked={(p) => {
              setPhoto(p);
              setUsingSample(false);
            }}
          />
          <Button
            variant="ghost"
            size="lg"
            onClick={() => {
              setPhoto(undefined);
              setUsingSample(true);
            }}
          >
            {t("job.useSample")}
          </Button>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 font-semibold">
            <MapPin className="size-4 text-primary" aria-hidden />
            {t("job.workArea")}: {areaWithCity(t, account.regionId)}
          </div>
          <p className="mt-1 text-sm text-muted">{t("job.workAreaHint")}</p>
        </div>
        <Button size="lg" className="w-full" disabled={!photo && !usingSample} onClick={next}>
          {t("common.continue")}
        </Button>
      </div>
    );
  } else {
    body = (
      <div className="space-y-6">
        {header(t("job.reviewTitle"))}
        <div className="grid grid-cols-[140px_1fr] gap-4">
          <JobTile job={draft} />
          <dl className="space-y-2 text-sm">
            <Row label={t("detail.openings")} value={String(openings)} />
            <Row label={t("detail.jobType")} value={t(`jobType.${jobType}`)} />
            <Row label={t("detail.timings")} value={`${timeLabel(lang, startTime)} – ${timeLabel(lang, endTime)}`} />
            <Row label={t("detail.start")} value={startWhen === "today" ? t("common.today") : startWhen === "week" ? t("common.thisWeek") : t("common.later")} />
            <Row label={t("detail.area")} value={areaName(t, account.regionId)} />
          </dl>
        </div>
        {description.trim() && <p className="rounded-xl bg-bg p-3 text-[15px]">{description}</p>}
        <Button size="lg" className="w-full" onClick={publish}>
          {t("job.publish")}
        </Button>
      </div>
    );
  }

  return <FlowLayout onClose={() => router.push("/home")}>{body}</FlowLayout>;
}

function RoleRedirect() {
  const router = useRouter();
  useEffect(() => router.replace("/home"), [router]);
  return null;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}
