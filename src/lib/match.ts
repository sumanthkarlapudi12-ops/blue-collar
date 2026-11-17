"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  BUSINESS_DEFAULT_ROLES,
  experienceBand,
  RADIUS_STEPS,
  REGION_BY_ID,
  toPerDay,
  type CategoryId,
  type ExperienceBand,
  type JobType,
  type Shift,
  type SpokenLanguage,
  type StateId,
} from "./catalog";
import type { Account, Job, OnlineStatus, StartWhen, Worker } from "./types";
import { distanceKm, isNewToday, type World } from "./world";

export type PayBand = "any" | "lt500" | "500to800" | "800to1200" | "gt1200";
export const PAY_BANDS: PayBand[] = ["any", "lt500", "500to800", "800to1200", "gt1200"];

export interface Filters {
  /** Empty = the user's default trades (their job's role, or their own skills). */
  trades: CategoryId[];
  radius: number;
  status: OnlineStatus[];
  pay: PayBand;
  start: StartWhen[];
  experience: ExperienceBand[];
  languages: SpokenLanguage[];
  verifiedOnly: boolean;
  rating4: boolean;
  newOnly: boolean;
  jobTypes: JobType[];
  shifts: Shift[];
}

export const DEFAULT_FILTERS: Filters = {
  trades: [],
  radius: 10,
  status: [],
  pay: "any",
  start: [],
  experience: [],
  languages: [],
  verifiedOnly: false,
  rating4: false,
  newOnly: false,
  jobTypes: [],
  shifts: [],
};

// ----- filter store (kept for the browser session, reset when the account changes) -----

let filterState: { owner: string | null; filters: Filters } = { owner: null, filters: DEFAULT_FILTERS };
const filterListeners = new Set<() => void>();

export function useFilters(ownerId: string | null): [Filters, (patch: Partial<Filters>) => void, () => void] {
  const snap = useSyncExternalStore(
    (l) => {
      filterListeners.add(l);
      return () => filterListeners.delete(l);
    },
    () => filterState,
    () => filterState,
  );
  const filters = snap.owner === ownerId ? snap.filters : DEFAULT_FILTERS;
  const set = (patch: Partial<Filters>) => {
    const current = filterState.owner === ownerId ? filterState.filters : DEFAULT_FILTERS;
    filterState = { owner: ownerId, filters: { ...current, ...patch } };
    filterListeners.forEach((l) => l());
  };
  const reset = () => {
    const keepRadius = filterState.owner === ownerId ? filterState.filters.radius : DEFAULT_FILTERS.radius;
    filterState = { owner: ownerId, filters: { ...DEFAULT_FILTERS, radius: keepRadius } };
    filterListeners.forEach((l) => l());
  };
  return [filters, set, reset];
}

export function countActiveFilters(f: Filters) {
  return (
    (f.trades.length ? 1 : 0) +
    (f.status.length ? 1 : 0) +
    (f.pay !== "any" ? 1 : 0) +
    (f.start.length ? 1 : 0) +
    (f.experience.length ? 1 : 0) +
    (f.languages.length ? 1 : 0) +
    (f.verifiedOnly ? 1 : 0) +
    (f.rating4 ? 1 : 0) +
    (f.newOnly ? 1 : 0) +
    (f.jobTypes.length ? 1 : 0) +
    (f.shifts.length ? 1 : 0)
  );
}

export function countMoreFilters(f: Filters) {
  return (
    (f.start.length ? 1 : 0) +
    (f.experience.length ? 1 : 0) +
    (f.languages.length ? 1 : 0) +
    (f.verifiedOnly ? 1 : 0) +
    (f.rating4 ? 1 : 0) +
    (f.newOnly ? 1 : 0) +
    (f.jobTypes.length ? 1 : 0) +
    (f.shifts.length ? 1 : 0)
  );
}

function payMatches(band: PayBand, perDay: number) {
  switch (band) {
    case "lt500":
      return perDay < 500;
    case "500to800":
      return perDay >= 500 && perDay < 800;
    case "800to1200":
      return perDay >= 800 && perDay < 1200;
    case "gt1200":
      return perDay >= 1200;
    default:
      return true;
  }
}

export function defaultTrades(account: Account, activeJob: Job | null): CategoryId[] {
  if (account.role === "employee") return account.categories?.length ? account.categories : [];
  if (activeJob) return [activeJob.category];
  const type = account.employerType === "household" ? "household" : account.businessType ?? "retail_shop";
  return BUSINESS_DEFAULT_ROLES[type];
}

export interface Scored<T> {
  item: T;
  km: number;
}

