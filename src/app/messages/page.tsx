"use client";

import clsx from "clsx";
import { PhoneIncoming } from "lucide-react";
import { messageText } from "@/components/chat";
import { PeerAvatar, peerName, peerSubtitle } from "@/components/peer";
import { AppShell, useRequireSession } from "@/components/shell";
import { Card, StatusDot } from "@/components/ui";
import { useAccountData, useStore } from "@/lib/store";
import { uiActions } from "@/lib/ui";
import { useT, useWorld } from "@/lib/world";

export default function MessagesPage() {
  return (
    <AppShell>
      <Messages />
    </AppShell>
  );
}

function Messages() {
  const account = useRequireSession();
  const t = useT();
  const { lang } = useStore();
  const data = useAccountData();
  const world = useWorld();
  if (!account) return null;
  const fmt = new Intl.DateTimeFormat(lang, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  const threads = Object.entries(data.conversations)
    .map(([peerId, msgs]) => ({ peerId, msgs, last: msgs[msgs.length - 1] }))
    .filter((th) => th.last)
    .sort((a, b) => b.last.at - a.last.at);
  const callbacks = data.callbacks.map((id) => world.byId.get(id)).filter((p) => !!p);

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6">
      <h1 className="text-2xl font-bold">{t("messages.title")}</h1>
      {threads.length === 0 ? (
        <Card className="p-8 text-center text-muted">{t("messages.empty")}</Card>
      ) : (
        <Card className="divide-y divide-border overflow-hidden">
          {threads.map(({ peerId, msgs, last }) => {
            const peer = world.byId.get(peerId);
            if (!peer) return null;
            const read = data.reads?.[peerId] ?? 0;
            const unread = msgs.filter((m) => m.from === "them" && m.at > read).length;
            return (
              <button key={peerId} onClick={() => uiActions.openChat(peerId)} className="flex w-full items-center gap-3 p-3 text-left hover:bg-bg">
                <span className="relative shrink-0">
                  <PeerAvatar p={peer} className="size-12" />
                  <StatusDot status={peer.status} className="absolute right-0 bottom-0 size-3 ring-2 ring-card" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className={clsx("truncate", unread ? "font-bold" : "font-semibold")}>{peerName(t, peer)}</span>
                    <span className="shrink-0 text-xs text-muted">{fmt.format(new Date(last.at))}</span>
                  </span>
                  <span className="block truncate text-xs text-muted">{peerSubtitle(t, peer)}</span>
                  <span className={clsx("block truncate text-sm", unread ? "font-semibold text-text" : "text-muted")}>
                    {last.from === "me" ? "✓ " : ""}
                    {messageText(t, last)}
                  </span>
                </span>
                {unread > 0 && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-on-accent">{unread}</span>}
              </button>
            );
          })}
        </Card>
      )}
      {callbacks.length > 0 && (
        <section>
          <h2 className="mb-2 flex items-center gap-2 text-lg font-semibold">
            <PhoneIncoming className="size-5 text-primary" aria-hidden />
            {t("messages.callbacks")}
          </h2>
          <Card className="divide-y divide-border overflow-hidden">
            {callbacks.map((p) => (
              <button key={p.id} onClick={() => uiActions.openDetail(p.id)} className="flex w-full items-center gap-3 p-3 text-left hover:bg-bg">
                <PeerAvatar p={p} className="size-10 shrink-0" />
                <span className="min-w-0 flex-1 truncate font-medium">{peerName(t, p)}</span>
                <span className="flex items-center gap-1.5 text-sm text-muted">
                  <StatusDot status={p.status} />
                  {t(`status.${p.status}`)}
                </span>
              </button>
            ))}
          </Card>
        </section>
      )}
    </div>
  );
}
