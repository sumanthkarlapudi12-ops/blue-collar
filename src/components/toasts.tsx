"use client";

import { CircleCheck } from "lucide-react";
import { useUI } from "@/lib/ui";

export function Toasts() {
  const { toasts } = useUI();
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-20 z-[80] flex flex-col items-center gap-2 px-4 sm:bottom-6"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex max-w-md items-center gap-2 rounded-xl bg-text px-4 py-3 text-sm font-medium text-white shadow-lg"
        >
          <CircleCheck className="size-4 shrink-0 text-online" aria-hidden />
          {t.text}
        </div>
      ))}
    </div>
  );
}
