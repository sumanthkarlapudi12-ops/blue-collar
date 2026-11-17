"use client";

// Persistent app state (localStorage) exposed through useSyncExternalStore.

import { useSyncExternalStore } from "react";
import { REGION_BY_ID } from "./catalog";
import type {
  Account,
  AccountData,
  Application,
  ApplicationStatus,
  CandidateStatus,
  ChatMessage,
  Job,
  Lang,
} from "./types";

const STORAGE_KEY = "bluecollar:v1";
const DAY = 24 * 3600_000;

export interface PersistedState {
  version: 1;
  lang: Lang;
  accounts: Account[];
  sessionId: string | null;
  /** Jobs posted by accounts in this browser. */
  jobs: Job[];
  data: Record<string, AccountData & { reads: Record<string, number> }>;
}

export const DEMO_EMPLOYER_ID = "acc-demo-employer";
export const DEMO_EMPLOYEE_ID = "acc-demo-employee";
export const DEMO_JOB_ID = "job-demo-1";

function emptyData(): PersistedState["data"][string] {
  return { saved: [], conversations: {}, callbacks: [], bgChecks: [], candidates: {}, applications: {}, reads: {} };
}

function seed(now: number): PersistedState {
  const g = REGION_BY_ID.gachibowli;
  const k = REGION_BY_ID.kukatpally;
  const employer: Account = {
    id: DEMO_EMPLOYER_ID,
    role: "employer",
    name: "Ravi Teja",
    phone: "9000000001",
    mpin: "1234",
    createdAt: now - 40 * DAY,
    searchingSince: now - 6 * DAY,
    regionId: "gachibowli",
    lat: g.lat + 0.002,
    lng: g.lng - 0.003,
    idVerified: true,
    employerType: "business",
    businessName: "Sri Sai Supermarket",
    businessType: "supermarket",
    activeJobId: DEMO_JOB_ID,
  };
  const employee: Account = {
    id: DEMO_EMPLOYEE_ID,
    role: "employee",
    name: "Lakshmi Prasanna",
    phone: "9000000002",
    mpin: "1234",
    createdAt: now - 30 * DAY,
    searchingSince: now - 4 * DAY,
    regionId: "kukatpally",
    lat: k.lat - 0.004,
    lng: k.lng + 0.002,
    idVerified: true,
    categories: ["salesperson", "store_helper"],
    available: true,
    profile: {
      avatarSeed: "demo-lakshmi-f",
      about: "",
      years: 4,
      hasVideo: true,
      videoName: "billing-counter.mp4",
      shifts: ["morning", "afternoon"],
      startTime: "09:00",
      endTime: "18:00",
      pay: { amount: 600, unit: "day" },
      negotiable: true,
      startWhen: "today",
      languages: ["telugu", "hindi", "english"],
    },
  };
  const job: Job = {
    kind: "job",
    id: DEMO_JOB_ID,
    employerId: DEMO_EMPLOYER_ID,
    accountId: DEMO_EMPLOYER_ID,
    employerName: employer.name,
    businessName: employer.businessName!,
    businessType: "supermarket",
    employerVerified: true,
    employerRating: 4.5,
    employerReviews: 18,
    category: "salesperson",
    openings: 2,
    filled: 0,
    descKey: 0,
    hasVideo: true,
    jobType: "full",
    shifts: ["morning", "afternoon", "evening"],
    startTime: "10:00",
    endTime: "20:00",
    pay: { amount: 16000, unit: "month" },
    startWhen: "week",
    regionId: "gachibowli",
    lat: employer.lat,
    lng: employer.lng,
    status: "online",
    createdAt: now - 6 * DAY,
    state: "active",
  };
  return {
    version: 1,
    lang: "en",
    accounts: [employer, employee],
    sessionId: null,
    jobs: [job],
    data: { [employer.id]: emptyData(), [employee.id]: emptyData() },
  };
}

function load(): PersistedState {
  if (typeof window === "undefined") return seed(0);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && parsed.version === 1) return parsed;
    }
  } catch {
    // Storage blocked or corrupt — fall back to a fresh seed.
  }
  return seed(Date.now());
}

let state: PersistedState = load();
const listeners = new Set<() => void>();

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Quota or private mode — keep working in memory.
  }
}

export function getState() {
  return state;
}

