// Deterministic mock data. Generated in the browser only (never during server prerender).

import {
  BUSINESS_DEFAULT_ROLES,
  BUSINESS_TYPES,
  CATEGORY_IDS,
  CATEGORY_PAY,
  REGIONS,
  type BusinessType,
  type CategoryId,
  type JobType,
  type Region,
  type Shift,
  type SpokenLanguage,
} from "./catalog";
import type { Job, OnlineStatus, Pay, StartWhen, Worker } from "./types";

export const WORKER_COUNT = 1500;
export const JOB_COUNT = 700;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rng = () => number;
const pick = <T,>(rng: Rng, arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];
const between = (rng: Rng, min: number, max: number) => min + rng() * (max - min);
const roundTo = (n: number, step: number) => Math.round(n / step) * step;

function weighted<T>(rng: Rng, items: readonly T[], weight: (t: T) => number): T {
  const total = items.reduce((s, i) => s + weight(i), 0);
  let r = rng() * total;
  for (const item of items) {
    r -= weight(item);
    if (r <= 0) return item;
  }
  return items[items.length - 1];
}

function gaussian(rng: Rng) {
  // Box–Muller
  const u = Math.max(rng(), 1e-9);
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function placeNear(rng: Rng, region: Region) {
  const dKm = Math.abs(gaussian(rng)) * region.spreadKm;
  const angle = rng() * Math.PI * 2;
  const lat = region.lat + (dKm * Math.cos(angle)) / 111;
  const lng = region.lng + (dKm * Math.sin(angle)) / (111 * Math.cos((region.lat * Math.PI) / 180));
  return { lat, lng };
}

const MALE = [
  "Ramesh", "Suresh", "Srinivas", "Venkatesh", "Ravi Kumar", "Naveen", "Sai Kiran", "Mahesh",
  "Prasad", "Raju", "Narasimha", "Kiran", "Anil", "Rajesh", "Sunil", "Manoj", "Deepak", "Rahul",
  "Imran", "Salman", "Abdul", "Arjun", "Vamshi", "Harish", "Chandra", "Gopal", "Shankar", "Yadagiri",
  "Krishna", "Murali", "Satish", "Bhaskar", "Raghu", "Ashok", "Vinod", "Sandeep", "Ajay", "Mohan",
];
const FEMALE = [
  "Lakshmi", "Padma", "Swathi", "Divya", "Kavya", "Bhavani", "Sravani", "Anjali", "Pooja", "Anitha",
  "Sunitha", "Radha", "Sirisha", "Madhavi", "Jyothi", "Rekha", "Saritha", "Fatima", "Ayesha", "Shabana",
  "Geetha", "Mounika", "Haritha", "Sneha", "Priya", "Sangeetha", "Vijaya", "Kalyani", "Uma", "Renuka",
];
const SURNAMES = [
  "Reddy", "Rao", "Naidu", "Goud", "Yadav", "Sharma", "Khan", "Shaik", "Chowdary", "Varma",
  "Kumar", "Babu", "Patel", "Singh", "Begum", "Mohammed", "Gupta", "Achari", "Mudiraj", "Netha",
  "Devi", "Prasad", "Pillai", "Das",
];

/** Categories are not equally common. */
const CATEGORY_WEIGHT: Partial<Record<CategoryId, number>> = {
  salesperson: 9,
  store_helper: 7,
  driver: 8,
  housekeeper: 8,
  daily_labour: 7,
  security: 6,
  cook: 5,
  electrician: 5,
  plumber: 4,
  mason: 4,
  painter: 4,
  carpenter: 4,
  waiter: 4,
  hotel_staff: 3,
  office_assistant: 3,
  caretaker: 3,
  mechanic: 3,
  receptionist: 3,
  welder: 2,
  ac_technician: 2,
  gardener: 2,
  beautician: 2,
  nurse: 2,
};

const FEMALE_LEANING = new Set<CategoryId>(["housekeeper", "caretaker", "nurse", "beautician", "receptionist", "cook"]);
const MALE_LEANING = new Set<CategoryId>(["driver", "security", "electrician", "plumber", "mason", "welder", "mechanic", "ac_technician", "carpenter", "painter", "daily_labour"]);

const RELATED: Partial<Record<CategoryId, CategoryId[]>> = {
  salesperson: ["store_helper", "receptionist"],
  store_helper: ["salesperson", "driver", "daily_labour"],
  housekeeper: ["cook", "caretaker"],
  cook: ["housekeeper", "waiter"],
  electrician: ["ac_technician"],
  ac_technician: ["electrician", "mechanic"],
  plumber: ["daily_labour"],
  mason: ["daily_labour", "painter"],
  painter: ["mason"],
  carpenter: ["painter"],
  waiter: ["hotel_staff", "cook"],
  hotel_staff: ["waiter", "housekeeper", "receptionist"],
  security: ["driver"],
  driver: ["store_helper"],
  caretaker: ["nurse", "housekeeper"],
  office_assistant: ["receptionist", "driver"],
};

const SHIFT_TIMES: Record<Shift, [string, string]> = {
  morning: ["06:00", "12:00"],
  afternoon: ["12:00", "17:00"],
  evening: ["17:00", "21:00"],
  night: ["21:00", "06:00"],
};

function makePay(rng: Rng, category: CategoryId, years: number, jobType?: JobType): Pay {
  const [lo, hi] = CATEGORY_PAY[category];
  const perDay = lo + (hi - lo) * Math.min(1, years / 12) * 0.7 + between(rng, 0, (hi - lo) * 0.3);
  const unitRoll = rng();
  if (jobType === "full" || (!jobType && unitRoll < 0.3)) {
    return { amount: roundTo(perDay * 26, 500), unit: "month" };
  }
  if (unitRoll < 0.45 || jobType === "part") {
    return { amount: roundTo(perDay / 8, 10), unit: "hour" };
  }
  return { amount: roundTo(perDay, 50), unit: "day" };
}

function statusRoll(rng: Rng): OnlineStatus {
  const r = rng();
  return r < 0.36 ? "online" : r < 0.56 ? "away" : "offline";
}

function startRoll(rng: Rng): StartWhen {
  const r = rng();
  return r < 0.55 ? "today" : r < 0.85 ? "week" : "later";
}

function createdRoll(rng: Rng, now: number) {
  // ~7% joined in the last 24 hours, the rest over the last 4 months.
  const hoursAgo = rng() < 0.07 ? between(rng, 0.2, 22) : between(rng, 26, 24 * 120);
  return Math.round(now - hoursAgo * 3600_000);
}

function languagesFor(rng: Rng, region: Region, name: string): SpokenLanguage[] {
  const langs = new Set<SpokenLanguage>(["telugu"]);
  if (/Imran|Salman|Abdul|Fatima|Ayesha|Shabana|Khan|Shaik|Begum|Mohammed/.test(name)) langs.add("urdu");
  if (rng() < 0.65 || region.city === "hyderabad") langs.add("hindi");
  if (rng() < 0.35) langs.add("english");
  if (region.id === "tirupati" || region.id === "nellore") {
    if (rng() < 0.4) langs.add("tamil");
  }
  if (region.id === "kurnool" && rng() < 0.3) langs.add("kannada");
  if (/Gupta|Singh|Sharma|Das/.test(name) && rng() < 0.4) langs.delete("telugu");
  return Array.from(langs);
}

export function generateWorkers(now: number): Worker[] {
  const rng = mulberry32(20261117);
  const out: Worker[] = [];
  for (let i = 0; i < WORKER_COUNT; i++) {
    const category = weighted(rng, CATEGORY_IDS, (c) => CATEGORY_WEIGHT[c] ?? 2);
    let gender: "f" | "m" = rng() < 0.4 ? "f" : "m";
    if (FEMALE_LEANING.has(category) && rng() < 0.5) gender = "f";
    if (MALE_LEANING.has(category) && rng() < 0.8) gender = "m";
    const first = pick(rng, gender === "f" ? FEMALE : MALE);
    const surname = pick(rng, SURNAMES);
    const name = `${first} ${surname}`;
    const region = weighted(rng, REGIONS, (r) => r.weight);
    const { lat, lng } = placeNear(rng, region);
    const years = Math.round(Math.pow(rng(), 1.4) * 18);
    const categories: CategoryId[] = [category];
    const related = RELATED[category];
    if (related && rng() < 0.45) categories.push(pick(rng, related));
    const shift = weighted(rng, ["morning", "afternoon", "evening", "night"] as Shift[], (s) =>
      s === "night" ? (category === "security" ? 6 : 0.5) : s === "morning" ? 4 : 2,
    );
    const shifts: Shift[] = rng() < 0.25 ? ["morning", "afternoon"] : [shift];
    out.push({
      kind: "worker",
      id: `w${i + 1}`,
      name,
      gender,
      categories,
      regionId: region.id,
      lat,
      lng,
      years,
      pay: makePay(rng, category, years),
      negotiable: rng() < 0.6,
      status: statusRoll(rng),
      startWhen: startRoll(rng),
      shifts,
      startTime: SHIFT_TIMES[shifts[0]][0],
      endTime: SHIFT_TIMES[shifts[shifts.length - 1]][1],
      languages: languagesFor(rng, region, name),
      verified: rng() < 0.62,
      rating: Math.round(between(rng, 3.4, 5) * 10) / 10,
      reviews: Math.floor(Math.pow(rng(), 1.6) * 60),
      jobsDone: Math.floor(Math.pow(rng(), 1.5) * 90),
      createdAt: createdRoll(rng, now),
      hasVideo: rng() < 0.4,
      aboutKey: Math.floor(rng() * 4),
      avatarSeed: `w${i + 1}-${name}`,
    });
  }
  return out;
}

const BIZ_PREFIX = [
  "Sri Sai", "Sri Venkateswara", "Lakshmi", "Ganesh", "Balaji", "Durga", "Sri Rama", "Annapurna",
  "Krishna", "Hanuman", "Royal", "Star", "Green Leaf", "Sunrise", "Deccan", "Tirumala", "Vijaya",
  "Om Sai", "Padmavathi", "Kanaka Durga", "New Bharat", "Swagath",
];
const BIZ_SUFFIX: Record<BusinessType, string[]> = {
  household: [],
  retail_shop: ["General Stores", "Kirana", "Traders"],
  supermarket: ["Supermarket", "Mart", "Fresh Mart"],
  clothing_store: ["Textiles", "Fashions", "Garments"],
  hardware_store: ["Hardware", "Paints & Hardware"],
  restaurant: ["Restaurant", "Tiffin Centre", "Biryani House"],
  hotel: ["Residency", "Lodge", "Grand"],
  salon: ["Beauty Parlour", "Unisex Salon"],
  hospital: ["Clinic", "Hospital", "Nursing Home"],
  construction: ["Constructions", "Builders", "Infra"],
  office: ["Associates", "Enterprises", "Services"],
  petrol_station: ["Filling Station", "Fuels"],
  garage: ["Auto Works", "Motors", "Car Care"],
  farm: ["Farms", "Agro"],
  factory: ["Industries", "Fabricators"],
};

const BIZ_WEIGHT: Record<BusinessType, number> = {
  household: 7,
  retail_shop: 7,
  supermarket: 5,
  clothing_store: 4,
  hardware_store: 2,
  restaurant: 5,
  hotel: 3,
  salon: 2,
  hospital: 3,
  construction: 6,
  office: 3,
  petrol_station: 2,
  garage: 3,
  farm: 2,
  factory: 2,
};

const JOB_TIMES: Record<JobType, [string, string][]> = {
  full: [["09:00", "18:00"], ["10:00", "20:00"], ["08:00", "17:00"]],
  part: [["10:00", "14:00"], ["16:00", "20:00"], ["07:00", "11:00"]],
  temp: [["08:00", "17:00"], ["09:00", "18:00"]],
};

function shiftsFor(start: string, end: string): Shift[] {
  const s = parseInt(start, 10);
  const e = parseInt(end, 10);
  if (s >= 20 || e <= 7) return ["night"];
  const out: Shift[] = [];
  if (s < 12) out.push("morning");
  if (s < 17 && e > 12) out.push("afternoon");
  if (e > 17) out.push("evening");
  return out.length ? out : ["morning"];
}

export function generateJobs(now: number): Job[] {
  const rng = mulberry32(777001);
  const out: Job[] = [];
  for (let i = 0; i < JOB_COUNT; i++) {
    const businessType = weighted(rng, BUSINESS_TYPES, (b) => BIZ_WEIGHT[b]);
    const category = pick(rng, BUSINESS_DEFAULT_ROLES[businessType]);
    const gender = rng() < 0.4 ? "f" : "m";
    const employerName = `${pick(rng, gender === "f" ? FEMALE : MALE)} ${pick(rng, SURNAMES)}`;
    const businessName =
      businessType === "household" ? "" : `${pick(rng, BIZ_PREFIX)} ${pick(rng, BIZ_SUFFIX[businessType])}`;
    const region = weighted(rng, REGIONS, (r) => r.weight);
    const { lat, lng } = placeNear(rng, region);
    const jobType: JobType = weighted(rng, ["full", "part", "temp"] as JobType[], (t) =>
      t === "full" ? 5 : t === "part" ? 2 : category === "daily_labour" ? 6 : 2,
    );
    let [startTime, endTime] = pick(rng, JOB_TIMES[jobType]);
    if (category === "security" && rng() < 0.5) [startTime, endTime] = ["20:00", "08:00"];
    const openings = rng() < 0.65 ? 1 : rng() < 0.7 ? 2 : Math.ceil(between(rng, 3, 8));
    out.push({
      kind: "job",
      id: `j${i + 1}`,
      employerId: `e${i + 1}`,
      employerName,
      businessName,
      businessType,
      employerVerified: rng() < 0.55,
      employerRating: Math.round(between(rng, 3.3, 5) * 10) / 10,
      employerReviews: Math.floor(Math.pow(rng(), 1.6) * 40),
      category,
      openings,
      filled: 0,
      descKey: Math.floor(rng() * 4),
      hasVideo: rng() < 0.3,
      jobType,
      shifts: shiftsFor(startTime, endTime),
      startTime,
      endTime,
      pay: makePay(rng, category, between(rng, 1, 8), jobType),
      startWhen: startRoll(rng),
      regionId: region.id,
      lat,
      lng,
      status: statusRoll(rng),
      createdAt: createdRoll(rng, now),
      state: "active",
    });
  }
  return out;
}

/** Mock work history and reviews, generated on demand per worker. */
export function workerExtras(worker: Worker) {
  const rng = mulberry32(hash(worker.id));
  const history = Array.from({ length: Math.min(3, 1 + Math.floor(worker.years / 4)) }, () => ({
    category: pick(rng, worker.categories),
    businessType: pick(rng, BUSINESS_TYPES.filter((b) => b !== "household")),
    years: Math.max(1, Math.round(between(rng, 1, Math.max(1.5, worker.years / 2)))),
  }));
  const reviews = Array.from({ length: Math.min(3, worker.reviews) }, () => ({
    by: `${pick(rng, [...MALE, ...FEMALE])} ${pick(rng, SURNAMES)}`,
    stars: Math.max(3, Math.min(5, Math.round(worker.rating + between(rng, -0.8, 0.6)))),
    textKey: Math.floor(rng() * 5),
    daysAgo: Math.floor(between(rng, 3, 200)),
  }));
  return { history, reviews };
}

export function jobExtras(job: Job) {
  const rng = mulberry32(hash(job.id));
  const reviews = Array.from({ length: Math.min(2, job.employerReviews) }, () => ({
    by: `${pick(rng, [...MALE, ...FEMALE])} ${pick(rng, SURNAMES)}`,
    stars: Math.max(3, Math.min(5, Math.round(job.employerRating + between(rng, -0.8, 0.6)))),
    textKey: Math.floor(rng() * 4),
    daysAgo: Math.floor(between(rng, 3, 200)),
  }));
  return { reviews };
}

export function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
