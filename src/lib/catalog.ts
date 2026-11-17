// Static reference data: job categories, business types, regions.

export const CATEGORY_IDS = [
  "salesperson",
  "store_helper",
  "driver",
  "housekeeper",
  "cook",
  "security",
  "caretaker",
  "nurse",
  "office_assistant",
  "receptionist",
  "electrician",
  "plumber",
  "carpenter",
  "mason",
  "painter",
  "welder",
  "ac_technician",
  "mechanic",
  "daily_labour",
  "gardener",
  "hotel_staff",
  "waiter",
  "beautician",
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

/** Typical daily pay band (₹/day) used to generate mock data and suggest pay. */
export const CATEGORY_PAY: Record<CategoryId, [number, number]> = {
  salesperson: [450, 800],
  store_helper: [400, 650],
  driver: [600, 1100],
  housekeeper: [350, 650],
  cook: [500, 900],
  security: [450, 750],
  caretaker: [500, 900],
  nurse: [700, 1300],
  office_assistant: [400, 700],
  receptionist: [500, 850],
  electrician: [650, 1200],
  plumber: [600, 1100],
  carpenter: [650, 1150],
  mason: [700, 1200],
  painter: [550, 950],
  welder: [650, 1150],
  ac_technician: [700, 1300],
  mechanic: [600, 1100],
  daily_labour: [450, 700],
  gardener: [400, 700],
  hotel_staff: [450, 800],
  waiter: [400, 700],
  beautician: [500, 1000],
};

/** Hue for each category's placeholder workplace image. */
export const CATEGORY_HUE: Record<CategoryId, number> = {
  salesperson: 222,
  store_helper: 200,
  driver: 210,
  housekeeper: 170,
  cook: 25,
  security: 230,
  caretaker: 330,
  nurse: 350,
  office_assistant: 260,
  receptionist: 280,
  electrician: 45,
  plumber: 195,
  carpenter: 30,
  mason: 15,
  painter: 300,
  welder: 10,
  ac_technician: 190,
  mechanic: 215,
  daily_labour: 35,
  gardener: 130,
  hotel_staff: 265,
  waiter: 20,
  beautician: 320,
};

export const BUSINESS_TYPES = [
  "household",
  "retail_shop",
  "supermarket",
  "clothing_store",
  "hardware_store",
  "restaurant",
  "hotel",
  "salon",
  "hospital",
  "construction",
  "office",
  "petrol_station",
  "garage",
  "farm",
  "factory",
] as const;
export type BusinessType = (typeof BUSINESS_TYPES)[number];

/** Optional sub-categories (from the requirements sheet). */
export const BUSINESS_SUBTYPES: Partial<Record<BusinessType, string[]>> = {
  household: ["cleaning", "cooking", "laundry", "childcare", "eldercare"],
  construction: ["nmr", "plumbing_work", "carpentry_work", "electrical_work"],
  hospital: ["clinic", "nursing_home", "diagnostic"],
};

/** Roles a business type usually hires — used as the default search before a job is posted. */
export const BUSINESS_DEFAULT_ROLES: Record<BusinessType, CategoryId[]> = {
  household: ["housekeeper", "cook", "caretaker", "driver", "gardener"],
  retail_shop: ["salesperson", "store_helper"],
  supermarket: ["salesperson", "store_helper", "security"],
  clothing_store: ["salesperson", "store_helper"],
  hardware_store: ["salesperson", "store_helper", "driver"],
  restaurant: ["cook", "waiter", "housekeeper"],
  hotel: ["hotel_staff", "housekeeper", "cook", "security", "receptionist"],
  salon: ["beautician", "receptionist"],
  hospital: ["nurse", "caretaker", "housekeeper", "security", "receptionist"],
  construction: ["mason", "daily_labour", "carpenter", "plumber", "electrician", "painter", "welder"],
  office: ["office_assistant", "receptionist", "security", "driver"],
  petrol_station: ["store_helper", "security"],
  garage: ["mechanic", "welder", "ac_technician"],
  farm: ["daily_labour", "gardener", "driver"],
  factory: ["daily_labour", "welder", "electrician", "security"],
};

export type StateId = "telangana" | "andhra";

export interface Region {
  id: string;
  state: StateId;
  /** City the area belongs to (same as id for a whole town). */
  city: string;
  lat: number;
  lng: number;
  /** Relative share of mock users placed here. */
  weight: number;
  /** Spread of mock users around the centre, in km. */
  spreadKm: number;
}

export const REGIONS: Region[] = [
  // Hyderabad areas
  { id: "gachibowli", state: "telangana", city: "hyderabad", lat: 17.4401, lng: 78.3489, weight: 6, spreadKm: 2 },
  { id: "madhapur", state: "telangana", city: "hyderabad", lat: 17.4483, lng: 78.3915, weight: 6, spreadKm: 1.8 },
  { id: "kondapur", state: "telangana", city: "hyderabad", lat: 17.4699, lng: 78.3578, weight: 5, spreadKm: 1.8 },
  { id: "kukatpally", state: "telangana", city: "hyderabad", lat: 17.4948, lng: 78.3996, weight: 7, spreadKm: 2.2 },
  { id: "miyapur", state: "telangana", city: "hyderabad", lat: 17.4968, lng: 78.3614, weight: 5, spreadKm: 2 },
  { id: "ameerpet", state: "telangana", city: "hyderabad", lat: 17.4375, lng: 78.4482, weight: 5, spreadKm: 1.5 },
  { id: "begumpet", state: "telangana", city: "hyderabad", lat: 17.4447, lng: 78.4664, weight: 3, spreadKm: 1.5 },
  { id: "secunderabad", state: "telangana", city: "hyderabad", lat: 17.4399, lng: 78.4983, weight: 6, spreadKm: 2 },
  { id: "banjara_hills", state: "telangana", city: "hyderabad", lat: 17.4156, lng: 78.4347, weight: 3, spreadKm: 1.5 },
  { id: "jubilee_hills", state: "telangana", city: "hyderabad", lat: 17.4325, lng: 78.4073, weight: 3, spreadKm: 1.5 },
  { id: "mehdipatnam", state: "telangana", city: "hyderabad", lat: 17.3959, lng: 78.4312, weight: 4, spreadKm: 1.8 },
  { id: "charminar", state: "telangana", city: "hyderabad", lat: 17.3616, lng: 78.4747, weight: 5, spreadKm: 1.8 },
  { id: "dilsukhnagar", state: "telangana", city: "hyderabad", lat: 17.3688, lng: 78.5247, weight: 5, spreadKm: 1.8 },
  { id: "lb_nagar", state: "telangana", city: "hyderabad", lat: 17.3457, lng: 78.5522, weight: 4, spreadKm: 2 },
  { id: "uppal", state: "telangana", city: "hyderabad", lat: 17.4058, lng: 78.5591, weight: 4, spreadKm: 2 },
  { id: "kompally", state: "telangana", city: "hyderabad", lat: 17.5357, lng: 78.4835, weight: 3, spreadKm: 2 },
  { id: "manikonda", state: "telangana", city: "hyderabad", lat: 17.405, lng: 78.38, weight: 3, spreadKm: 1.5 },
  { id: "shamshabad", state: "telangana", city: "hyderabad", lat: 17.2403, lng: 78.4294, weight: 2, spreadKm: 3 },
  // Other Telangana towns
  { id: "warangal", state: "telangana", city: "warangal", lat: 17.9689, lng: 79.5941, weight: 4, spreadKm: 4 },
  { id: "karimnagar", state: "telangana", city: "karimnagar", lat: 18.4386, lng: 79.1288, weight: 2, spreadKm: 3 },
  { id: "nizamabad", state: "telangana", city: "nizamabad", lat: 18.6725, lng: 78.0941, weight: 2, spreadKm: 3 },
  { id: "khammam", state: "telangana", city: "khammam", lat: 17.2473, lng: 80.1514, weight: 2, spreadKm: 3 },
  { id: "sangareddy", state: "telangana", city: "sangareddy", lat: 17.614, lng: 78.0816, weight: 1, spreadKm: 3 },
  // Andhra Pradesh
  { id: "visakhapatnam", state: "andhra", city: "visakhapatnam", lat: 17.6868, lng: 83.2185, weight: 6, spreadKm: 5 },
  { id: "vijayawada", state: "andhra", city: "vijayawada", lat: 16.5062, lng: 80.648, weight: 5, spreadKm: 4 },
  { id: "guntur", state: "andhra", city: "guntur", lat: 16.3067, lng: 80.4365, weight: 3, spreadKm: 3 },
  { id: "tirupati", state: "andhra", city: "tirupati", lat: 13.6288, lng: 79.4192, weight: 3, spreadKm: 3 },
  { id: "nellore", state: "andhra", city: "nellore", lat: 14.4426, lng: 79.9865, weight: 2, spreadKm: 3 },
  { id: "kurnool", state: "andhra", city: "kurnool", lat: 15.8281, lng: 78.0373, weight: 2, spreadKm: 3 },
  { id: "rajahmundry", state: "andhra", city: "rajahmundry", lat: 17.0005, lng: 81.804, weight: 2, spreadKm: 3 },
  { id: "kakinada", state: "andhra", city: "kakinada", lat: 16.9891, lng: 82.2475, weight: 1, spreadKm: 3 },
];

export const REGION_BY_ID: Record<string, Region> = Object.fromEntries(
  REGIONS.map((r) => [r.id, r]),
);

export const RADIUS_STEPS = [5, 10, 25, 50] as const;

export const SPOKEN_LANGUAGES = ["telugu", "hindi", "english", "urdu", "tamil", "kannada"] as const;
export type SpokenLanguage = (typeof SPOKEN_LANGUAGES)[number];

export const SHIFTS = ["morning", "afternoon", "evening", "night"] as const;
export type Shift = (typeof SHIFTS)[number];

export const PAY_UNITS = ["hour", "day", "month", "job"] as const;
export type PayUnit = (typeof PAY_UNITS)[number];

/** Convert any pay to an approximate per-day figure for filtering and comparison. */
export function toPerDay(amount: number, unit: PayUnit): number {
  switch (unit) {
    case "hour":
      return amount * 8;
    case "month":
      return Math.round(amount / 26);
    case "job":
      return amount;
    default:
      return amount;
  }
}

export const EXPERIENCE_BANDS = ["lt1", "1to3", "3to5", "5to10", "10plus"] as const;
export type ExperienceBand = (typeof EXPERIENCE_BANDS)[number];

export function experienceBand(years: number): ExperienceBand {
  if (years < 1) return "lt1";
  if (years < 3) return "1to3";
  if (years < 5) return "3to5";
  if (years < 10) return "5to10";
  return "10plus";
}

export const JOB_TYPES = ["full", "part", "temp"] as const;
export type JobType = (typeof JOB_TYPES)[number];
