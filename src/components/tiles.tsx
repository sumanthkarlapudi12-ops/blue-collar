"use client";

import clsx from "clsx";
import { BadgeCheck } from "lucide-react";
import type { Job, Worker } from "@/lib/types";
import { catName, firstNameShort, isNewToday, kmLabel, payLabel, useT } from "@/lib/world";
import { StatusDot, STATUS_RING } from "./ui";
import { JobImage, Portrait } from "./visuals";

const OVERLAY = "absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-2.5 pt-8 pb-2 text-white";

function TopBadges({ status, isNew, verified }: { status: Worker["status"]; isNew: boolean; verified: boolean }) {
  const t = useT();
  return (
    <div className="absolute inset-x-1.5 top-1.5 flex items-start justify-between gap-1">
      <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-1.5 py-0.5 text-[11px] font-semibold text-text shadow-sm">
        <StatusDot status={status} className="size-2" />
        <span className="hidden min-[420px]:inline">{t(`status.${status}`)}</span>
      </span>
      <span className="flex items-center gap-1">
        {isNew && <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-on-accent uppercase">{t("common.new")}</span>}
        {verified && <BadgeCheck className="size-5 fill-primary text-white drop-shadow" aria-label={t("common.verified")} />}
      </span>
    </div>
  );
}

export function WorkerTile({ worker, km, onOpen }: { worker: Worker; km?: number; onOpen?: () => void }) {
  const t = useT();
  const label = `${worker.name}, ${catName(t, worker.categories[0])}${km !== undefined ? `, ${kmLabel(t, km)}` : ""}, ${t(`status.${worker.status}`)}`;
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={label}
      className={clsx(
        "group relative block aspect-square w-full overflow-hidden rounded-2xl text-left ring-[3px] transition-transform outline-none hover:-translate-y-0.5 focus-visible:ring-primary",
        STATUS_RING[worker.status],
      )}
    >
      <div className="absolute inset-0">
        <Portrait worker={worker} className="size-full" rounded="rounded-2xl" />
      </div>
      <TopBadges status={worker.status} isNew={isNewToday(worker.createdAt)} verified={worker.verified} />
      <div className={OVERLAY}>
        <div className="truncate text-[13px] leading-tight font-semibold sm:text-[15px]">{firstNameShort(worker.name)}</div>
        <div className="truncate text-[11px] leading-snug text-white/90 sm:text-[13px]">{catName(t, worker.categories[0])}</div>
        {km !== undefined && <div className="truncate text-[11px] leading-snug text-white/80 sm:text-[13px]">{kmLabel(t, km)}</div>}
      </div>
    </button>
  );
}

export function JobTile({ job, km, onOpen }: { job: Job; km?: number; onOpen?: () => void }) {
  const t = useT();
  const label = `${catName(t, job.category)}, ${payLabel(t, job.pay)}${km !== undefined ? `, ${kmLabel(t, km)}` : ""}, ${t(`status.${job.status}`)}`;
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={label}
      className={clsx(
        "group relative block aspect-square w-full overflow-hidden rounded-2xl text-left ring-[3px] transition-transform outline-none hover:-translate-y-0.5 focus-visible:ring-primary",
        STATUS_RING[job.status],
      )}
    >
      <div className="absolute inset-0">
        <JobImage job={job} className="size-full" />
      </div>
      <TopBadges status={job.status} isNew={isNewToday(job.createdAt)} verified={job.employerVerified} />
      <div className={OVERLAY}>
        <div className="truncate text-[13px] leading-tight font-semibold sm:text-[15px]">{catName(t, job.category)}</div>
        <div className="truncate text-[11px] leading-snug text-white/90 sm:text-[13px]">{payLabel(t, job.pay)}</div>
        {km !== undefined && <div className="truncate text-[11px] leading-snug text-white/80 sm:text-[13px]">{kmLabel(t, km)}</div>}
      </div>
    </button>
  );
}
