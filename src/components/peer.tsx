"use client";

import type { Profile } from "@/lib/types";
import type { T } from "@/lib/i18n";
import { catName, jobOwnerLabel } from "@/lib/world";
import { JobImage, Portrait } from "./visuals";

/** Display name for the other side of a conversation or call. */
export function peerName(t: T, p: Profile) {
  return p.kind === "worker" ? p.name : jobOwnerLabel(t, p);
}

export function peerSubtitle(t: T, p: Profile) {
  return p.kind === "worker" ? catName(t, p.categories[0]) : catName(t, p.category);
}

export function PeerAvatar({ p, className, rounded = "rounded-full" }: { p: Profile; className?: string; rounded?: string }) {
  return p.kind === "worker" ? (
    <Portrait worker={p} className={className} rounded={rounded} />
  ) : (
    <JobImage job={p} className={className} rounded={rounded} />
  );
}
