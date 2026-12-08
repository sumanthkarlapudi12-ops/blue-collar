"use client";

import clsx from "clsx";
import { ArrowLeft, LocateFixed, MapPin, Search } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { REGIONS, REGION_BY_ID } from "@/lib/catalog";
import { actions } from "@/lib/store";
import { areaWithCity, nearestRegion, useT } from "@/lib/world";
import { Button, DigitInput, Field, TextInput } from "./ui";

export const DEMO_OTP = "123456";

export function isValidPhone(p: string) {
  return /^[6-9]\d{9}$/.test(p);
}

export function formatPhone(p: string) {
  return p.length === 10 ? `${p.slice(0, 5)} ${p.slice(5)}` : p;
}

export function StepHeader({
  step,
  total,
  onBack,
  title,
  subtitle,
}: {
  step?: number;
  total?: number;
  onBack?: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
}) {
  const t = useT();
  return (
    <div className="mb-6">
      <div className="mb-4 flex items-center gap-3">
        {onBack && (
          <button
            onClick={onBack}
            aria-label={t("common.back")}
            className="flex size-10 items-center justify-center rounded-full border border-border bg-card hover:bg-bg"
          >
            <ArrowLeft className="size-5" />
          </button>
        )}
        {step && total && (
          <div className="flex-1">
            <div className="text-sm font-medium text-muted">{t("register.step", { n: step, total })}</div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-border">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(step / total) * 100}%` }} />
            </div>
          </div>
        )}
      </div>
      <h1 className="text-2xl font-bold text-text sm:text-[28px]">{title}</h1>
      {subtitle && <p className="mt-2 text-base text-muted">{subtitle}</p>}
    </div>
  );
}

export function PhoneInput({ value, onChange, error }: { value: string; onChange: (v: string) => void; error?: string }) {
  const t = useT();
  return (
    <Field label={t("auth.phone")} error={error}>
      <div className="flex">
        <span className="flex h-12 items-center rounded-l-xl border border-r-0 border-border bg-bg px-3 font-semibold text-muted">
          +91
        </span>
        <TextInput
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder={t("auth.phonePlaceholder")}
          aria-label={t("auth.phone")}
          value={formatPhone(value)}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 10))}
          className="rounded-l-none text-lg tracking-wide"
        />
      </div>
    </Field>
  );
}

/** OTP entry with resend timer and attempt limit. Accepts the fixed demo code. */
export function OtpStep({ phone, onVerified, onChangeNumber }: { phone: string; onVerified: () => void; onChangeNumber: () => void }) {
  const t = useT();
  const [code, setCode] = useState("");
  const [tries, setTries] = useState(5);
  const [error, setError] = useState<string | null>(null);
  const [wait, setWait] = useState(30);

  useEffect(() => {
    if (wait <= 0) return;
    const id = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);

  const locked = tries <= 0;
  const verify = (value = code) => {
    if (locked) return;
    if (value === DEMO_OTP) {
      onVerified();
      return;
    }
    const left = tries - 1;
    setTries(left);
    setCode("");
    setError(left <= 0 ? t("auth.otpLocked") : t("auth.otpWrong", { n: left }));
  };

  return (
    <div className="space-y-5">
      <p className="text-base text-muted">
        {t("auth.otpSentTo", { phone: formatPhone(phone) })}{" "}
        <button onClick={onChangeNumber} className="font-semibold text-primary underline-offset-2 hover:underline">
          {t("auth.changeNumber")}
        </button>
      </p>
      <DigitInput
        length={6}
        value={code}
        label="OTP"
        autoFocus
        invalid={!!error}
        onChange={(v) => {
          setCode(v);
          setError(null);
          if (v.length === 6) verify(v);
        }}
      />
      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <div className="rounded-xl bg-accent-soft px-3 py-2 text-sm font-medium text-accent-strong">{t("auth.otpDemo")}</div>
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => verify()} disabled={code.length !== 6 || locked} className="flex-1">
          {t("auth.verify")}
        </Button>
        <Button
          variant="ghost"
          disabled={wait > 0}
          onClick={() => {
            setWait(30);
            setTries(5);
            setError(null);
            setCode("");
          }}
        >
          {wait > 0 ? t("auth.resendIn", { n: wait }) : t("auth.resend")}
        </Button>
      </div>
    </div>
  );
}

