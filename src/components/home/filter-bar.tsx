"use client";

import clsx from "clsx";
import { Check, ChevronDown, SlidersHorizontal } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  CATEGORY_IDS,
  EXPERIENCE_BANDS,
  JOB_TYPES,
  RADIUS_STEPS,
  SHIFTS,
  SPOKEN_LANGUAGES,
  type CategoryId,
} from "@/lib/catalog";
import { countMoreFilters, PAY_BANDS, type Filters, type Matches, type PayBand } from "@/lib/match";
import type { OnlineStatus, Role, StartWhen } from "@/lib/types";
import { catName, useT } from "@/lib/world";
import { Button, Chip, Sheet, StatusDot, Toggle } from "../ui";

function useClickOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    const k = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("mousedown", h);
    document.addEventListener("keydown", k);
    return () => {
      document.removeEventListener("mousedown", h);
      document.removeEventListener("keydown", k);
    };
  }, [open, close]);
  return ref;
}

/** A filter button with a popover on desktop and a bottom sheet on phones. */
function FilterMenu({ label, value, active, children }: { label: string; value: string; active: boolean; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const ref = useClickOutside(open, close);
  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((o) => !o)}
        className={clsx(
          "flex h-10 items-center gap-1.5 rounded-xl border px-3 text-sm whitespace-nowrap",
          active ? "border-primary bg-primary-soft text-primary" : "border-border bg-card text-text hover:bg-bg",
        )}
      >
        <span className="text-muted">{label}:</span>
        <span className="max-w-40 truncate font-semibold">{value}</span>
        <ChevronDown className="size-4" aria-hidden />
      </button>
      {open && (
        <>
          <button aria-hidden tabIndex={-1} className="fixed inset-0 z-40 bg-black/30 sm:hidden" onClick={close} />
          <div
            role="dialog"
            aria-label={label}
            className="fixed inset-x-0 bottom-0 z-50 max-h-[75vh] overflow-y-auto rounded-t-3xl border border-border bg-card p-3 shadow-2xl sm:absolute sm:inset-x-auto sm:bottom-auto sm:top-full sm:left-0 sm:mt-2 sm:max-h-[70vh] sm:w-72 sm:rounded-2xl"
          >
            {children(close)}
          </div>
        </>
      )}
    </div>
  );
}

function Option({ selected, onClick, children, multi }: { selected: boolean; onClick: () => void; children: ReactNode; multi?: boolean }) {
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={selected}
      onClick={onClick}
      className={clsx(
        "flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[15px]",
        selected ? "bg-primary-soft font-semibold text-primary" : "hover:bg-bg",
      )}
    >
      <span
        className={clsx(
          "flex size-5 shrink-0 items-center justify-center border-2",
          multi ? "rounded-md" : "rounded-full",
          selected ? "border-primary bg-primary text-white" : "border-border",
        )}
      >
        {selected && <Check className="size-3.5" strokeWidth={3} />}
      </span>
      {children}
    </button>
  );
}

