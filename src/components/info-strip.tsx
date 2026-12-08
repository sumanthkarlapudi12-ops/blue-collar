"use client";

// A live strip under the app header: what is available near the logged-in user right now.
// Employers see workers; workers see jobs. Each pill jumps to Home with the matching filter.

import clsx from "clsx";
import { usePathname, useRouter } from "next/navigation";
import { useMemo } from "react";
import { toPerDay } from "@/lib/catalog";
import { DEFAULT_FILTERS, computeMatches, useFilters, type Filters } from "@/lib/match";
import { useSession, useStore } from "@/lib/store";
import type { Job, Worker } from "@/lib/types";
import { areaName, catName, isNewToday, payLabel, useT, useWorld } from "@/lib/world";
import { LoopIcon, type AnimatedIcon } from "./animated";
import { BriefcaseBusinessIcon } from "./icons/briefcase-business";
import { FlameIcon } from "./icons/flame";
import { IndianRupeeIcon } from "./icons/indian-rupee";
import { SparklesIcon } from "./icons/sparkles";
import { TrendingUpIcon } from "./icons/trending-up";
import { UserCheckIcon } from "./icons/user-check";
import { UsersIcon } from "./icons/users";
import { ZapIcon } from "./icons/zap";

interface Item {
  key: string;
  icon: AnimatedIcon;
  text: string;
  tone?: "online";
  /** Filters to apply on Home when tapped; `null` just opens the page in `href`. */
  patch?: Partial<Filters> | null;
  href?: string;
}

export function InfoStrip() {
  const t = useT();
  const account = useSession();
  const world = useWorld();
  const { jobs } = useStore();
  const router = useRouter();
  const pathname = usePathname();
  const [filters, setFilters] = useFilters(account?.id ?? null);
  const radius = filters.radius;

  const activeJob = useMemo(
    () => (account?.role === "employer" ? jobs.find((j) => j.id === account.activeJobId && j.state !== "closed") ?? null : null),
    [account, jobs],
  );

  // What's around at the user's chosen distance, before any extra filters.
  const matches = useMemo(
    () => (account ? computeMatches(world, account, activeJob, { ...DEFAULT_FILTERS, radius }) : null),
    [world, account, activeJob, radius],
  );

  const items = useMemo<Item[]>(() => {
    if (!account || !matches) return [];
    const isEmployer = account.role === "employer";
    const inRange = matches.inRange.map((s) => s.item);
    const verified = inRange.filter((i) => (i.kind === "worker" ? (i as Worker).verified : (i as Job).employerVerified)).length;
    const newToday = inRange.filter((i) => isNewToday(i.createdAt)).length;
    const top = matches.topAreas[0];

    const list: Item[] = [
      {
        key: "count",
        icon: isEmployer ? UsersIcon : BriefcaseBusinessIcon,
        text: t(isEmployer ? "home.resultsWorkers" : "home.resultsJobs", { n: inRange.length, km: radius }),
        patch: {},
      },
      { key: "online", icon: ZapIcon, tone: "online", text: t("home.onlineNow", { n: matches.onlineInRange }), patch: { status: ["online"] } },
      { key: "new", icon: SparklesIcon, text: t("strip.newToday", { n: newToday }), patch: { newOnly: true } },
    ];

    if (!isEmployer) {
      const best = (inRange as Job[]).reduce<Job | null>(
        (b, j) => (!b || toPerDay(j.pay.amount, j.pay.unit) > toPerDay(b.pay.amount, b.pay.unit) ? j : b),
        null,
      );
      if (best) list.push({ key: "pay", icon: IndianRupeeIcon, text: t("strip.bestPay", { pay: payLabel(t, best.pay) }), patch: {} });
    }
    if (isEmployer && activeJob) {
      list.push({
        key: "hired",
        icon: BriefcaseBusinessIcon,
        text: t("strip.hired", { role: catName(t, activeJob.category), filled: activeJob.filled, total: activeJob.openings }),
        patch: null,
        href: "/my-jobs",
      });
    }
    list.push({ key: "verified", icon: UserCheckIcon, text: t("strip.verified", { n: verified }), patch: { verifiedOnly: true } });
    if (top) list.push({ key: "area", icon: FlameIcon, text: t("strip.mostIn", { area: areaName(t, top.regionId) }), patch: null, href: "/home" });
    if (matches.nextStep) {
      list.push({
        key: "more",
        icon: TrendingUpIcon,
        text: t("strip.moreWithin", { n: matches.nextStep.extra, km: matches.nextStep.km }),
        patch: { radius: matches.nextStep.km },
      });
    }
    return list;
  }, [account, matches, activeJob, radius, t]);

  if (!account || !items.length) return null;

  const go = (item: Item) => {
    if (item.patch) setFilters(item.patch);
    const href = item.href ?? "/home";
    if (pathname !== href) router.push(href);
  };

  // One icon plays at a time, left to right, then the wave repeats.
  const step = 1600;
  const cycle = Math.max(items.length * step, 9000);

  return (
    <section
      aria-label={t("strip.label")}
      className="relative shrink-0 border-b border-border bg-card/55 backdrop-blur-md"
    >
      <div className="scrollbar-none flex items-center gap-2 overflow-x-auto px-3 py-2 [mask-image:linear-gradient(90deg,#000_92%,transparent)] sm:px-5">
        <span className="bg-hero inline-flex h-8 shrink-0 items-center gap-2 rounded-full px-3 text-xs font-bold tracking-wide text-white uppercase shadow-glow">
          <span className="relative flex size-2">
            <span className="bc-ping absolute inline-flex size-full rounded-full bg-white/80" />
            <span className="relative inline-flex size-2 rounded-full bg-white" />
          </span>
          {t("strip.live")}
        </span>
        {items.map((item, i) => (
          <button
            key={item.key}
            type="button"
            onClick={() => go(item)}
            className="group inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-border bg-card pr-3 pl-1 text-[13px] font-semibold whitespace-nowrap text-text transition-[border-color,box-shadow,transform] outline-none hover:-translate-y-px hover:border-primary/40 hover:shadow-glow focus-visible:ring-3 focus-visible:ring-primary/40"
          >
            <span
              className={clsx(
                "flex size-6 items-center justify-center rounded-full",
                item.tone === "online" ? "bg-online/12 text-online" : "bg-primary-soft text-primary",
              )}
            >
              <LoopIcon icon={item.icon} size={14} every={cycle} delay={800 + i * step} />
            </span>
            {item.text}
          </button>
        ))}
      </div>
    </section>
  );
}
