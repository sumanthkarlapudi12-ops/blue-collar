"use client";

import clsx from "clsx";
import { Phone, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { hash } from "@/lib/mock";
import { actions, getState, useAccountData, useSession, useStore } from "@/lib/store";
import type { ChatMessage, Profile } from "@/lib/types";
import { uiActions, useUI } from "@/lib/ui";
import { useT, useWorld } from "@/lib/world";
import type { MessageKey } from "@/lib/i18n";
import { PeerAvatar, peerName, peerSubtitle } from "./peer";
import { Sheet, StatusDot } from "./ui";

const REPLIES: MessageKey[] = ["chat.reply1", "chat.reply2", "chat.reply3"];

export function messageText(t: ReturnType<typeof useT>, m: ChatMessage) {
  return m.key ? t(m.key as MessageKey) : m.text;
}

/** Where a message should also be delivered when the other side is a real account in this browser. */
export function deliveryTarget(peer: Profile, myId: string, myActiveJobId?: string) {
  if (peer.kind === "worker" && peer.accountId && myActiveJobId) return { accountId: peer.accountId, peerId: myActiveJobId };
  if (peer.kind === "job" && peer.accountId) return { accountId: peer.accountId, peerId: myId };
  return undefined;
}

export function ChatSheet() {
  const { chatId } = useUI();
  const world = useWorld();
  const peer = chatId ? world.byId.get(chatId) ?? null : null;
  if (!peer) return null;
  return <Chat key={peer.id} peer={peer} />;
}

function Chat({ peer }: { peer: Profile }) {
  const t = useT();
  const account = useSession();
  const { lang } = useStore();
  const data = useAccountData();
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const messages = data.conversations[peer.id] ?? [];
  const isEmployer = account?.role === "employer";

  useEffect(() => {
    actions.markRead(peer.id);
  }, [peer.id, messages.length]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages.length, typing]);

  if (!account) return null;

  const send = (body: string) => {
    const trimmed = body.trim();
    if (!trimmed) return;
    actions.sendMessage(peer.id, { from: "me", text: trimmed }, deliveryTarget(peer, account.id, account.activeJobId));
    setText("");
    // Mock people reply when they're online or away; real accounts reply themselves.
    if (!peer.accountId && peer.status !== "offline") {
      setTyping(true);
      const myCount = (getState().data[account.id]?.conversations[peer.id] ?? []).filter((m) => m.from === "me").length;
      const key = REPLIES[(hash(peer.id) + myCount) % REPLIES.length];
      setTimeout(() => {
        setTyping(false);
        actions.sendMessage(peer.id, { from: "them", text: "", key });
      }, peer.status === "online" ? 1200 : 2600);
    }
  };

  const quick: MessageKey[] = isEmployer ? ["chat.quickE1", "chat.quickE2", "chat.quickE3"] : ["chat.quickW1", "chat.quickW2", "chat.quickW3"];
  const fmt = new Intl.DateTimeFormat(lang, { hour: "numeric", minute: "2-digit" });

  return (
    <Sheet
      open
      onClose={uiActions.closeChat}
      widthClass="sm:max-w-md"
      title={
        <span className="flex items-center gap-2.5">
          <PeerAvatar p={peer} className="size-9 shrink-0" />
          <span className="min-w-0">
            <span className="block truncate text-base">{peerName(t, peer)}</span>
            <span className="flex items-center gap-1.5 text-xs font-medium text-muted">
              <StatusDot status={peer.status} className="size-2" />
              {t(`status.${peer.status}`)} · {peerSubtitle(t, peer)}
            </span>
          </span>
        </span>
      }
      footer={
        <div className="space-y-2">
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {quick.map((k) => (
              <button
                key={k}
                onClick={() => send(t(k))}
                className="shrink-0 rounded-full border border-border px-3 py-1.5 text-sm whitespace-nowrap hover:bg-bg"
              >
                {t(k)}
              </button>
            ))}
          </div>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              send(text);
            }}
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("chat.placeholder")}
              aria-label={t("chat.placeholder")}
              className="h-11 min-w-0 flex-1 rounded-xl border border-border px-3 text-[15px] outline-none focus:border-primary focus:ring-3 focus:ring-primary/20"
            />
            <button
              type="submit"
              aria-label={t("chat.send")}
              disabled={!text.trim()}
              className="flex size-11 items-center justify-center rounded-xl bg-primary text-white disabled:opacity-40"
            >
              <Send className="size-5" />
            </button>
            {peer.status === "online" && (
              <button
                type="button"
                aria-label={t("detail.audioCall")}
                onClick={() => uiActions.startCall(peer.id, false)}
                className="flex size-11 items-center justify-center rounded-xl bg-online text-white"
              >
                <Phone className="size-5" />
              </button>
            )}
          </form>
        </div>
      }
    >
      <div ref={listRef} className="flex h-full flex-col gap-2 overflow-y-auto bg-bg p-4">
        {peer.status === "offline" && !peer.accountId && (
          <p className="mx-auto max-w-xs rounded-xl bg-card px-3 py-2 text-center text-xs text-muted">
            {t("chat.offlineNote", { name: peerName(t, peer) })}
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={clsx("max-w-[80%] rounded-2xl px-3.5 py-2 text-[15px]", m.from === "me" ? "self-end bg-primary text-white" : "self-start bg-card")}>
            {messageText(t, m)}
            <div className={clsx("mt-0.5 text-right text-[11px]", m.from === "me" ? "text-white/70" : "text-muted")}>{fmt.format(new Date(m.at))}</div>
          </div>
        ))}
        {typing && (
          <div className="self-start rounded-2xl bg-card px-4 py-3" aria-label="…">
            <span className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-2 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${i * 120}ms` }} />
              ))}
            </span>
          </div>
        )}
      </div>
    </Sheet>
  );
}