export interface Matches {
  kind: "workers" | "jobs";
  /** Everything that passes the filters, at any distance, nearest first. */
  all: Scored<Worker | Job>[];
  /** `all` limited to the selected radius. */
  inRange: Scored<Worker | Job>[];
  trades: CategoryId[];
  usingDefaultTrades: boolean;
  radiusCounts: { km: number; count: number }[];
  onlineInRange: number;
  newTodayInRange: number;
  byState: { state: StateId; count: number }[];
  topAreas: { regionId: string; count: number }[];
  /** Next radius step that would show more results. */
  nextStep: { km: number; extra: number } | null;
}

export function computeMatches(world: World, account: Account, activeJob: Job | null, f: Filters): Matches {
  const trades = f.trades.length ? f.trades : defaultTrades(account, activeJob);
  const tradeSet = new Set(trades);
  const all: Scored<Worker | Job>[] = [];

  if (account.role === "employer") {
    for (const w of world.workers) {
      if (w.accountId === account.id) continue;
      if (tradeSet.size && !w.categories.some((c) => tradeSet.has(c))) continue;
      if (f.status.length && !f.status.includes(w.status)) continue;
      if (f.pay !== "any" && !payMatches(f.pay, toPerDay(w.pay.amount, w.pay.unit))) continue;
      if (f.start.length && !f.start.includes(w.startWhen)) continue;
      if (f.experience.length && !f.experience.includes(experienceBand(w.years))) continue;
      if (f.languages.length && !f.languages.some((l) => w.languages.includes(l))) continue;
      if (f.verifiedOnly && !w.verified) continue;
      if (f.rating4 && w.rating < 4) continue;
      if (f.newOnly && !isNewToday(w.createdAt)) continue;
      if (f.shifts.length && !f.shifts.some((s) => w.shifts.includes(s))) continue;
      all.push({ item: w, km: distanceKm(account.lat, account.lng, w.lat, w.lng) });
    }
  } else {
    for (const j of world.jobs) {
      if (j.state !== "active") continue;
      if (j.accountId === account.id) continue;
      if (tradeSet.size && !tradeSet.has(j.category)) continue;
      if (f.status.length && !f.status.includes(j.status)) continue;
      if (f.pay !== "any" && !payMatches(f.pay, toPerDay(j.pay.amount, j.pay.unit))) continue;
      if (f.start.length && !f.start.includes(j.startWhen)) continue;
      if (f.verifiedOnly && !j.employerVerified) continue;
      if (f.rating4 && j.employerRating < 4) continue;
      if (f.newOnly && !isNewToday(j.createdAt)) continue;
      if (f.jobTypes.length && !f.jobTypes.includes(j.jobType)) continue;
      if (f.shifts.length && !f.shifts.some((s) => j.shifts.includes(s))) continue;
      all.push({ item: j, km: distanceKm(account.lat, account.lng, j.lat, j.lng) });
    }
  }

  all.sort((a, b) => a.km - b.km);
  const inRange = all.filter((s) => s.km <= f.radius);

  const radiusCounts = RADIUS_STEPS.map((km) => ({ km, count: all.filter((s) => s.km <= km).length }));
  const nextStep =
    radiusCounts
      .filter((r) => r.km > f.radius)
      .map((r) => ({ km: r.km, extra: r.count - inRange.length }))
      .find((r) => r.extra > 0) ?? null;

  const stateMap = new Map<StateId, number>();
  const areaMap = new Map<string, number>();
  for (const s of all) {
    const r = REGION_BY_ID[s.item.regionId];
    if (!r) continue;
    stateMap.set(r.state, (stateMap.get(r.state) ?? 0) + 1);
    areaMap.set(r.id, (areaMap.get(r.id) ?? 0) + 1);
  }

  return {
    kind: account.role === "employer" ? "workers" : "jobs",
    all,
    inRange,
    trades,
    usingDefaultTrades: !f.trades.length,
    radiusCounts,
    onlineInRange: inRange.filter((s) => s.item.status === "online").length,
    newTodayInRange: inRange.filter((s) => isNewToday(s.item.createdAt)).length,
    byState: Array.from(stateMap, ([state, count]) => ({ state, count })).sort((a, b) => b.count - a.count),
    topAreas: Array.from(areaMap, ([regionId, count]) => ({ regionId, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
    nextStep,
  };
}

export function useMatches(world: World, account: Account | null, activeJob: Job | null, f: Filters) {
  return useMemo(
    () => (account ? computeMatches(world, account, activeJob, f) : null),
    [world, account, activeJob, f],
  );
}
