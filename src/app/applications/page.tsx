"use client";

import clsx from "clsx";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AppShell, useRequireSession } from "@/components/shell";
import { JobTile } from "@/components/tiles";
import { Button, Card } from "@/components/ui";
import { JobImage } from "@/components/visuals";
import { actions, useAccountData } from "@/lib/store";
import type { ApplicationStatus, Job } from "@/lib/types";
import { uiActions } from "@/lib/ui";
import { catName, jobOwnerLabel, payLabel, useT, useWorld } from "@/lib/world";

export default function ApplicationsPage() {
  return (
    <AppShell>
      <Applications />
    </AppShell>
  );
}

const STATUS_STYLE: Record<ApplicationStatus, string> = {
  interested: "bg-primary-soft text-primary",
  talking: "bg-away/15 text-away",
  hired: "bg-online/10 text-online",
  declined: "bg-bg text-muted",
};

function Applications() {
  const account = useRequireSession();
  const t = useT();
  const router = useRouter();
  const data = useAccountData();
  const world = useWorld();
  useEffect(() => {
    if (account && account.role !== "employee") router.replace("/my-jobs");
  }, [account, router]);
  if (!account || account.role !== "employee") return null;
  const apps = Object.values(data.applications).sort((a, b) => b.updatedAt - a.updatedAt);
  const saved = data.saved.map((id) => world.byId.get(id)).filter((p): p is Job => p?.kind === "job");

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6">
      <div>
        <h1 className="text-2xl font-bold">{t("apps.title")}</h1>
        <p className="text-muted">{t("apps.subtitle")}</p>
      </div>
      {apps.length === 0 ? (
        <Card className="p-8 text-center text-muted">{t("apps.empty")}</Card>
      ) : (
        <ul className="space-y-2">
          {apps.map((a) => {
            const job = world.byId.get(a.jobId);
            if (!job || job.kind !== "job") return null;
            return (
              <li key={a.jobId}>
                <Card className="flex items-center gap-3 p-3">
                  <button onClick={() => uiActions.openDetail(job.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                    <JobImage job={job} className="size-16 shrink-0" rounded="rounded-xl" />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{catName(t, job.category)}</span>
                      <span className="block truncate text-sm text-muted">
                        {jobOwnerLabel(t, job)} · {payLabel(t, job.pay)}
                      </span>
                      <span className={clsx("mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold", STATUS_STYLE[a.status])}>
                        {t(`appStatus.${a.status}`)}
                      </span>
                    </span>
                  </button>
                  {a.status !== "hired" && a.status !== "declined" && (
                    <Button
                      size="sm"
                      variant="success"
                      onClick={() => {
                        actions.setApplication(job, "hired");
                        uiActions.toast(t("outcome.hiredNotice"));
                      }}
                    >
                      {t("apps.markHired")}
                    </Button>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
      <section>
        <h2 className="mb-3 text-lg font-semibold">{t("apps.savedJobs")}</h2>
        {saved.length === 0 ? (
          <p className="text-sm text-muted">{t("apps.noSaved")}</p>
        ) : (
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(150px,1fr))]">
            {saved.map((j) => (
              <li key={j.id}>
                <JobTile job={j} onOpen={() => uiActions.openDetail(j.id)} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