export function setState(update: (s: PersistedState) => PersistedState) {
  state = update(state);
  persist();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useStore(): PersistedState {
  return useSyncExternalStore(subscribe, getState, getState);
}

export function useSession(): Account | null {
  const s = useStore();
  return s.accounts.find((a) => a.id === s.sessionId) ?? null;
}

export function useAccountData() {
  const s = useStore();
  return (s.sessionId && s.data[s.sessionId]) || emptyData();
}

// ---------- helpers ----------

export function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function patchAccount(s: PersistedState, id: string, patch: Partial<Account>): PersistedState {
  return { ...s, accounts: s.accounts.map((a) => (a.id === id ? { ...a, ...patch } : a)) };
}

function patchData(
  s: PersistedState,
  accountId: string,
  fn: (d: PersistedState["data"][string]) => PersistedState["data"][string],
): PersistedState {
  const d = s.data[accountId] ?? emptyData();
  return { ...s, data: { ...s.data, [accountId]: fn(d) } };
}

function patchJob(s: PersistedState, id: string, fn: (j: Job) => Job): PersistedState {
  return { ...s, jobs: s.jobs.map((j) => (j.id === id ? fn(j) : j)) };
}

function me(s: PersistedState) {
  return s.accounts.find((a) => a.id === s.sessionId) ?? null;
}

// ---------- actions ----------

export const actions = {
  setLang(lang: Lang) {
    setState((s) => ({ ...s, lang }));
  },
  login(accountId: string) {
    setState((s) => ({ ...s, sessionId: accountId }));
  },
  logout() {
    setState((s) => ({ ...s, sessionId: null }));
  },
  findByPhone(phone: string) {
    return state.accounts.find((a) => a.phone === phone) ?? null;
  },
  createAccount(account: Account) {
    setState((s) => ({
      ...s,
      accounts: [...s.accounts, account],
      sessionId: account.id,
      data: { ...s.data, [account.id]: emptyData() },
    }));
  },
  updateAccount(id: string, patch: Partial<Account>) {
    setState((s) => patchAccount(s, id, patch));
  },
  addJob(job: Job) {
    setState((s) => {
      const next = { ...s, jobs: [job, ...s.jobs] };
      return patchAccount(next, job.employerId, { activeJobId: job.id, searchingSince: job.createdAt });
    });
  },
  setActiveJob(jobId: string) {
    setState((s) => {
      const acc = me(s);
      if (!acc) return s;
      const job = s.jobs.find((j) => j.id === jobId);
      return patchAccount(s, acc.id, { activeJobId: jobId, searchingSince: job?.createdAt ?? acc.searchingSince });
    });
  },
  setJobState(jobId: string, jobState: Job["state"]) {
    setState((s) => patchJob(s, jobId, (j) => ({ ...j, state: jobState })));
  },
  toggleSave(id: string) {
    setState((s) => {
      const acc = me(s);
      if (!acc) return s;
      return patchData(s, acc.id, (d) => ({
        ...d,
        saved: d.saved.includes(id) ? d.saved.filter((x) => x !== id) : [id, ...d.saved],
      }));
    });
  },
  requestCallback(id: string) {
    setState((s) => {
      const acc = me(s);
      if (!acc) return s;
      return patchData(s, acc.id, (d) => ({ ...d, callbacks: d.callbacks.includes(id) ? d.callbacks : [id, ...d.callbacks] }));
    });
  },
  requestBgCheck(id: string) {
    setState((s) => {
      const acc = me(s);
      if (!acc) return s;
      return patchData(s, acc.id, (d) => ({ ...d, bgChecks: d.bgChecks.includes(id) ? d.bgChecks : [id, ...d.bgChecks] }));
    });
  },
  markRead(peerId: string) {
    setState((s) => {
      const acc = me(s);
      if (!acc) return s;
      return patchData(s, acc.id, (d) => ({ ...d, reads: { ...d.reads, [peerId]: Date.now() } }));
    });
  },
  /** Append a message to my conversation with `peerId`, and deliver it to a real account if there is one. */
  sendMessage(peerId: string, draft: Omit<ChatMessage, "at"> & { at?: number }, deliverTo?: { accountId: string; peerId: string }) {
    const msg: ChatMessage = { ...draft, at: draft.at ?? Date.now() };
    setState((s) => {
      const acc = me(s);
      if (!acc) return s;
      let next = patchData(s, acc.id, (d) => ({
        ...d,
        conversations: { ...d.conversations, [peerId]: [...(d.conversations[peerId] ?? []), msg] },
        reads: msg.from === "me" ? { ...d.reads, [peerId]: msg.at } : d.reads,
      }));
      if (deliverTo && msg.from === "me") {
        next = patchData(next, deliverTo.accountId, (d) => ({
          ...d,
          conversations: {
            ...d.conversations,
            [deliverTo.peerId]: [...(d.conversations[deliverTo.peerId] ?? []), { ...msg, from: "them" }],
          },
        }));
      }
      return next;
    });
  },
  /** Same message to many people at once (group message). */
  sendBulk(peerIds: string[], msg: ChatMessage) {
    setState((s) => {
      const acc = me(s);
      if (!acc) return s;
      return patchData(s, acc.id, (d) => {
        const conversations = { ...d.conversations };
        const reads = { ...d.reads };
        for (const id of peerIds) {
          conversations[id] = [...(conversations[id] ?? []), msg];
          reads[id] = msg.at;
        }
        return { ...d, conversations, reads };
      });
    });
  },
  /** Employer sets a candidate's status for one of their jobs. Keeps filled counts and the worker's side in sync. */
  setCandidate(
    jobId: string,
    workerId: string,
    status: CandidateStatus,
    extra: { rating?: number; note?: string; workerAccountId?: string } = {},
  ) {
    setState((s) => {
      const acc = me(s);
      if (!acc) return s;
      const key = `${jobId}:${workerId}`;
      const prev = s.data[acc.id]?.candidates[key];
      let next = patchData(s, acc.id, (d) => ({
        ...d,
        candidates: {
          ...d.candidates,
          [key]: {
            jobId,
            workerId,
            status,
            rating: extra.rating ?? prev?.rating,
            note: extra.note ?? prev?.note,
            updatedAt: Date.now(),
          },
        },
      }));
      const wasHired = prev?.status === "hired";
      const isHired = status === "hired";
      if (wasHired !== isHired) {
        next = patchJob(next, jobId, (j) => {
          const filled = Math.max(0, Math.min(j.openings, j.filled + (isHired ? 1 : -1)));
          const jobState = filled >= j.openings ? "filled" : j.state === "filled" ? "active" : j.state;
          return { ...j, filled, state: jobState };
        });
      }
      if (extra.workerAccountId) {
        const appStatus: ApplicationStatus = isHired ? "hired" : status === "rejected" ? "declined" : "talking";
        next = patchData(next, extra.workerAccountId, (d) => ({
          ...d,
          applications: { ...d.applications, [jobId]: { jobId, status: appStatus, updatedAt: Date.now() } },
        }));
        if (isHired) next = patchAccount(next, extra.workerAccountId, { available: false, hiredAt: Date.now() });
      }
      return next;
    });
  },
  /** Worker records interest/outcome for a job. Syncs to the employer if the job belongs to an account here. */
  setApplication(job: Job, status: ApplicationStatus, rating?: number) {
    setState((s) => {
      const acc = me(s);
      if (!acc) return s;
      const prev = s.data[acc.id]?.applications[job.id];
      const app: Application = { jobId: job.id, status, rating: rating ?? prev?.rating, updatedAt: Date.now() };
      let next = patchData(s, acc.id, (d) => ({ ...d, applications: { ...d.applications, [job.id]: app } }));
      if (status === "hired") {
        next = patchAccount(next, acc.id, { available: false, hiredAt: Date.now() });
      }
      if (job.accountId && acc.profile) {
        const key = `${job.id}:${acc.id}`;
        const prevCand = next.data[job.accountId]?.candidates[key];
        const candStatus: CandidateStatus = status === "hired" ? "hired" : status === "declined" ? "rejected" : "pending";
        next = patchData(next, job.accountId, (d) => ({
          ...d,
          candidates: {
            ...d.candidates,
            [key]: { jobId: job.id, workerId: acc.id, status: candStatus, rating: prevCand?.rating, updatedAt: Date.now() },
          },
        }));
        const wasHired = prevCand?.status === "hired";
        const isHired = candStatus === "hired";
        if (wasHired !== isHired) {
          next = patchJob(next, job.id, (j) => {
            const filled = Math.max(0, Math.min(j.openings, j.filled + (isHired ? 1 : -1)));
            return { ...j, filled, state: filled >= j.openings ? "filled" : j.state === "filled" ? "active" : j.state };
          });
        }
      }
      return next;
    });
  },
  resetDemo() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    const lang = state.lang;
    setState(() => ({ ...seed(Date.now()), lang }));
  },
};
