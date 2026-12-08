"use client";

import clsx from "clsx";
import { Star, X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import type { OnlineStatus } from "@/lib/types";
import { useT } from "@/lib/world";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success" | "accent";

const VARIANT: Record<Variant, string> = {
  primary:
    "bg-primary bg-[linear-gradient(180deg,rgb(255_255_255/0.12),transparent_60%)] text-white shadow-glow hover:bg-primary-hover active:translate-y-px disabled:bg-primary/50 disabled:shadow-none",
  secondary: "bg-card text-text border border-border hover:bg-bg disabled:text-muted",
  ghost: "text-text hover:bg-black/5 disabled:text-muted",
  danger: "bg-danger text-white hover:brightness-95 disabled:opacity-50",
  success: "bg-online text-white hover:brightness-95 disabled:opacity-50",
  accent: "bg-accent text-on-accent shadow-glow hover:brightness-95 disabled:opacity-50 disabled:shadow-none",
};

export function buttonClasses(variant: Variant = "primary", size: "sm" | "md" | "lg" = "md", className?: string) {
  return clsx(
    "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-[color,background-color,box-shadow,transform] outline-none focus-visible:ring-3 focus-visible:ring-primary/40 disabled:cursor-not-allowed",
    size === "sm" && "h-9 px-3 text-sm",
    size === "md" && "h-11 px-4 text-[15px]",
    size === "lg" && "h-13 px-5 text-base",
    VARIANT[variant],
    className,
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "sm" | "md" | "lg" }) {
  return <button type="button" {...rest} className={buttonClasses(variant, size, className)} />;
}

export function Chip({
  selected,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      {...rest}
      className={clsx(
        "inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-primary/40",
        selected
          ? "border-primary bg-primary-soft text-primary"
          : "border-border bg-card text-text hover:bg-bg",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function OptionCard({
  selected,
  title,
  hint,
  icon,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean; title: ReactNode; hint?: ReactNode; icon?: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      {...rest}
      className={clsx(
        "flex w-full items-center gap-3 rounded-2xl border-2 p-4 text-left transition-[border-color,background-color,box-shadow,transform] outline-none focus-visible:ring-3 focus-visible:ring-primary/40",
        selected ? "border-primary bg-primary-soft shadow-glow" : "border-border bg-card shadow-soft hover:-translate-y-0.5 hover:border-primary/40",
        className,
      )}
    >
      {icon && (
        <span
          className={clsx(
            "flex size-11 shrink-0 items-center justify-center rounded-xl",
            selected ? "bg-hero text-white" : "bg-primary-soft text-primary",
          )}
        >
          {icon}
        </span>
      )}
      <span className="min-w-0">
        <span className="block font-semibold text-text">{title}</span>
        {hint && <span className="mt-0.5 block text-sm text-muted">{hint}</span>}
      </span>
    </button>
  );
}

export function Field({ label, hint, error, children }: { label: ReactNode; hint?: ReactNode; error?: ReactNode; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="text-sm font-semibold text-text">{label}</div>
      {children}
      {hint && !error && <div className="text-sm text-muted">{hint}</div>}
      {error && (
        <div role="alert" className="text-sm font-medium text-danger">
          {error}
        </div>
      )}
    </div>
  );
}

export function TextInput({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...rest}
      className={clsx(
        "h-12 w-full rounded-xl border border-border bg-card px-3.5 text-base text-text outline-none placeholder:text-muted/70 focus:border-primary focus:ring-3 focus:ring-primary/20",
        className,
      )}
    />
  );
}

export function TextArea({ className, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...rest}
      className={clsx(
        "min-h-28 w-full rounded-xl border border-border bg-card px-3.5 py-3 text-base text-text outline-none placeholder:text-muted/70 focus:border-primary focus:ring-3 focus:ring-primary/20",
        className,
      )}
    />
  );
}

/** Row of single-digit boxes for OTP / MPIN. */
export function DigitInput({
  length,
  value,
  onChange,
  secret,
  label,
  autoFocus,
  invalid,
}: {
  length: number;
  value: string;
  onChange: (v: string) => void;
  secret?: boolean;
  label: string;
  autoFocus?: boolean;
  invalid?: boolean;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  useEffect(() => {
    if (autoFocus) refs.current[0]?.focus();
  }, [autoFocus]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");
  return (
    <div role="group" aria-label={label} className="flex gap-2">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          type={secret ? "password" : "text"}
          aria-label={`${label} ${i + 1}`}
          value={d}
          maxLength={length}
          onChange={(e) => {
            const raw = e.target.value.replace(/\D/g, "");
            if (!raw) {
              onChange(value.slice(0, i) + value.slice(i + 1));
              return;
            }
            const merged = (value.slice(0, i) + raw).slice(0, length);
            onChange(merged);
            refs.current[Math.min(merged.length, length - 1)]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !d && i > 0) {
              onChange(value.slice(0, i - 1));
              refs.current[i - 1]?.focus();
            }
          }}
          className={clsx(
            "h-13 w-11 rounded-xl border bg-card text-center text-xl font-semibold text-text outline-none focus:ring-3 sm:w-12",
            invalid ? "border-danger focus:ring-danger/20" : "border-border focus:border-primary focus:ring-primary/20",
          )}
        />
      ))}
    </div>
  );
}

const STATUS_COLOR: Record<OnlineStatus, string> = {
  online: "bg-online",
  away: "bg-away",
  offline: "bg-offline",
};
export const STATUS_RING: Record<OnlineStatus, string> = {
  online: "ring-online",
  away: "ring-away",
  offline: "ring-offline",
};
export const STATUS_HEX: Record<OnlineStatus, string> = {
  online: "#16a34a",
  away: "#e59a0b",
  offline: "#9aa3af",
};

export function StatusDot({ status, className }: { status: OnlineStatus; className?: string }) {
  return <span aria-hidden className={clsx("inline-block size-2.5 rounded-full", STATUS_COLOR[status], className)} />;
}

export function StatusPill({ status, className }: { status: OnlineStatus; className?: string }) {
  const t = useT();
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2 py-0.5 text-xs font-semibold text-text shadow-sm",
        className,
      )}
    >
      <StatusDot status={status} />
      {t(`status.${status}`)}
    </span>
  );
}

