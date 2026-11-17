"use client";

import { useMemo } from "react";
import { generateJobs, generateWorkers } from "./mock";
import { useStore, type PersistedState } from "./store";
import type { Account, Job, Profile, Worker } from "./types";
import { makeT, type T } from "./i18n";
import { experienceBand, REGION_BY_ID, type CategoryId, type PayUnit } from "./catalog";

let generated: { workers: Worker[]; jobs: Job[] } | null = null;

function base() {
  if (!generated) {
    const now = Date.now();
    generated = { workers: generateWorkers(now), jobs: generateJobs(now) };
  }
  return generated;
}

export function accountToWorker(a: Account): Worker | null {
  const p = a.profile;
  if (a.role !== "employee" || !p) return null;
  return {
    kind: "worker",
    id: a.id,
    accountId: a.id,
    name: a.name,
    gender: p.avatarSeed.endsWith("-m") ? "m" : "f",
    categories: a.categories?.length ? a.categories : ["daily_labour"],
    regionId: a.regionId,
    lat: a.lat,
    lng: a.lng,
    years: p.years,
    pay: p.pay,
    negotiable: p.negotiable,
    status: "online",
    startWhen: p.startWhen,
    shifts: p.shifts,
    startTime: p.startTime,
    endTime: p.endTime,
    languages: p.languages,
    verified: a.idVerified,
    rating: a.id === "acc-demo-employee" ? 4.7 : 0,
    reviews: a.id === "acc-demo-employee" ? 12 : 0,
    jobsDone: a.id === "acc-demo-employee" ? 21 : 0,
    createdAt: a.createdAt,
    hasVideo: p.hasVideo,
    about: p.about || undefined,
    aboutKey: p.about ? undefined : 0,
    photo: p.photo,
    avatarSeed: p.avatarSeed,
  };
}

export interface World {
  workers: Worker[];
  jobs: Job[];
  byId: Map<string, Profile>;
}

function buildWorld(s: PersistedState): World {
  const b = base();
  const accountWorkers = s.accounts
    .map((a) => (a.available !== false ? accountToWorker(a) : null))
    .filter((w): w is Worker => !!w);
  const workers = [...accountWorkers, ...b.workers];
  const jobs = [...s.jobs, ...b.jobs];
  const byId = new Map<string, Profile>();
  for (const w of workers) byId.set(w.id, w);
  // Hidden (hired) account workers can still be opened from chats and candidate lists.
  for (const a of s.accounts) {
    if (!byId.has(a.id)) {
      const w = accountToWorker(a);
      if (w) byId.set(w.id, w);
    }
  }
  for (const j of jobs) byId.set(j.id, j);
  return { workers, jobs, byId };
}

export function useWorld(): World {
  const s = useStore();
  // Rebuild only when the parts that feed the world change.
  return useMemo(() => buildWorld(s), [s.accounts, s.jobs]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function useT(): T {
  const { lang } = useStore();
  return useMemo(() => makeT(lang), [lang]);
}

// ---------- geometry ----------

export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number) {
  const R = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLng = ((bLng - aLng) * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

export function nearestRegion(lat: number, lng: number) {
  let best = REGION_BY_ID.gachibowli;
  let bestD = Infinity;
  for (const r of Object.values(REGION_BY_ID)) {
    const d = distanceKm(lat, lng, r.lat, r.lng);
    if (d < bestD) {
      bestD = d;
      best = r;
    }
  }
  return { region: best, km: bestD };
}

// ---------- formatting ----------

const money = new Intl.NumberFormat("en-IN");

export function formatMoney(n: number) {
  return `₹${money.format(n)}`;
}

export function payLabel(t: T, pay: { amount: number; unit: PayUnit }) {
  return `${formatMoney(pay.amount)}${t(`unitShort.${pay.unit}`)}`;
}

export function kmLabel(t: T, km: number) {
  const n = km < 10 ? Math.round(km * 10) / 10 : Math.round(km);
  return t("common.kmAway", { n: n.toFixed(km < 10 ? 1 : 0) });
}

export function areaName(t: T, regionId: string) {
  return t(`area.${regionId}` as never);
}

export function areaWithCity(t: T, regionId: string) {
  const r = REGION_BY_ID[regionId];
  if (!r) return regionId;
  return r.city === "hyderabad" ? `${areaName(t, regionId)}, ${t("city.hyderabad")}` : areaName(t, regionId);
}

export function catName(t: T, id: CategoryId) {
  return t(`cat.${id}` as never);
}

export function yearsLabel(t: T, years: number) {
  if (years < 1) return t("detail.yearsZero");
  return t("detail.years", { n: years });
}

export function expLabel(t: T, years: number) {
  return t(`exp.${experienceBand(years)}`);
}

export function timeLabel(lang: string, hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date(2000, 0, 1, h, m);
  return new Intl.DateTimeFormat(lang, { hour: "numeric", minute: "2-digit" }).format(d);
}

export function dateLabel(lang: string, ts: number) {
  return new Intl.DateTimeFormat(lang, { day: "numeric", month: "short", year: "numeric" }).format(new Date(ts));
}

export function daysSince(ts: number) {
  return Math.max(0, Math.floor((Date.now() - ts) / (24 * 3600_000)));
}

export function isNewToday(ts: number) {
  return Date.now() - ts < 24 * 3600_000;
}

export function firstNameShort(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

export function workerAbout(t: T, w: Worker) {
  if (w.about) return w.about;
  return t(`about.${w.aboutKey ?? 0}` as never, {
    role: catName(t, w.categories[0]),
    area: areaName(t, w.regionId),
    years: yearsLabel(t, w.years),
  });
}

export function jobDescription(t: T, j: Job) {
  if (j.description) return j.description;
  return t(`jobdesc.${j.descKey ?? 0}` as never, {
    role: catName(t, j.category),
    business: t(`biz.${j.businessType}` as never),
    area: areaName(t, j.regionId),
  });
}

export function jobOwnerLabel(t: T, j: Job) {
  return j.businessName || `${t("detail.household")} · ${j.employerName}`;
}
