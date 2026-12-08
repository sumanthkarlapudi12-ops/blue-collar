"use client";

import clsx from "clsx";
import { ChartColumn, LayoutGrid, Map as MapIcon, MessagesSquare, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { FilterBar } from "@/components/home/filter-bar";
import { LeftPanel } from "@/components/home/left-panel";
import { MapView } from "@/components/home/map-view";
import { ResultsGrid } from "@/components/home/results-grid";
import { AppShell, useRequireSession } from "@/components/shell";
import { Button, buttonClasses, Modal, Sheet, TextArea } from "@/components/ui";
import { countActiveFilters, useFilters, useMatches } from "@/lib/match";
import { actions, useStore } from "@/lib/store";
import { uiActions } from "@/lib/ui";
import { areaName, catName, useT, useWorld } from "@/lib/world";

export default function HomePage() {
  return (
    <AppShell fullHeight>
      <Home />
    </AppShell>
  );
}

function Home() {
  const account = useRequireSession();
  const t = useT();
  const world = useWorld();
  const { jobs } = useStore();
  const activeJob = useMemo(
    () => (account?.role === "employer" ? jobs.find((j) => j.id === account.activeJobId && j.state !== "closed") ?? null : null),
    [account, jobs],
  );
  const [filters, setFilters, resetFilters] = useFilters(account?.id ?? null);
  const matches = useMatches(world, account, activeJob, filters);
  const [mode, setMode] = useState<"photos" | "map">("photos");
  const [statsOpen, setStatsOpen] = useState(false);
  const [focusRegion, setFocusRegion] = useState<string | null>(null);
  const [groupOpen, setGroupOpen] = useState(false);

  // Notification deep link: /home?new=1 shows only today's new matches.
  useEffect(() => {
    if (window.location.search.includes("new=1")) {
      setFilters({ newOnly: true });
      window.history.replaceState(null, "", "/home");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!account || !matches) return null;
  const isEmployer = account.role === "employer";
  const activeCount = countActiveFilters(filters);
  const resetKey = JSON.stringify(filters) + (activeJob?.id ?? "");

  const focus = (regionId: string) => {
    setFocusRegion(regionId);
    setMode("map");
    setStatsOpen(false);
  };

  const panel = (
    <LeftPanel
      account={account}
      activeJob={activeJob}
      matches={matches}
      filters={filters}
      setFilters={setFilters}
      onFocusRegion={focus}
    />
  );

  return (
    <div className="grid h-full grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(320px,30%)_minmax(0,1fr)]">
      {/* Left 30%: sticky stats (own scroll). On phones it slides in from the left. */}
      <aside className="hidden overflow-y-auto border-r border-border lg:block" aria-label={t("home.stats")}>
        {panel}
      </aside>
      <Sheet open={statsOpen} onClose={() => setStatsOpen(false)} side="left" title={t("home.stats")} widthClass="sm:max-w-sm">
        {panel}
      </Sheet>

      {/* Right 70%: filters + photos or map */}
      <section className="flex min-h-0 min-w-0 flex-col">
        <div className="shrink-0 space-y-2.5 border-b border-border bg-card/65 px-3 pt-3 pb-2 backdrop-blur-md sm:px-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setStatsOpen(true)}
              className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-border px-3 text-sm font-semibold lg:hidden"
            >
              <ChartColumn className="size-4 text-primary" aria-hidden />
              {t("home.stats")}
            </button>
            <h1 className="min-w-0 flex-1 truncate text-base font-semibold sm:text-lg">
              {isEmployer
                ? t("home.resultsWorkers", { n: matches.inRange.length, km: filters.radius })
                : t("home.resultsJobs", { n: matches.inRange.length, km: filters.radius })}
            </h1>
            {isEmployer && matches.inRange.length > 0 && (
              <Button variant="secondary" size="sm" onClick={() => setGroupOpen(true)} aria-label={t("home.messageAll")}>
                <MessagesSquare className="size-4 text-primary" />
                <span className="hidden sm:inline">{t("home.messageAll")}</span>
              </Button>
            )}
            <div role="group" aria-label={`${t("home.photos")} / ${t("home.map")}`} className="flex shrink-0 rounded-xl border border-border bg-bg p-0.5">
              {(["photos", "map"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  aria-pressed={mode === m}
                  className={clsx(
                    "flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold",
                    mode === m ? "bg-card text-primary shadow-sm" : "text-muted hover:text-text",
                  )}
                >
                  {m === "photos" ? <LayoutGrid className="size-4" aria-hidden /> : <MapIcon className="size-4" aria-hidden />}
                  <span className="hidden min-[400px]:inline">{m === "photos" ? t("home.photos") : t("home.map")}</span>
                </button>
              ))}
            </div>
          </div>
          <FilterBar
            role={account.role}
            filters={filters}
            setFilters={setFilters}
            reset={resetFilters}
            matches={matches}
            activeCount={activeCount}
          />
        </div>

        {!isEmployer && (!account.profile || account.available === false) && (
          <div className="flex shrink-0 items-center gap-3 border-b border-away/30 bg-away/10 px-4 py-2.5 text-sm">
            <TriangleAlert className="size-4 shrink-0 text-away" aria-hidden />
            <span className="flex-1">{!account.profile ? t("profile.hiddenBanner") : t("profilePage.availableOff")}</span>
            <Link href={!account.profile ? "/profile-setup" : "/profile"} className={buttonClasses("primary", "sm")}>
              {!account.profile ? t("profile.finish") : t("profilePage.turnOn")}
            </Link>
          </div>
        )}

        {mode === "photos" ? (
          <div className="min-h-0 flex-1 overflow-y-auto px-3 pt-3 pb-24 sm:px-4 md:pb-6">
            {matches.inRange.length === 0 ? (
              <div className="mx-auto mt-16 max-w-sm text-center text-muted">
                <p>{t("home.noResults")}</p>
                {matches.nextStep && (
                  <Button className="mt-4" onClick={() => setFilters({ radius: matches.nextStep!.km })}>
                    {t("home.increaseTo", { km: matches.nextStep.km })}
                  </Button>
                )}
              </div>
            ) : (
              <ResultsGrid items={matches.inRange} resetKey={resetKey} />
            )}
          </div>
        ) : (
          <div className="relative min-h-0 flex-1 pb-16 md:pb-0">
            <div className="absolute inset-0 bottom-16 md:bottom-0">
              <MapView
                account={account}
                points={matches.all}
                radius={filters.radius}
                onRadius={(km) => setFilters({ radius: km })}
                onOpen={(id) => uiActions.openDetail(id)}
                focusRegion={focusRegion}
              />
            </div>
          </div>
        )}
      </section>

      {isEmployer && (
        <GroupMessage
          open={groupOpen}
          onClose={() => setGroupOpen(false)}
          recipients={matches.inRange.map((s) => s.item.id)}
          defaultText={t("chat.groupDefault", {
            role: catName(t, activeJob?.category ?? matches.trades[0] ?? "daily_labour"),
            area: areaName(t, account.regionId),
          })}
        />
      )}
    </div>
  );
}

function GroupMessage({ open, onClose, recipients, defaultText }: { open: boolean; onClose: () => void; recipients: string[]; defaultText: string }) {
  const t = useT();
  const [text, setText] = useState(defaultText);
  const [prevDefault, setPrevDefault] = useState(defaultText);
  if (prevDefault !== defaultText) {
    setPrevDefault(defaultText);
    setText(defaultText);
  }
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t("chat.groupTitle", { n: recipients.length })}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button
            disabled={!text.trim()}
            onClick={() => {
              actions.sendBulk(recipients, { from: "me", text: text.trim(), at: Date.now() });
              uiActions.toast(t("chat.groupSent", { n: recipients.length }));
              onClose();
            }}
          >
            {t("chat.send")}
          </Button>
        </>
      }
    >
      <p className="mb-3 text-sm text-muted">{t("chat.groupBody")}</p>
      <TextArea value={text} onChange={(e) => setText(e.target.value)} aria-label={t("chat.placeholder")} />
    </Modal>
  );
}
