"use client";

// In-memory UI state shared across pages: the open profile, calls, chats, toasts.

import { useSyncExternalStore } from "react";

export interface UIState {
  detailId: string | null;
  call: { id: string; video: boolean } | null;
  outcomeId: string | null;
  chatId: string | null;
  toasts: { id: number; text: string }[];
}

let ui: UIState = { detailId: null, call: null, outcomeId: null, chatId: null, toasts: [] };
const listeners = new Set<() => void>();
let toastSeq = 1;

function set(patch: Partial<UIState>) {
  ui = { ...ui, ...patch };
  listeners.forEach((l) => l());
}

export function useUI() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => ui,
    () => ui,
  );
}

export const uiActions = {
  openDetail(id: string) {
    set({ detailId: id });
  },
  closeDetail() {
    set({ detailId: null });
  },
  startCall(id: string, video: boolean) {
    set({ call: { id, video } });
  },
  endCall() {
    const id = ui.call?.id ?? null;
    set({ call: null, outcomeId: id });
  },
  closeOutcome() {
    set({ outcomeId: null });
  },
  openChat(id: string) {
    set({ chatId: id });
  },
  closeChat() {
    set({ chatId: null });
  },
  toast(text: string) {
    const id = toastSeq++;
    set({ toasts: [...ui.toasts, { id, text }] });
    setTimeout(() => set({ toasts: ui.toasts.filter((t) => t.id !== id) }), 3500);
  },
};