export function Stars({ value, size = 16, className }: { value: number; size?: number; className?: string }) {
  return (
    <span className={clsx("inline-flex", className)} aria-label={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          width={size}
          height={size}
          className={i <= Math.round(value) ? "fill-away text-away" : "text-border"}
          aria-hidden
        />
      ))}
    </span>
  );
}

export function StarInput({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={`${i}`}
          onClick={() => onChange(i)}
          className="rounded-lg p-1 outline-none focus-visible:ring-3 focus-visible:ring-primary/40"
        >
          <Star className={clsx("size-8", i <= value ? "fill-away text-away" : "text-border")} aria-hidden />
        </button>
      ))}
    </div>
  );
}

function useEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
}

/** Side panel. `side="right"` on desktop, full screen on phones. */
export function Sheet({
  open,
  onClose,
  side = "right",
  title,
  children,
  footer,
  widthClass = "sm:max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  side?: "left" | "right";
  title?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  widthClass?: string;
}) {
  const t = useT();
  const id = useId();
  useEscape(open, onClose);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex">
      <button aria-label={t("common.close")} className="absolute inset-0 bg-black/40" onClick={onClose} tabIndex={-1} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? id : undefined}
        className={clsx(
          "relative flex h-full w-full flex-col bg-card shadow-2xl",
          widthClass,
          side === "right" ? "ml-auto" : "mr-auto",
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div id={id} className="min-w-0 truncate text-lg font-semibold">
            {title}
          </div>
          <button
            onClick={onClose}
            aria-label={t("common.close")}
            className="flex size-10 items-center justify-center rounded-full hover:bg-bg"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer && <div className="border-t border-border bg-card p-3">{footer}</div>}
      </div>
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const t = useT();
  const id = useId();
  useEscape(open, onClose);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center">
      <button aria-label={t("common.close")} className="absolute inset-0 bg-black/45" onClick={onClose} tabIndex={-1} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-card p-5 shadow-2xl sm:max-w-md sm:rounded-3xl"
      >
        <h2 id={id} className="pr-8 text-lg font-semibold">
          {title}
        </h2>
        <button
          onClick={onClose}
          aria-label={t("common.close")}
          className="absolute top-3 right-3 flex size-10 items-center justify-center rounded-full hover:bg-bg"
        >
          <X className="size-5" />
        </button>
        <div className="mt-3">{children}</div>
        {footer && <div className="mt-5 flex flex-wrap justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={clsx(
        "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors outline-none focus-visible:ring-3 focus-visible:ring-primary/40",
        checked ? "bg-online" : "bg-offline",
      )}
    >
      <span
        className={clsx(
          "inline-block size-5 rounded-full bg-white shadow transition-transform",
          checked ? "translate-x-6" : "translate-x-1",
        )}
      />
    </button>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={clsx("rounded-2xl border border-border bg-card shadow-soft", className)}>{children}</div>;
}