function toggle<T>(list: T[], v: T) {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

export function payBandLabel(t: ReturnType<typeof useT>, b: PayBand) {
  switch (b) {
    case "lt500":
      return t("filter.payUpTo", { n: 500 });
    case "500to800":
      return t("filter.payBetween", { a: 500, b: 800 });
    case "800to1200":
      return t("filter.payBetween", { a: 800, b: "1,200" });
    case "gt1200":
      return t("filter.payAbove", { n: "1,200" });
    default:
      return t("filter.anyPay");
  }
}

export function FilterBar({
  role,
  filters,
  setFilters,
  reset,
  matches,
  activeCount,
}: {
  role: Role;
  filters: Filters;
  setFilters: (p: Partial<Filters>) => void;
  reset: () => void;
  matches: Matches;
  activeCount: number;
}) {
  const t = useT();
  const [moreOpen, setMoreOpen] = useState(false);
  const defaultTrades = matches.usingDefaultTrades ? matches.trades : [];
  const tradeLabel = matches.usingDefaultTrades
    ? defaultTrades.length === 1
      ? catName(t, defaultTrades[0])
      : role === "employee"
        ? t("filter.myTrades")
        : defaultTrades.map((c) => catName(t, c)).join(", ")
    : filters.trades.length === CATEGORY_IDS.length
      ? t("filter.anyTrade")
      : filters.trades.length === 1
        ? catName(t, filters.trades[0])
        : t("filter.selected", { n: filters.trades.length });
  const statusLabel = filters.status.length ? filters.status.map((s) => t(`status.${s}`)).join(", ") : t("filter.anyStatus");
  const moreCount = countMoreFilters(filters);

  return (
    <>
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible">
        <FilterMenu label={t("filter.trade")} value={tradeLabel} active={!matches.usingDefaultTrades}>
          {() => (
            <div>
              <Option selected={matches.usingDefaultTrades} onClick={() => setFilters({ trades: [] })}>
                {role === "employee" ? t("filter.myTrades") : defaultTrades.length ? defaultTrades.map((c) => catName(t, c)).join(", ") : t("filter.anyTrade")}
              </Option>
              <Option selected={filters.trades.length === CATEGORY_IDS.length} onClick={() => setFilters({ trades: [...CATEGORY_IDS] })}>
                {t("filter.anyTrade")}
              </Option>
              <div className="my-2 border-t border-border" />
              {CATEGORY_IDS.map((c: CategoryId) => (
                <Option
                  key={c}
                  multi
                  selected={!matches.usingDefaultTrades && filters.trades.includes(c) && filters.trades.length !== CATEGORY_IDS.length}
                  onClick={() => {
                    const base = matches.usingDefaultTrades || filters.trades.length === CATEGORY_IDS.length ? [] : filters.trades;
                    setFilters({ trades: toggle(base, c) });
                  }}
                >
                  {catName(t, c)}
                </Option>
              ))}
            </div>
          )}
        </FilterMenu>
        <FilterMenu label={t("filter.distance")} value={t("common.km", { n: filters.radius })} active={false}>
          {(close) =>
            RADIUS_STEPS.map((km) => (
              <Option
                key={km}
                selected={filters.radius === km}
                onClick={() => {
                  setFilters({ radius: km });
                  close();
                }}
              >
                <span className="flex-1">{t("home.withinKm", { n: km })}</span>
                <span className="text-sm text-muted tabular-nums">{matches.radiusCounts.find((r) => r.km === km)?.count}</span>
              </Option>
            ))
          }
        </FilterMenu>
        <FilterMenu label={t("filter.status")} value={statusLabel} active={filters.status.length > 0}>
          {() => (
            <div>
              <Option selected={!filters.status.length} onClick={() => setFilters({ status: [] })}>
                {t("filter.anyStatus")}
              </Option>
              {(["online", "away", "offline"] as OnlineStatus[]).map((s) => (
                <Option key={s} multi selected={filters.status.includes(s)} onClick={() => setFilters({ status: toggle(filters.status, s) })}>
                  <StatusDot status={s} />
                  <span>
                    <span className="block">{t(`status.${s}`)}</span>
                    <span className="block text-xs font-normal text-muted">{t(`status.${s}Hint` as never)}</span>
                  </span>
                </Option>
              ))}
            </div>
          )}
        </FilterMenu>
        <FilterMenu label={t("filter.pay")} value={payBandLabel(t, filters.pay)} active={filters.pay !== "any"}>
          {(close) => (
            <div>
              {PAY_BANDS.map((b) => (
                <Option
                  key={b}
                  selected={filters.pay === b}
                  onClick={() => {
                    setFilters({ pay: b });
                    close();
                  }}
                >
                  {payBandLabel(t, b)}
                </Option>
              ))}
              <p className="mt-2 px-3 text-xs text-muted">{t("filter.payNote")}</p>
            </div>
          )}
        </FilterMenu>
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className={clsx(
            "flex h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-sm font-semibold whitespace-nowrap",
            moreCount ? "border-primary bg-primary-soft text-primary" : "border-border bg-card hover:bg-bg",
          )}
        >
          <SlidersHorizontal className="size-4" aria-hidden />
          {t("filter.more")}
          {moreCount > 0 && <span className="rounded-full bg-primary px-1.5 text-xs text-white">{moreCount}</span>}
        </button>
        {activeCount > 0 && (
          <button type="button" onClick={reset} className="h-10 shrink-0 px-2 text-sm font-semibold whitespace-nowrap text-primary hover:underline">
            {t("common.clearAll")}
          </button>
        )}
      </div>

      <Sheet
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        title={t("filter.more")}
        widthClass="sm:max-w-md"
        footer={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={reset}>
              {t("common.clearAll")}
            </Button>
            <Button className="flex-1" onClick={() => setMoreOpen(false)}>
              {t("filter.show", { n: matches.inRange.length })}
            </Button>
          </div>
        }
      >
        <div className="space-y-6 p-4">
          <Section title={role === "employee" ? t("detail.start") : t("filter.start")}>
            {(["today", "week", "later"] as StartWhen[]).map((s) => (
              <Chip key={s} selected={filters.start.includes(s)} onClick={() => setFilters({ start: toggle(filters.start, s) })}>
                {s === "today" ? t("common.today") : s === "week" ? t("common.thisWeek") : t("common.later")}
              </Chip>
            ))}
          </Section>
          {role === "employer" ? (
            <>
              <Section title={t("filter.experience")}>
                {EXPERIENCE_BANDS.map((b) => (
                  <Chip key={b} selected={filters.experience.includes(b)} onClick={() => setFilters({ experience: toggle(filters.experience, b) })}>
                    {t(`exp.${b}`)}
                  </Chip>
                ))}
              </Section>
              <Section title={t("filter.languages")}>
                {SPOKEN_LANGUAGES.map((l) => (
                  <Chip key={l} selected={filters.languages.includes(l)} onClick={() => setFilters({ languages: toggle(filters.languages, l) })}>
                    {t(`lang.${l}`)}
                  </Chip>
                ))}
              </Section>
            </>
          ) : (
            <Section title={t("filter.jobType")}>
              {JOB_TYPES.map((j) => (
                <Chip key={j} selected={filters.jobTypes.includes(j)} onClick={() => setFilters({ jobTypes: toggle(filters.jobTypes, j) })}>
                  {t(`jobType.${j}`)}
                </Chip>
              ))}
            </Section>
          )}
          <Section title={t("filter.timings")}>
            {SHIFTS.map((s) => (
              <Chip key={s} selected={filters.shifts.includes(s)} onClick={() => setFilters({ shifts: toggle(filters.shifts, s) })}>
                {t(`shift.${s}`)}
              </Chip>
            ))}
          </Section>
          <div className="space-y-1 rounded-2xl border border-border">
            <ToggleRow
              label={role === "employer" ? t("filter.verifiedOnly") : t("filter.verifiedEmployers")}
              checked={filters.verifiedOnly}
              onChange={(v) => setFilters({ verifiedOnly: v })}
            />
            <ToggleRow label={t("filter.rating4")} checked={filters.rating4} onChange={(v) => setFilters({ rating4: v })} />
            <ToggleRow label={t("filter.newOnly")} checked={filters.newOnly} onChange={(v) => setFilters({ newOnly: v })} />
          </div>
        </div>
      </Sheet>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </section>
  );
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 last:border-0">
      <span className="text-[15px]">{label}</span>
      <Toggle checked={checked} onChange={onChange} label={label} />
    </div>
  );
}
