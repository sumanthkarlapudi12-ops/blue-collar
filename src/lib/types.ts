import type {
  BusinessType,
  CategoryId,
  JobType,
  PayUnit,
  Shift,
  SpokenLanguage,
} from "./catalog";

export type Role = "employer" | "employee";
export type Lang = "en" | "hi" | "te";
export type OnlineStatus = "online" | "away" | "offline";
export type StartWhen = "today" | "week" | "later";

export interface Pay {
  amount: number;
  unit: PayUnit;
}

export interface Worker {
  kind: "worker";
  id: string;
  name: string;
  gender: "f" | "m";
  categories: CategoryId[];
  regionId: string;
  lat: number;
  lng: number;
  years: number;
  pay: Pay;
  negotiable: boolean;
  status: OnlineStatus;
  startWhen: StartWhen;
  shifts: Shift[];
  startTime: string;
  endTime: string;
  languages: SpokenLanguage[];
  verified: boolean;
  rating: number;
  reviews: number;
  jobsDone: number;
  createdAt: number;
  hasVideo: boolean;
  /** Index of a translated "about" template (mock users) — or free text for real users. */
  aboutKey?: number;
  about?: string;
  photo?: string;
  avatarSeed: string;
  /** Set when this worker was created by an account in this browser. */
  accountId?: string;
}

export interface Job {
  kind: "job";
  id: string;
  employerId: string;
  employerName: string;
  businessName: string;
  businessType: BusinessType;
  employerVerified: boolean;
  employerRating: number;
  employerReviews: number;
  category: CategoryId;
  openings: number;
  filled: number;
  descKey?: number;
  description?: string;
  hasVideo: boolean;
  jobType: JobType;
  shifts: Shift[];
  startTime: string;
  endTime: string;
  pay: Pay;
  startWhen: StartWhen;
  startDate?: string;
  regionId: string;
  lat: number;
  lng: number;
  /** Employer's online status. */
  status: OnlineStatus;
  createdAt: number;
  photo?: string;
  state: "active" | "filled" | "closed";
  accountId?: string;
}

export type Profile = Worker | Job;

export interface EmployeeProfile {
  photo?: string;
  avatarSeed: string;
  about: string;
  years: number;
  hasVideo: boolean;
  videoName?: string;
  shifts: Shift[];
  startTime: string;
  endTime: string;
  pay: Pay;
  negotiable: boolean;
  startWhen: StartWhen;
  languages: SpokenLanguage[];
}

export interface Account {
  id: string;
  role: Role;
  name: string;
  phone: string;
  mpin: string;
  createdAt: number;
  searchingSince: number;
  regionId: string;
  lat: number;
  lng: number;
  idVerified: boolean;
  // Employer
  employerType?: "business" | "household";
  businessName?: string;
  businessType?: BusinessType;
  businessSub?: string;
  activeJobId?: string;
  // Employee
  categories?: CategoryId[];
  profile?: EmployeeProfile;
  available?: boolean;
  hiredAt?: number;
}

export type CandidateStatus = "pending" | "hired" | "rejected";

export interface Candidate {
  jobId: string;
  workerId: string;
  status: CandidateStatus;
  rating?: number;
  note?: string;
  updatedAt: number;
}

export type ApplicationStatus = "interested" | "talking" | "hired" | "declined";

export interface Application {
  jobId: string;
  status: ApplicationStatus;
  rating?: number;
  updatedAt: number;
}

export interface ChatMessage {
  from: "me" | "them";
  text: string;
  /** Translation key for canned replies so they follow the language switch. */
  key?: string;
  at: number;
}

export interface AccountData {
  saved: string[];
  conversations: Record<string, ChatMessage[]>;
  callbacks: string[];
  bgChecks: string[];
  candidates: Record<string, Candidate>;
  applications: Record<string, Application>;
}
