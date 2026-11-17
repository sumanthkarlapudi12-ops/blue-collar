"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { useStore } from "@/lib/store";
import { DetailSheet } from "./detail-sheet";
import { CallOverlay, OutcomeDialog } from "./call";
import { ChatSheet } from "./chat";
import { Toasts } from "./toasts";

const subscribeNoop = () => () => {};

/**
 * The whole app is a client-side mock backed by localStorage, so it renders only in the browser.
 * The server sends a light splash; this avoids hydration mismatches from stored state.
 */
export function Providers({ children }: { children: ReactNode }) {
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="size-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" aria-label="Loading" />
      </div>
    );
  }
  return <ClientApp>{children}</ClientApp>;
}

function ClientApp({ children }: { children: ReactNode }) {
  const { lang } = useStore();
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return (
    <>
      {children}
      <DetailSheet />
      <ChatSheet />
      <CallOverlay />
      <OutcomeDialog />
      <Toasts />
    </>
  );
}
