"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useSyncExternalStore, type ReactNode } from "react";
import { useSession, useStore } from "@/lib/store";
import type { Role } from "@/lib/types";
import { DetailSheet } from "./detail-sheet";
import { CallOverlay, OutcomeDialog } from "./call";
import { ChatSheet } from "./chat";
import { Toasts } from "./toasts";

const subscribeNoop = () => () => {};

/** Browser bar colour per zone (matches --primary in globals.css). React hoists the <meta> into <head>. */
const ZONE_THEME_COLOR: Record<Role, string> = { employee: "#d4127e", employer: "#7a1f3d" };

/**
 * The whole app is a client-side mock backed by localStorage, so it renders only in the browser.
 * The server sends a light splash; this avoids hydration mismatches from stored state.
 */
export function Providers({ children }: { children: ReactNode }) {
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <meta name="theme-color" content={ZONE_THEME_COLOR.employee} />
        <div className="size-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" aria-label="Loading" />
      </div>
    );
  }
  return <ClientApp>{children}</ClientApp>;
}

/**
 * Colour zone: workers get the fun Fresh Magenta zone, employers the serious Dark Cherry zone.
 * Logged out, the employer sign-up flow is already cherry; everything else uses the magenta front door.
 */
function useZone(): Role {
  const account = useSession();
  const pathname = usePathname();
  if (account) return account.role;
  return pathname.startsWith("/register/employer") ? "employer" : "employee";
}

function ClientApp({ children }: { children: ReactNode }) {
  const { lang } = useStore();
  const zone = useZone();
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  // Layout effect so the first paint is already in the right zone.
  useLayoutEffect(() => {
    document.documentElement.dataset.zone = zone;
  }, [zone]);
  return (
    <>
      <meta name="theme-color" content={ZONE_THEME_COLOR[zone]} />
      {children}
      <DetailSheet />
      <ChatSheet />
      <CallOverlay />
      <OutcomeDialog />
      <Toasts />
    </>
  );
}
