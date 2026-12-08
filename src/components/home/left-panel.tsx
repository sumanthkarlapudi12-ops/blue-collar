"use client";

import clsx from "clsx";
import { BadgeCheck, CalendarDays, ChevronRight, MapPin, Sparkles } from "lucide-react";
import Link from "next/link";
import type { Filters, Matches } from "@/lib/match";
import type { Account, Job } from "@/lib/types";
import { accountToWorker, areaName, areaWithCity, catName, daysSince, useT } from "@/lib/world";
import { buttonClasses, Card, StatusDot } from "../ui";
import { CategoryIcon, Portrait } from "../visuals";
import { LoopIcon } from "../animated";
import { BriefcaseBusinessIcon } from "../icons/briefcase-business";
import { SparklesIcon } from "../icons/sparkles";

function Bar({ value, max, strong }: { value: number; max: number; strong?: boolean }) {
  const pct = max > 0 ? Math.max(2, (value / max) * 100) : 0;
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-bg" aria-hidden>
      <div className={clsx("h-full rounded-full", strong ? "bg-hero" : "bg-primary/35")} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function LeftPanel({
  account,
  activeJob,
  matches,
  filters,
  setFilters,
  onFocusRegion,
}: {
  account: Account;
  activeJob: Job | null;
  matches: Matches;
  filters: Filters;
  setFilters: (p: Partial<Filters>) => void;
  onFocusRegion: (regionId: string) => void;
}) {
  const t = useT();
  const me = accountToWorker(account);
  const isEmployer = account.role === "employer";
  const days = daysSince(account.searchingSince);
  const maxCount = matches.radiusCounts[matches.radiusCounts.length - 1]?.count ?? 0;
  const maxState = matches.byState[0]?.count ?? 0;
  const maxArea = matches.topAreas[0]?.count ?? 0;

  return (
    <div className="space-y-3 p-3 sm:p-4">
      {/* 1. Who is logged in */}
      <div className="bg-hero relative flex items-center gap-3 overflow-hidden rounded-2xl p-3 text-white shadow-glow">
        <span className="pointer-events-none absolute -top-4 -right-4 text-white/15" aria-hidden>
          <LoopIcon icon={isEmployer ? BriefcaseBusinessIcon : SparklesIcon} size={72} every={6500} delay={1500} />
        </span>
        {me ? (
          <Portrait worker={me} className="relative size-14 shrink-0 ring-2 ring-white/60" rounded="rounded-xl" />
        ) : (
          <span className="relative flex size-14 shrink-0 items-center justify-center rounded-xl bg-white/15 text-xl font-bold ring-2 ring-white/40">
            {account.name[0]}
          </span>
        )}
        <div className="relative min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-base font-semibold">{account.name}</span>
            {account.idVerified && <BadgeCheck className="size-4 shrink-0 fill-white text-primary" aria-label={t("common.verified")} />}
          </div>
          <div className="truncate text-sm text-white/90">
            {isEmployer
              ? `${account.businessName || t("detail.household")} · ${t("role.employer")}`
              : `${t("role.employee")} · ${account.categories?.map((c) => catName(t, c)).join(", ")}`}
          </div>
          <div className="mt-0.5 flex items-center gap-1 text-xs text-white/85">
            <MapPin className="size-3" aria-hidden />
            {areaWithCity(t, account.regionId)}
          </div>
        </div>
      </div>

      {/* 2. What they're searching for, and for how long */}
      <Card className="p-3">
        {isEmployer ? (
          activeJob ? (
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <CategoryIcon id={activeJob.category} className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium text-muted">{t("home.searchingFor")}</div>
                <div className="truncate font-semibold">
                  {catName(t, activeJob.category)} · {t("home.openingsShort", { n: activeJob.openings - activeJob.filled })}
                </div>
              </div>
              <Link href="/my-jobs" className="text-sm font-semibold text-primary hover:underline">
                {t("home.change")}
              </Link>
            </div>
          ) : (
            <div>
              <div className="font-semibold">{t("home.noJob")}</div>
              <p className="mt-1 text-sm text-muted">{t("home.noJobHint")}</p>
              <Link href="/post-job" className={buttonClasses("primary", "sm", "mt-3 w-full")}>
                {t("home.postJobCta")}
              </Link>
            </div>
          )
        ) : (
          <div>
            <div className="text-xs font-medium text-muted">{t("home.yourWork")}</div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {account.categories?.map((c) => (
                <span key={c} className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-sm font-medium text-primary">
                  <CategoryIcon id={c} className="size-3.5" />
                  {catName(t, c)}
                </span>
              ))}
            </div>
          </div>
        )}
        <div className="mt-3 flex items-center gap-2 border-t border-border pt-3 text-sm">
          <CalendarDays className="size-4 text-muted" aria-hidden />
          <span className="font-medium">{days === 0 ? t("home.searchingToday") : t("home.searchingSince", { n: days })}</span>
        </div>
      </Card>

      {/* 3. New today */}
      <Card className="flex items-center gap-3 p-3">
        <span className="text-3xl font-bold tabular-nums text-text">{matches.newTodayInRange}</span>
        <span className="min-w-0 flex-1 text-sm leading-snug text-muted">
          {isEmployer ? t("home.newWorkers") : t("home.newJobs")}
        </span>
        {matches.newTodayInRange > 0 && (
          <button
            onClick={() => setFilters({ newOnly: !filters.newOnly })}
            aria-pressed={filters.newOnly}
            className={clsx(
              "flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-semibold",
              filters.newOnly ? "bg-accent text-on-accent" : "bg-accent-soft text-accent-strong hover:brightness-95",
            )}
          >
            <Sparkles className="size-3.5" aria-hidden />
            {filters.newOnly ? t("home.showingNew") : t("home.showNew")}
          </button>
        )}
      </Card>

      {/* 4. Range: how many within each distance, and what widening would add */}
      <Card className="p-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-semibold">{t("home.inRange")}</h2>
          <span className="flex items-center gap-1.5 text-sm text-muted">
            <StatusDot status="online" />
            {t("home.onlineNow", { n: matches.onlineInRange })}
          </span>
        </div>
        <ul className="mt-3 space-y-1">
          {matches.radiusCounts.map((r, i) => {
            const selected = r.km === filters.radius;
            const prev = i > 0 ? matches.radiusCounts[i - 1].count : 0;
            return (
              <li key={r.km}>
                <button
                  onClick={() => setFilters({ radius: r.km })}
                  aria-pressed={selected}
                  title={`${t("home.withinKm", { n: r.km })}: ${r.count}`}
                  className={clsx(
                    "grid w-full grid-cols-[auto_1fr_auto] items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm",
                    selected ? "bg-primary-soft" : "hover:bg-bg",
                  )}
                >
                  <span className={clsx("min-w-20 font-medium whitespace-nowrap", selected && "text-primary")}>{t("home.withinKm", { n: r.km })}</span>
                  <Bar value={r.count} max={maxCount} strong={r.km <= filters.radius} />
                  <span className="min-w-14 text-right tabular-nums">
                    <span className="font-semibold">{r.count}</span>
                    {i > 0 && r.count - prev > 0 && <span className="ml-1 text-xs text-muted">+{r.count - prev}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-2 rounded-xl bg-bg p-2.5 text-sm">
          {matches.nextStep ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>{t("home.increaseHint", { km: matches.nextStep.km, n: matches.nextStep.extra })}</span>
              <button
                onClick={() => setFilters({ radius: matches.nextStep!.km })}
                className="rounded-lg bg-primary px-2.5 py-1.5 text-sm font-semibold text-white hover:bg-primary-hover"
              >
                {t("home.increaseTo", { km: matches.nextStep.km })}
              </button>
            </div>
          ) : (
            <span className="text-muted">{t("home.allInRange")}</span>
          )}
        </div>
      </Card>

      {/* 5. Where the most matches are, by state and area */}
      <Card className="p-3">
        <h2 className="font-semibold">{t("home.byState")}</h2>
        <ul className="mt-3 space-y-2">
          {matches.byState.map((s) => (
            <li key={s.state} className="grid grid-cols-[110px_1fr_auto] items-center gap-2 text-sm" title={`${t(`state.${s.state}`)}: ${s.count}`}>
              <span className="truncate font-medium">{t(`state.${s.state}`)}</span>
              <Bar value={s.count} max={maxState} strong />
              <span className="min-w-10 text-right font-semibold tabular-nums">{s.count}</span>
            </li>
          ))}
        </ul>
        <h3 className="mt-4 text-sm font-semibold text-muted">{t("home.topAreas")}</h3>
        <ul className="mt-1.5 space-y-0.5">
          {matches.topAreas.map((a) => (
            <li key={a.regionId}>
              <button
                onClick={() => onFocusRegion(a.regionId)}
                title={`${areaName(t, a.regionId)}: ${a.count}`}
                className="grid w-full grid-cols-[110px_1fr_auto_16px] items-center gap-2 rounded-lg px-1 py-1.5 text-left text-sm hover:bg-bg"
              >
                <span className="truncate">{areaName(t, a.regionId)}</span>
                <Bar value={a.count} max={maxArea} />
                <span className="min-w-8 text-right font-semibold tabular-nums">{a.count}</span>
                <ChevronRight className="size-4 text-muted" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </Card>
      <p className="px-1 text-xs text-muted">{t("common.mockNote")}</p>
    </div>
  );
}
