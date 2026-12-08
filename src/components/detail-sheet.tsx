"use client";

import clsx from "clsx";
import {
  BadgeCheck,
  Bookmark,
  BookmarkCheck,
  BriefcaseBusiness,
  CalendarDays,
  CirclePlay,
  Clock,
  IndianRupee,
  Languages,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  PhoneIncoming,
  ShieldCheck,
  ThumbsUp,
  Users,
  Video,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { jobExtras, workerExtras } from "@/lib/mock";
import { actions, useAccountData, useSession, useStore } from "@/lib/store";
import type { Account, CandidateStatus, Job, Profile, Worker } from "@/lib/types";
import { uiActions, useUI } from "@/lib/ui";
import {
  areaWithCity,
  catName,
  daysSince,
  isNewToday,
  jobDescription,
  jobOwnerLabel,
  kmLabel,
  distanceKm,
  payLabel,
  timeLabel,
  useT,
  useWorld,
  workerAbout,
  yearsLabel,
} from "@/lib/world";
import { Button, Chip, Modal, Sheet, Stars, StatusPill, STATUS_RING } from "./ui";
import { CategoryIcon, JobImage, Portrait } from "./visuals";

function Fact({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-2.5 rounded-xl bg-bg p-3">
      <span className="mt-0.5 text-muted">{icon}</span>
      <div className="min-w-0">
        <div className="text-xs font-medium text-muted">{label}</div>
        <div className="text-[15px] font-semibold">{children}</div>
      </div>
    </div>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="mb-2 text-base font-semibold">{children}</h3>;
}

function VideoPlaceholder({ label }: { label: string }) {
  const t = useT();
  return (
    <div className="flex aspect-video items-center justify-center rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 text-white">
      <div className="text-center">
        <CirclePlay className="mx-auto size-12 opacity-90" aria-hidden />
        <div className="mt-2 text-sm font-medium">{label}</div>
        <div className="text-xs opacity-70">{t("detail.videoMock")}</div>
      </div>
    </div>
  );
}

function startLabel(t: ReturnType<typeof useT>, s: Worker["startWhen"]) {
  return s === "today" ? t("common.today") : s === "week" ? t("common.thisWeek") : t("common.later");
}

export function DetailSheet() {
  const { detailId } = useUI();
  const world = useWorld();
  const account = useSession();
  const t = useT();
  const item = detailId ? world.byId.get(detailId) ?? null : null;
  if (!item || !account) return null;
  return (
    <Sheet
      open
      onClose={uiActions.closeDetail}
      title={item.kind === "worker" ? item.name : catName(t, item.category)}
      footer={<ContactBar item={item} account={account} />}
    >
      {item.kind === "worker" ? <WorkerDetail worker={item} account={account} /> : <JobDetail job={item} account={account} />}
    </Sheet>
  );
}

/** Contact rule: online → call or video call; away/offline → message or ask for a call back. */
function ContactBar({ item, account }: { item: Profile; account: Account }) {
  const t = useT();
  const data = useAccountData();
  const saved = data.saved.includes(item.id);
  const callbackDone = data.callbacks.includes(item.id);
  const canCall = item.status === "online";
  const isOwn = item.kind === "job" ? item.accountId === account.id : item.accountId === account.id;
  if (isOwn) return null;
  return (
    <div className="space-y-2">
      {!canCall && <p className="px-1 text-xs text-muted">{t("detail.callsWhenOnline")}</p>}
      <div className="flex gap-2">
        <button
          onClick={() => actions.toggleSave(item.id)}
          aria-pressed={saved}
          aria-label={saved ? t("detail.saved") : t("detail.save")}
          className={clsx(
            "flex size-11 shrink-0 items-center justify-center rounded-xl border",
            saved ? "border-primary bg-primary-soft text-primary" : "border-border hover:bg-bg",
          )}
        >
          {saved ? <BookmarkCheck className="size-5" /> : <Bookmark className="size-5" />}
        </button>
        {canCall ? (
          <>
            <Button variant="success" className="flex-1" onClick={() => uiActions.startCall(item.id, false)}>
              <Phone className="size-4" />
              {t("detail.audioCall")}
            </Button>
            <Button variant="success" className="flex-1" onClick={() => uiActions.startCall(item.id, true)}>
              <Video className="size-4" />
              <span className="truncate">{t("detail.videoCall")}</span>
            </Button>
            <Button variant="secondary" onClick={() => uiActions.openChat(item.id)} aria-label={t("detail.message")}>
              <MessageCircle className="size-4" />
            </Button>
          </>
        ) : (
          <>
            <Button className="flex-1" onClick={() => uiActions.openChat(item.id)}>
              <MessageCircle className="size-4" />
              {t("detail.message")}
            </Button>
            <Button
              variant="secondary"
              className="flex-1"
              disabled={callbackDone}
              onClick={() => {
                actions.requestCallback(item.id);
                uiActions.toast(t("detail.callbackSent"));
              }}
            >
              <PhoneIncoming className="size-4" />
              <span className="truncate">{callbackDone ? t("detail.callbackDone") : t("detail.requestCall")}</span>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

function WorkerDetail({ worker, account }: { worker: Worker; account: Account }) {
  const t = useT();
  const { lang, jobs } = useStore();
  const data = useAccountData();
  const extras = workerExtras(worker);
  const km = distanceKm(account.lat, account.lng, worker.lat, worker.lng);
  const activeJob = account.role === "employer" ? jobs.find((j) => j.id === account.activeJobId && j.state !== "closed") ?? null : null;
  return (
    <div className="space-y-5 p-4">
      <div className={clsx("relative mx-auto aspect-square w-full max-w-72 rounded-3xl ring-4", STATUS_RING[worker.status])}>
        <Portrait worker={worker} className="size-full" rounded="rounded-3xl" />
        <StatusPill status={worker.status} className="absolute top-3 left-3" />
        {isNewToday(worker.createdAt) && (
          <span className="absolute top-3 right-3 rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-on-accent uppercase">{t("common.new")}</span>
        )}
      </div>
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-bold">{worker.name}</h2>
          {worker.verified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">
              <BadgeCheck className="size-3.5" aria-hidden />
              {t("common.verified")}
            </span>
          ) : (
            <span className="rounded-full bg-bg px-2 py-0.5 text-xs font-medium text-muted">{t("common.notVerified")}</span>
          )}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          {worker.reviews > 0 ? (
            <span className="flex items-center gap-1">
              <Stars value={worker.rating} size={14} />
              <span className="font-semibold text-text">{worker.rating.toFixed(1)}</span>
              <span>({t("common.reviews", { n: worker.reviews })})</span>
            </span>
          ) : (
            <span>{t("detail.noReviews")}</span>
          )}
          {worker.jobsDone > 0 && <span>{t("detail.jobsDone", { n: worker.jobsDone })}</span>}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {worker.categories.map((c) => (
            <span key={c} className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-sm font-medium text-primary">
              <CategoryIcon id={c} className="size-3.5" />
              {catName(t, c)}
            </span>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted">{t(`status.${worker.status}Hint` as never)}</p>
      </div>

      {account.role === "employer" && activeJob && worker.accountId !== account.id && (
        <CandidateControls worker={worker} job={activeJob} status={data.candidates[`${activeJob.id}:${worker.id}`]?.status} />
      )}

      <div className="grid grid-cols-2 gap-2">
        <Fact icon={<BriefcaseBusiness className="size-4" />} label={t("detail.experience")}>
          {yearsLabel(t, worker.years)}
        </Fact>
        <Fact icon={<IndianRupee className="size-4" />} label={t("detail.expectedPay")}>
          {payLabel(t, worker.pay)}
          {worker.negotiable && <span className="block text-xs font-medium text-muted">{t("detail.negotiable")}</span>}
        </Fact>
        <Fact icon={<CalendarDays className="size-4" />} label={t("detail.canStart")}>
          {startLabel(t, worker.startWhen)}
        </Fact>
        <Fact icon={<Clock className="size-4" />} label={t("detail.hours")}>
          {timeLabel(lang, worker.startTime)} – {timeLabel(lang, worker.endTime)}
          <span className="block text-xs font-medium text-muted">{worker.shifts.map((s) => t(`shift.${s}`)).join(", ")}</span>
        </Fact>
        <Fact icon={<MapPin className="size-4" />} label={t("detail.area")}>
          {areaWithCity(t, worker.regionId)}
          <span className="block text-xs font-medium text-muted">{kmLabel(t, km)}</span>
        </Fact>
        <Fact icon={<Languages className="size-4" />} label={t("detail.languages")}>
          {worker.languages.map((l) => t(`lang.${l}`)).join(", ")}
        </Fact>
      </div>

      <section>
        <SectionTitle>{t("detail.about")}</SectionTitle>
        <p className="text-[15px] leading-relaxed">{workerAbout(t, worker)}</p>
      </section>

      {worker.hasVideo && (
        <section>
          <SectionTitle>{t("detail.skillsVideo")}</SectionTitle>
          <VideoPlaceholder label={worker.name} />
        </section>
      )}

      {extras.history.length > 0 && (
        <section>
          <SectionTitle>{t("detail.history")}</SectionTitle>
          <ul className="space-y-2">
            {extras.history.map((h, i) => (
              <li key={i} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3 text-sm">
                <span className="font-medium">
                  {t("detail.historyItem", { role: catName(t, h.category), business: t(`biz.${h.businessType}` as never) })}
                </span>
                <span className="shrink-0 text-muted">{yearsLabel(t, h.years)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <SectionTitle>{t("detail.reviews")}</SectionTitle>
        {extras.reviews.length === 0 ? (
          <p className="text-sm text-muted">{t("detail.noReviews")}</p>
        ) : (
          <ul className="space-y-2">
            {extras.reviews.map((r, i) => (
              <li key={i} className="rounded-xl border border-border p-3">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-semibold">{r.by}</span>
                  <Stars value={r.stars} size={13} />
                </div>
                <p className="mt-1 text-sm">{t(`reviewW.${r.textKey}` as never)}</p>
                <p className="mt-1 text-xs text-muted">{t("detail.daysAgo", { n: r.daysAgo })}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {account.role === "employer" && <BackgroundCheck worker={worker} />}
    </div>
  );
}

function CandidateControls({ worker, job, status }: { worker: Worker; job: Job; status?: CandidateStatus }) {
  const t = useT();
  const [confirm, setConfirm] = useState(false);
  const options: { id: CandidateStatus; label: string }[] = [
    { id: "pending", label: t("cand.keepPending") },
    { id: "hired", label: t("cand.hire") },
    { id: "rejected", label: t("cand.reject") },
  ];
  const set = (s: CandidateStatus) => {
    if (s === "hired" && status !== "hired") return setConfirm(true);
    actions.setCandidate(job.id, worker.id, s, { workerAccountId: worker.accountId });
    uiActions.toast(`${worker.name}: ${t(`cand.${s}`)}`);
  };
  return (
    <div className="rounded-2xl border border-border p-3">
      <div className="mb-2 flex items-center justify-between gap-2 text-sm">
        <span className="font-semibold">{t("detail.forJob", { role: catName(t, job.category) })}</span>
        <span className="flex items-center gap-1 text-muted">
          <Users className="size-3.5" aria-hidden />
          {t("myJobs.filledCount", { filled: job.filled, openings: job.openings })}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {options.map((o) => (
          <Chip
            key={o.id}
            selected={status === o.id}
            className={clsx("justify-center text-center", o.id === "hired" && status === "hired" && "!border-online !bg-online/10 !text-online")}
            onClick={() => set(o.id)}
            disabled={o.id === "hired" && status !== "hired" && job.filled >= job.openings}
          >
            {status === o.id ? t(`cand.${o.id}`) : o.label}
          </Chip>
        ))}
      </div>
      {job.state === "filled" && <p className="mt-2 text-xs text-muted">{t("detail.jobFilled")}</p>}
      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title={t("detail.hireTitle", { name: worker.name })}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirm(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="success"
              onClick={() => {
                actions.setCandidate(job.id, worker.id, "hired", { workerAccountId: worker.accountId });
                setConfirm(false);
                uiActions.toast(`${worker.name}: ${t("cand.hired")}`);
              }}
            >
              <ThumbsUp className="size-4" />
              {t("cand.hire")}
            </Button>
          </>
        }
      >
        <p className="text-[15px] text-muted">{t("detail.hireBody", { filled: job.filled + 1, openings: job.openings })}</p>
      </Modal>
    </div>
  );
}

function BackgroundCheck({ worker }: { worker: Worker }) {
  const t = useT();
  const data = useAccountData();
  const [open, setOpen] = useState(false);
  const requested = data.bgChecks.includes(worker.id);
  return (
    <>
      <Button variant="secondary" className="w-full" disabled={requested} onClick={() => setOpen(true)}>
        <ShieldCheck className="size-4 text-primary" />
        {requested ? t("detail.bgCheckRequested") : t("detail.bgCheck")}
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={t("detail.bgCheckTitle")}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              onClick={() => {
                actions.requestBgCheck(worker.id);
                setOpen(false);
                uiActions.toast(t("detail.bgCheckRequested"));
              }}
            >
              {t("detail.bgCheckSend")}
            </Button>
          </>
        }
      >
        <p className="text-[15px] text-muted">{t("detail.bgCheckBody", { name: worker.name })}</p>
      </Modal>
    </>
  );
}

function JobDetail({ job, account }: { job: Job; account: Account }) {
  const t = useT();
  const { lang } = useStore();
  const data = useAccountData();
  const extras = jobExtras(job);
  const km = distanceKm(account.lat, account.lng, job.lat, job.lng);
  const app = data.applications[job.id];
  const days = daysSince(job.createdAt);
  const isEmployee = account.role === "employee";
  return (
    <div className="space-y-5 p-4">
      <div className={clsx("relative rounded-3xl ring-4", STATUS_RING[job.status])}>
        <JobImage job={job} className="aspect-video w-full" rounded="rounded-3xl" />
        <StatusPill status={job.status} className="absolute top-3 left-3" />
      </div>
      {job.state !== "active" && (
        <div className="rounded-xl bg-danger/10 p-3 text-sm font-semibold text-danger">{t("detail.noLonger")}</div>
      )}
      <div>
        <div className="flex items-center gap-2 text-sm font-medium text-primary">
          <CategoryIcon id={job.category} className="size-4" />
          {catName(t, job.category)}
        </div>
        <h2 className="mt-1 text-xl font-bold">{jobOwnerLabel(t, job)}</h2>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          {job.employerVerified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">
              <BadgeCheck className="size-3.5" aria-hidden />
              {t("common.verified")}
            </span>
          )}
          {job.employerReviews > 0 && (
            <span className="flex items-center gap-1">
              <Stars value={job.employerRating} size={14} />
              <span className="font-semibold text-text">{job.employerRating.toFixed(1)}</span>
              <span>({t("common.reviews", { n: job.employerReviews })})</span>
            </span>
          )}
          <span>{days === 0 ? t("detail.postedToday") : t("detail.postedAgo", { n: days })}</span>
        </div>
        <div className="mt-3 text-2xl font-bold">{payLabel(t, job.pay)}</div>
        <p className="mt-1 text-sm text-muted">{t(`status.${job.status}Hint` as never)}</p>
      </div>

      {app && (
        <div className="rounded-xl bg-primary-soft px-3 py-2 text-sm font-semibold text-primary">{t(`appStatus.${app.status}`)}</div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <Fact icon={<BriefcaseBusiness className="size-4" />} label={t("detail.jobType")}>
          {t(`jobType.${job.jobType}`)}
        </Fact>
        <Fact icon={<Clock className="size-4" />} label={t("detail.timings")}>
          {timeLabel(lang, job.startTime)} – {timeLabel(lang, job.endTime)}
        </Fact>
        <Fact icon={<CalendarDays className="size-4" />} label={t("detail.start")}>
          {startLabel(t, job.startWhen)}
        </Fact>
        <Fact icon={<Users className="size-4" />} label={t("detail.openings")}>
          {t("detail.openingsLeft", { n: Math.max(0, job.openings - job.filled), total: job.openings })}
        </Fact>
        <div className="col-span-2">
          <Fact icon={<MapPin className="size-4" />} label={t("detail.area")}>
            {areaWithCity(t, job.regionId)} · {kmLabel(t, km)}
            <span className="mt-0.5 flex items-center gap-1 text-xs font-medium text-muted">
              <Lock className="size-3" aria-hidden />
              {t("detail.addressNote")}
            </span>
          </Fact>
        </div>
      </div>

      <section>
        <SectionTitle>{t("detail.about")}</SectionTitle>
        <p className="text-[15px] leading-relaxed">{jobDescription(t, job)}</p>
      </section>

      {job.hasVideo && (
        <section>
          <SectionTitle>{t("detail.hiringVideo")}</SectionTitle>
          <VideoPlaceholder label={jobOwnerLabel(t, job)} />
        </section>
      )}

      <section>
        <SectionTitle>{t("detail.reviews")}</SectionTitle>
        {extras.reviews.length === 0 ? (
          <p className="text-sm text-muted">{t("detail.noReviews")}</p>
        ) : (
          <ul className="space-y-2">
            {extras.reviews.map((r, i) => (
              <li key={i} className="rounded-xl border border-border p-3">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-semibold">{r.by}</span>
                  <Stars value={r.stars} size={13} />
                </div>
                <p className="mt-1 text-sm">{t(`reviewE.${r.textKey}` as never)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {isEmployee && job.state === "active" && job.accountId !== account.id && (
        <Button
          size="lg"
          variant="accent"
          className="w-full"
          disabled={!!app}
          onClick={() => {
            actions.setApplication(job, "interested");
            uiActions.toast(t("detail.interestedSent"));
          }}
        >
          <ThumbsUp className="size-5" />
          {app ? t("detail.interestedSent") : t("detail.interested")}
        </Button>
      )}
    </div>
  );
}