export function MpinSetup({ onDone }: { onDone: (mpin: string) => void }) {
  const t = useT();
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");
  const [error, setError] = useState<string | null>(null);
  const ready = first.length === 4 && second.length === 4;
  return (
    <div className="space-y-5">
      <Field label={t("auth.mpin")}>
        <DigitInput length={4} value={first} onChange={setFirst} secret label={t("auth.mpin")} autoFocus />
      </Field>
      <Field label={t("auth.confirmMpin")} error={error}>
        <DigitInput
          length={4}
          value={second}
          onChange={(v) => {
            setSecond(v);
            setError(null);
          }}
          secret
          label={t("auth.confirmMpin")}
          invalid={!!error}
        />
      </Field>
      <Button
        className="w-full"
        disabled={!ready}
        onClick={() => {
          if (first !== second) {
            setError(t("auth.mpinMismatch"));
            setSecond("");
            return;
          }
          onDone(first);
        }}
      >
        {t("common.continue")}
      </Button>
    </div>
  );
}

export interface PickedLocation {
  regionId: string;
  lat: number;
  lng: number;
}

/** Current location by default, with a manual area picker. */
export function LocationPicker({ value, onChange }: { value: PickedLocation | null; onChange: (v: PickedLocation) => void }) {
  const t = useT();
  const [state, setState] = useState<"idle" | "locating" | "denied" | "found">("idle");
  const [query, setQuery] = useState("");

  const locate = () => {
    if (!("geolocation" in navigator)) {
      setState("denied");
      return;
    }
    setState("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const { region, km } = nearestRegion(latitude, longitude);
        // Outside Telangana / Andhra Pradesh: snap to the nearest supported area.
        const inside = km < 40;
        onChange({ regionId: region.id, lat: inside ? latitude : region.lat, lng: inside ? longitude : region.lng });
        setState("found");
      },
      () => setState("denied"),
      { timeout: 8000, maximumAge: 60_000 },
    );
  };

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return REGIONS.filter((r) => !q || areaWithCity(t, r.id).toLowerCase().includes(q) || r.id.includes(q));
  }, [query, t]);

  return (
    <div className="space-y-4">
      <Button variant="secondary" className="w-full" onClick={locate} disabled={state === "locating"}>
        <LocateFixed className="size-5 text-primary" />
        {state === "locating" ? t("register.locating") : t("register.useCurrent")}
      </Button>
      {state === "denied" && (
        <p role="alert" className="text-sm text-danger">
          {t("register.locationDenied")}
        </p>
      )}
      {value && (
        <div className="flex items-center gap-2 rounded-xl bg-primary-soft px-3 py-2.5 text-sm font-semibold text-primary">
          <MapPin className="size-4" aria-hidden />
          {t("register.located", { area: areaWithCity(t, value.regionId) })}
        </div>
      )}
      <div>
        <div className="mb-2 text-sm font-semibold">{t("register.pickArea")}</div>
        <div className="relative">
          <Search className="pointer-events-none absolute top-3.5 left-3 size-5 text-muted" aria-hidden />
          <TextInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("register.searchArea")}
            aria-label={t("register.searchArea")}
            className="pl-10"
          />
        </div>
        <ul className="mt-2 max-h-64 overflow-y-auto rounded-xl border border-border bg-card" role="listbox" aria-label={t("register.pickArea")}>
          {list.map((r) => {
            const selected = value?.regionId === r.id;
            return (
              <li key={r.id}>
                <button
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    const reg = REGION_BY_ID[r.id];
                    onChange({ regionId: r.id, lat: reg.lat, lng: reg.lng });
                    setState("idle");
                  }}
                  className={clsx(
                    "flex w-full items-center justify-between border-b border-border px-3.5 py-3 text-left text-[15px] last:border-0",
                    selected ? "bg-primary-soft font-semibold text-primary" : "hover:bg-bg",
                  )}
                >
                  {areaWithCity(t, r.id)}
                  <span className="text-xs text-muted">{t(`state.${r.state}`)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export function phoneTaken(phone: string) {
  return !!actions.findByPhone(phone);
}
