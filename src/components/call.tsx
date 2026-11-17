"use client";

import clsx from "clsx";
import { Mic, MicOff, PhoneOff, Video, VideoOff } from "lucide-react";
import { useEffect, useState } from "react";
import { actions, useAccountData, useSession, useStore } from "@/lib/store";
import type { ApplicationStatus, CandidateStatus, Profile } from "@/lib/types";
import { uiActions, useUI } from "@/lib/ui";
import { useT, useWorld } from "@/lib/world";
import { PeerAvatar, peerName, peerSubtitle } from "./peer";
import { Button, Modal, OptionCard, StarInput, TextArea } from "./ui";
import { Portrait } from "./visuals";
import { accountToWorker } from "@/lib/world";

export function CallOverlay() {
  const { call } = useUI();
  const world = useWorld();
  const peer = call ? world.byId.get(call.id) ?? null : null;
  if (!call || !peer) return null;
  return <ActiveCall key={call.id} peer={peer} video={call.video} />;
}

function ActiveCall({ peer, video }: { peer: Profile; video: boolean }) {
  const t = useT();
  const account = useSession();
  const [connected, setConnected] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [camera, setCamera] = useState(video);

  useEffect(() => {
    const id = setTimeout(() => setConnected(true), 1600);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => {
    if (!connected) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [connected]);

  const me = account ? accountToWorker(account) : null;
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div role="dialog" aria-modal="true" aria-label={peerName(t, peer)} className="fixed inset-0 z-[70] flex flex-col bg-slate-900 text-white">
      {video && camera && connected && (
        <div className="absolute inset-0 opacity-40">
          <PeerAvatar p={peer} className="size-full" rounded="rounded-none" />
        </div>
      )}
      <div className="relative flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
        <PeerAvatar p={peer} className={clsx("size-32 ring-4 ring-white/20", !connected && "animate-pulse")} />
        <div>
          <div className="text-2xl font-bold">{peerName(t, peer)}</div>
          <div className="text-white/70">{peerSubtitle(t, peer)}</div>
        </div>
        <div className="text-lg font-medium tabular-nums">{connected ? `${t("call.connected")} · ${mm}:${ss}` : t("call.calling")}</div>
        <p className="text-xs text-white/50">{t("call.mockNote")}</p>
      </div>
      {video && camera && (
        <div className="absolute top-4 right-4 h-36 w-28 overflow-hidden rounded-2xl border-2 border-white/30 bg-slate-700">
          {me ? (
            <Portrait worker={me} className="size-full" rounded="rounded-none" />
          ) : (
            <div className="flex size-full items-center justify-center text-3xl font-bold">{account?.name[0]}</div>
          )}
        </div>
      )}
      <div className="relative flex justify-center gap-5 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <button
          onClick={() => setMuted((m) => !m)}
          aria-pressed={muted}
          aria-label={muted ? t("call.unmute") : t("call.mute")}
          className={clsx("flex size-16 items-center justify-center rounded-full", muted ? "bg-white text-slate-900" : "bg-white/15")}
        >
          {muted ? <MicOff className="size-7" /> : <Mic className="size-7" />}
        </button>
        {video && (
          <button
            onClick={() => setCamera((c) => !c)}
            aria-pressed={!camera}
            aria-label={t("call.camera")}
            className={clsx("flex size-16 items-center justify-center rounded-full", !camera ? "bg-white text-slate-900" : "bg-white/15")}
          >
            {camera ? <Video className="size-7" /> : <VideoOff className="size-7" />}
          </button>
        )}
        <button onClick={() => uiActions.endCall()} aria-label={t("call.end")} className="flex size-16 items-center justify-center rounded-full bg-danger">
          <PhoneOff className="size-7" />
        </button>
      </div>
    </div>
  );
}

/** After a call: hire / keep pending / not a fit (employer), or got the job / still talking / not interested (worker). */
export function OutcomeDialog() {
  const { outcomeId } = useUI();
  const world = useWorld();
  const peer = outcomeId ? world.byId.get(outcomeId) ?? null : null;
  if (!peer) return null;
  return <Outcome key={peer.id} peer={peer} />;
}

function Outcome({ peer }: { peer: Profile }) {
  const t = useT();
  const account = useSession();
  const { jobs } = useStore();
  const data = useAccountData();
  const activeJob = account?.role === "employer" ? jobs.find((j) => j.id === account.activeJobId && j.state !== "closed") ?? null : null;
  const prevCand = peer.kind === "worker" && activeJob ? data.candidates[`${activeJob.id}:${peer.id}`] : undefined;
  const prevApp = peer.kind === "job" ? data.applications[peer.id] : undefined;
  const [choice, setChoice] = useState<string | null>(prevCand?.status ?? (prevApp?.status === "interested" ? null : prevApp?.status) ?? null);
  const [rating, setRating] = useState(prevCand?.rating ?? prevApp?.rating ?? 0);
  const [note, setNote] = useState(prevCand?.note ?? "");
  if (!account) return null;

  const close = () => uiActions.closeOutcome();
  const isEmployer = peer.kind === "worker";
  const full = activeJob ? activeJob.filled >= activeJob.openings && prevCand?.status !== "hired" : false;

  const options: { id: string; label: string; disabled?: boolean }[] = isEmployer
    ? activeJob
      ? [
          { id: "hired", label: t("outcome.hire"), disabled: full },
          { id: "pending", label: t("outcome.pending") },
          { id: "rejected", label: t("outcome.reject") },
        ]
      : []
    : [
        { id: "hired", label: t("outcome.gotHired") },
        { id: "talking", label: t("outcome.talking") },
        { id: "declined", label: t("outcome.declined") },
      ];

  const save = () => {
    if (peer.kind === "worker") {
      if (activeJob && choice) {
        actions.setCandidate(activeJob.id, peer.id, choice as CandidateStatus, {
          rating: rating || undefined,
          note: note.trim() || undefined,
          workerAccountId: peer.accountId,
        });
        uiActions.toast(`${peer.name}: ${t(`cand.${choice as CandidateStatus}`)}`);
      }
    } else {
      const status = (choice as ApplicationStatus | null) ?? "talking";
      actions.setApplication(peer, status, rating || undefined);
      uiActions.toast(status === "hired" ? t("outcome.hiredNotice") : t(`appStatus.${status}`));
    }
    close();
  };

  return (
    <Modal
      open
      onClose={close}
      title={t("outcome.title", { name: peerName(t, peer) })}
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            {t("common.skip")}
          </Button>
          <Button onClick={save} disabled={options.length > 0 && !choice && !rating}>
            {t("common.save")}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {options.length > 0 && (
          <div className="grid gap-2">
            {options.map((o) => (
              <OptionCard key={o.id} title={o.label} selected={choice === o.id} disabled={o.disabled} onClick={() => setChoice(o.id)} className={o.disabled ? "opacity-50" : undefined} />
            ))}
          </div>
        )}
        <div>
          <div className="mb-1 text-sm font-semibold">{isEmployer ? t("outcome.rateSkills") : t("outcome.rateEmployer")}</div>
          <StarInput value={rating} onChange={setRating} label={isEmployer ? t("outcome.rateSkills") : t("outcome.rateEmployer")} />
        </div>
        {isEmployer && (
          <div>
            <div className="mb-1 text-sm font-semibold">{t("outcome.note")}</div>
            <TextArea value={note} onChange={(e) => setNote(e.target.value)} className="min-h-20" />
          </div>
        )}
      </div>
    </Modal>
  );
}
