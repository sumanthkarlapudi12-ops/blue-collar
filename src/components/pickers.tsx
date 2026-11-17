"use client";

import { Camera, CirclePlay, ImagePlus, Minus, Plus, X } from "lucide-react";
import { useRef, useState } from "react";
import { PAY_UNITS, SHIFTS, type PayUnit, type Shift } from "@/lib/catalog";
import { imageToDataUrl } from "@/lib/image";
import type { StartWhen } from "@/lib/types";
import { useT } from "@/lib/world";
import { Button, Chip, Field, TextInput } from "./ui";

export const SHIFT_DEFAULT_TIMES: Record<Shift, [string, string]> = {
  morning: ["06:00", "12:00"],
  afternoon: ["12:00", "17:00"],
  evening: ["17:00", "21:00"],
  night: ["21:00", "06:00"],
};

export function timesForShifts(shifts: Shift[]): [string, string] {
  const ordered = SHIFTS.filter((s) => shifts.includes(s));
  if (!ordered.length) return ["09:00", "18:00"];
  return [SHIFT_DEFAULT_TIMES[ordered[0]][0], SHIFT_DEFAULT_TIMES[ordered[ordered.length - 1]][1]];
}

export function ShiftPicker({
  shifts,
  onShifts,
  start,
  end,
  onTimes,
}: {
  shifts: Shift[];
  onShifts: (s: Shift[]) => void;
  start: string;
  end: string;
  onTimes: (start: string, end: string) => void;
}) {
  const t = useT();
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {SHIFTS.map((s) => {
          const selected = shifts.includes(s);
          return (
            <Chip
              key={s}
              selected={selected}
              className="justify-center"
              onClick={() => {
                const next = selected ? shifts.filter((x) => x !== s) : [...shifts, s];
                onShifts(next);
                const [a, b] = timesForShifts(next);
                onTimes(a, b);
              }}
            >
              {t(`shift.${s}`)}
            </Chip>
          );
        })}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label={t("job.from")}>
          <TextInput type="time" value={start} onChange={(e) => onTimes(e.target.value, end)} />
        </Field>
        <Field label={t("job.to")}>
          <TextInput type="time" value={end} onChange={(e) => onTimes(start, e.target.value)} />
        </Field>
      </div>
    </div>
  );
}

export function PayInput({
  amount,
  unit,
  units = PAY_UNITS,
  onChange,
}: {
  amount: number | "";
  unit: PayUnit;
  units?: readonly PayUnit[];
  onChange: (amount: number | "", unit: PayUnit) => void;
}) {
  const t = useT();
  return (
    <div className="space-y-3">
      <div className="flex">
        <span className="flex h-12 items-center rounded-l-xl border border-r-0 border-border bg-bg px-3.5 text-lg font-semibold text-muted">
          ₹
        </span>
        <TextInput
          inputMode="numeric"
          aria-label={t("job.payAmount")}
          placeholder="0"
          value={amount === "" ? "" : String(amount)}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "").slice(0, 7);
            onChange(v ? Number(v) : "", unit);
          }}
          className="rounded-l-none text-lg"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {units.map((u) => (
          <Chip key={u} selected={unit === u} onClick={() => onChange(amount, u)}>
            {t(`unit.${u}`)}
          </Chip>
        ))}
      </div>
    </div>
  );
}

export function StartPicker({ value, onChange }: { value: StartWhen; onChange: (v: StartWhen) => void }) {
  const t = useT();
  const opts: { id: StartWhen; label: string }[] = [
    { id: "today", label: t("common.today") },
    { id: "week", label: t("common.thisWeek") },
    { id: "later", label: t("common.later") },
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {opts.map((o) => (
        <Chip key={o.id} selected={value === o.id} onClick={() => onChange(o.id)}>
          {o.label}
        </Chip>
      ))}
    </div>
  );
}

export function Counter({ value, onChange, min = 1, max = 20, label }: { value: number; onChange: (n: number) => void; min?: number; max?: number; label: string }) {
  return (
    <div className="flex items-center gap-3" role="group" aria-label={label}>
      <button
        type="button"
        aria-label="-"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className="flex size-12 items-center justify-center rounded-xl border border-border bg-card disabled:opacity-40"
      >
        <Minus className="size-5" />
      </button>
      <span className="w-10 text-center text-2xl font-bold" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        aria-label="+"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className="flex size-12 items-center justify-center rounded-xl border border-border bg-card disabled:opacity-40"
      >
        <Plus className="size-5" />
      </button>
    </div>
  );
}

export function PhotoPicker({
  label,
  onPicked,
  capture,
}: {
  label: string;
  onPicked: (dataUrl: string) => void;
  capture?: "user" | "environment";
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        capture={capture}
        className="sr-only"
        aria-label={label}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          setBusy(true);
          try {
            onPicked(await imageToDataUrl(f));
          } finally {
            setBusy(false);
            e.target.value = "";
          }
        }}
      />
      <Button variant="secondary" size="lg" className="w-full" disabled={busy} onClick={() => ref.current?.click()}>
        {capture === "user" ? <Camera className="size-5 text-primary" /> : <ImagePlus className="size-5 text-primary" />}
        {label}
      </Button>
    </>
  );
}

export function VideoPicker({
  label,
  fileName,
  onPicked,
  onRemove,
}: {
  label: string;
  fileName?: string;
  onPicked: (name: string) => void;
  onRemove: () => void;
}) {
  const t = useT();
  const ref = useRef<HTMLInputElement>(null);
  if (fileName) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
        <CirclePlay className="size-6 text-primary" aria-hidden />
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{t("job.videoAdded", { name: fileName })}</span>
        <button onClick={onRemove} aria-label={t("common.remove")} className="flex size-9 items-center justify-center rounded-full hover:bg-bg">
          <X className="size-4" />
        </button>
      </div>
    );
  }
  return (
    <>
      <input
        ref={ref}
        type="file"
        accept="video/*"
        className="sr-only"
        aria-label={label}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onPicked(f.name);
          e.target.value = "";
        }}
      />
      <Button variant="secondary" className="w-full" onClick={() => ref.current?.click()}>
        <CirclePlay className="size-5 text-primary" />
        {label}
      </Button>
    </>
  );
}
