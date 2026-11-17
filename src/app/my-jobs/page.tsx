"use client";

import clsx from "clsx";
import { Plus, Search, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AppShell, useRequireSession } from "@/components/shell";
import { WorkerTile } from "@/components/tiles";
import { Button, buttonClasses, Card, Stars } from "@/components/ui";
import { JobImage, Portrait } from "@/components/visuals";
import { actions, useAccountData, useStore } from "@/lib/store";
import type { Job, Worker } from "@/lib/types";
import { uiActions } from "@/lib/ui";
import { catName, dateLabel, payLabel, useT, useWorld } from "@/lib/world";

export default function MyJobsPage() {
  return (
    <AppShell>
      <MyJobs />
    </AppShell>
  );
}

const STATE_STYLE: Record<Job["state"], string> = {
  active: "bg-online/10 text-online",
  filled: "bg-primary-soft text-primary",
  closed: "bg-bg text-muted",
};

function MyJobs() {
  const account = useRequireSession();
  const t = useT();
  const router = useRouter();
  const { jobs, lang } = useStore();
  const data = useAccountData();
  const world = useWorld();
  useEffect(() => {
    if (account && account.role !== "employer") router.replace("/applications");
  }, [account, router]);
  if (!account || account.role !== "employer") return null;
  const mine = jobs.filter((j) => j.employerId === account.id);
  const saved = data.saved.map((id) => world.byId.get(id)).filter((p): p is Worker => p?.kind === "worker");

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t("myJobs.title")}</h1>
          <p className="text-muted">{t("myJobs.subtitle")}</p>
        </div>
        <Link href="/post-job" className={buttonClasses("primary", "md")}>
          <Plus className="size-4" />
          {t("myJobs.post")}
        </Link>
      </div>

      {mine.length === 0 && (
        <Card className="p-8 text-center text-muted">
          <p>{t("myJobs.empty")}</p>
          <Link href="/post-job" className={buttonClasses("primary", "md", "mt-4")}>
            {t("home.postJobCta")}
          </Link>
        </Card>
      )}

      <div className="space-y-4">
        {mine.map((job) => {
          const candidates = Object.values(data.candidates)
            .filter((c) => c.jobId === job.id)
            .sort((a, b) => b.updatedAt - a.updatedAt);
          const isActive = account.activeJobId === job.id;
          return (
            <Card key={job.id} className={clsx("overflow-hidden", isActive && "ring-2 ring-primary")}>
              <div className="flex flex-col gap-4 p-4 sm:flex-row">
                <JobImage job={job} className="aspect-video w-full shrink-0 sm:w-40" rounded="rounded-xl" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold">{catName(t, job.category)}</h2>
                    <span className={clsx("rounded-full px-2 py-0.5 text-xs font-semibold", STATE_STYLE[job.state])}>
                      {t(`myJobs.state.${job.state}`)}
                    </span>
                    {isActive && job.state !== "closed" && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-white">{t("myJobs.searchingNow")}</span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {payLabel(t, job.pay)} · {t(`jobType.${job.jobType}`)} · {dateLabel(lang, job.createdAt)}
                  </p>
                  <div className="mt-2 flex items-center gap-2 text-sm">
                    <Users className="size-4 text-muted" aria-hidden />
                    <span className="font-medium">{t("myJobs.filledCount", { filled: job.filled, openings: job.openings })}</span>
                    <div className="h-2 w-28 overflow-hidden rounded-full bg-bg" aria-hidden>
                      <div className="h-full rounded-full bg-primary" style={{ width: `${(job.filled / job.openings) * 100}%` }} />
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {job.state !== "closed" && (
                      <Button
                        size="sm"
                        onClick={() => {
                          actions.setActiveJob(job.id);
                          router.push("/home");
                        }}
                      >
                        <Search className="size-4" />
                        {t("myJobs.search")}
                      </Button>
                    )}
                    {job.state === "closed" ? (
                      <Button size="sm" variant="secondary" onClick={() => actions.setJobState(job.id, job.filled >= job.openings ? "filled" : "active")}>
                        {t("myJobs.reopen")}
                      </Button>
                    ) : (
                      <Button size="sm" variant="secondary" onClick={() => actions.setJobState(job.id, "closed")}>
                        {t("myJobs.close")}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
              <div className="border-t border-border bg-bg/60 p-4">
                <h3 className="mb-2 text-sm font-semibold">
                  {t("myJobs.candidates")} ({candidates.length})
                </h3>
                {candidates.length === 0 ? (
                  <p className="text-sm text-muted">{t("myJobs.noCandidates")}</p>
                ) : (
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {candidates.map((c) => {
                      const w = world.byId.get(c.workerId);
                      if (!w || w.kind !== "worker") return null;
                      return (
                        <li key={c.workerId}>
                          <button
                            onClick={() => uiActions.openDetail(w.id)}
                            className="flex w-full items-center gap-3 rounded-xl border border-border bg-card p-2.5 text-left hover:border-primary/40"
                          >
                            <Portrait worker={w} className="size-12 shrink-0" rounded="rounded-lg" />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-semibold">{w.name}</span>
                              <span className="flex items-center gap-2 text-xs text-muted">
                                {catName(t, w.categories[0])}
                                {c.rating ? <Stars value={c.rating} size={11} /> : null}
                              </span>
                            </span>
                            <span
                              className={clsx(
                                "shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold",
                                c.status === "hired" ? "bg-online/10 text-online" : c.status === "rejected" ? "bg-bg text-muted" : "bg-away/15 text-away",
                              )}
                            >
                              {t(`cand.${c.status}`)}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">{t("myJobs.savedWorkers")}</h2>
        {saved.length === 0 ? (
          <p className="text-sm text-muted">{t("myJobs.noSaved")}</p>
        ) : (
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(150px,1fr))]">
            {saved.map((w) => (
              <li key={w.id}>
                <WorkerTile worker={w} onOpen={() => uiActions.openDetail(w.id)} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
