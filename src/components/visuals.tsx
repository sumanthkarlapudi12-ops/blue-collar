"use client";

import clsx from "clsx";
import {
  AirVent,
  BrickWall,
  Briefcase,
  BrushCleaning,
  Car,
  ChefHat,
  ConciergeBell,
  Droplets,
  Flame,
  Hammer,
  HardHat,
  Headset,
  HeartHandshake,
  Package,
  PaintRoller,
  Scissors,
  Shield,
  ShoppingBag,
  Sprout,
  Stethoscope,
  UtensilsCrossed,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useMemo } from "react";
import { CATEGORY_HUE, type CategoryId } from "@/lib/catalog";
import { avatarUri } from "@/lib/avatar";
import type { Job, Worker } from "@/lib/types";

export const CATEGORY_ICON: Record<CategoryId, LucideIcon> = {
  salesperson: ShoppingBag,
  store_helper: Package,
  driver: Car,
  housekeeper: BrushCleaning,
  cook: ChefHat,
  security: Shield,
  caretaker: HeartHandshake,
  nurse: Stethoscope,
  office_assistant: Briefcase,
  receptionist: Headset,
  electrician: Zap,
  plumber: Droplets,
  carpenter: Hammer,
  mason: BrickWall,
  painter: PaintRoller,
  welder: Flame,
  ac_technician: AirVent,
  mechanic: Wrench,
  daily_labour: HardHat,
  gardener: Sprout,
  hotel_staff: ConciergeBell,
  waiter: UtensilsCrossed,
  beautician: Scissors,
};

export function CategoryIcon({ id, className }: { id: CategoryId; className?: string }) {
  const Icon = CATEGORY_ICON[id];
  return <Icon className={className} aria-hidden />;
}

/** Worker portrait: uploaded photo, or a generated illustration on a soft background. */
export function Portrait({
  worker,
  className,
  rounded = "rounded-2xl",
}: {
  worker: Pick<Worker, "photo" | "avatarSeed" | "gender" | "categories" | "name">;
  className?: string;
  rounded?: string;
}) {
  const src = useMemo(
    () => worker.photo ?? avatarUri(worker.avatarSeed, worker.gender),
    [worker.photo, worker.avatarSeed, worker.gender],
  );
  const hue = CATEGORY_HUE[worker.categories[0]] ?? 220;
  return (
    <div
      className={clsx("relative overflow-hidden", rounded, className)}
      style={{ background: `linear-gradient(160deg, hsl(${hue} 70% 92%), hsl(${hue} 55% 82%))` }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={worker.name}
        className={clsx("size-full", worker.photo ? "object-cover" : "object-contain object-bottom pt-[6%]")}
        loading="lazy"
        decoding="async"
        draggable={false}
      />
    </div>
  );
}

/** Workplace image for a job: uploaded photo, or an illustrated placeholder by category. */
export function JobImage({ job, className, rounded = "rounded-2xl" }: { job: Pick<Job, "photo" | "category" | "id">; className?: string; rounded?: string }) {
  const hue = CATEGORY_HUE[job.category] ?? 220;
  if (job.photo) {
    return (
      <div className={clsx("relative overflow-hidden", rounded, className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={job.photo} alt="" className="size-full object-cover" loading="lazy" />
      </div>
    );
  }
  const Icon = CATEGORY_ICON[job.category];
  // Small deterministic variation so neighbouring tiles don't look identical.
  const v = job.id.split("").reduce((s, c) => s + c.charCodeAt(0), 0) % 5;
  return (
    <div
      className={clsx("relative flex items-center justify-center overflow-hidden", rounded, className)}
      style={{
        background: `linear-gradient(${135 + v * 20}deg, hsl(${hue} 65% ${52 + v * 3}%), hsl(${(hue + 30) % 360} 60% ${36 + v * 2}%))`,
      }}
      aria-hidden
    >
      <div className="absolute -top-6 -right-6 size-28 rounded-full bg-white/10" />
      <div className="absolute -bottom-10 -left-8 size-36 rounded-full bg-white/10" />
      <Icon className="relative size-[38%] text-white/90" strokeWidth={1.5} />
    </div>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={clsx("flex items-center gap-2", className)}>
      <span className="bg-brand relative flex size-9 items-center justify-center overflow-hidden rounded-xl text-white shadow-glow">
        <span className="absolute inset-0 bg-[linear-gradient(160deg,rgb(255_255_255/0.35),transparent_55%)]" aria-hidden />
        <HardHat className="relative size-5 drop-shadow-[0_1px_1px_rgb(0_0_0/0.25)]" aria-hidden />
      </span>
    </span>
  );
}
