"use client";

import type * as Leaflet from "leaflet";
import { useEffect, useRef, useState } from "react";
import { REGION_BY_ID } from "@/lib/catalog";
import type { Scored } from "@/lib/match";
import type { Account, Job, Worker } from "@/lib/types";
import { catName, firstNameShort, useT } from "@/lib/world";
import { STATUS_HEX } from "../ui";

type L = typeof Leaflet;

function zoomForRadius(km: number) {
  if (km <= 5) return 13;
  if (km <= 10) return 12;
  if (km <= 25) return 11;
  return 10;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export function MapView({
  account,
  points,
  radius,
  onRadius,
  onOpen,
  focusRegion,
}: {
  account: Account;
  points: Scored<Worker | Job>[];
  radius: number;
  onRadius: (km: number) => void;
  onOpen: (id: string) => void;
  focusRegion: string | null;
}) {
  const t = useT();
  const el = useRef<HTMLDivElement>(null);
  const lib = useRef<L | null>(null);
  const map = useRef<Leaflet.Map | null>(null);
  const circle = useRef<Leaflet.Circle | null>(null);
  const cluster = useRef<Leaflet.MarkerClusterGroup | null>(null);
  const openRef = useRef(onOpen);
  const [ready, setReady] = useState(false);
  const [tilesFailed, setTilesFailed] = useState(false);
  const [draft, setDraft] = useState(radius);

  useEffect(() => {
    openRef.current = onOpen;
  }, [onOpen]);
  const [prevRadius, setPrevRadius] = useState(radius);
  if (prevRadius !== radius) {
    setPrevRadius(radius);
    setDraft(radius);
  }

  // Create the map once.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const mod = (await import("leaflet")) as unknown as { default?: L } & L;
      const L = (mod.default ?? mod) as L;
      (window as unknown as { L: L }).L = L;
      await import("leaflet.markercluster");
      if (cancelled || !el.current) return;
      lib.current = L;
      const m = L.map(el.current, { zoomControl: true, attributionControl: true }).setView(
        [account.lat, account.lng],
        zoomForRadius(radius),
      );
      let failures = 0;
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      })
        .on("tileerror", () => {
          failures += 1;
          if (failures > 3) setTilesFailed(true);
        })
        .addTo(m);
      L.marker([account.lat, account.lng], {
        icon: L.divIcon({ className: "", html: '<div class="bc-me"></div>', iconSize: [18, 18] }),
        zIndexOffset: 1000,
        keyboard: false,
      })
        .bindTooltip(t("home.you"))
        .addTo(m);
      const zoneColor = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim() || "#d4127e";
      circle.current = L.circle([account.lat, account.lng], {
        radius: radius * 1000,
        color: zoneColor,
        weight: 2,
        fillColor: zoneColor,
        fillOpacity: 0.06,
      }).addTo(m);
      cluster.current = L.markerClusterGroup({
        showCoverageOnHover: false,
        maxClusterRadius: 50,
        iconCreateFunction: (c) => {
          const n = c.getChildCount();
          const size = n < 10 ? 34 : n < 100 ? 42 : 52;
          return L.divIcon({ html: `<div class="bc-cluster" style="width:${size}px;height:${size}px">${n}</div>`, className: "", iconSize: [size, size] });
        },
      }).addTo(m);
      map.current = m;
      setReady(true);
    })();
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
      setReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account.id]);

  // (Re)draw every matching profile — loaded all at once, no tapping needed.
  useEffect(() => {
    const L = lib.current;
    const group = cluster.current;
    if (!ready || !L || !group) return;
    group.clearLayers();
    const markers = points.map(({ item }) => {
      const color = STATUS_HEX[item.status];
      const title =
        item.kind === "worker"
          ? `${firstNameShort(item.name)} · ${catName(t, item.categories[0])}`
          : `${catName(t, item.category)} · ${item.businessName || t("detail.household")}`;
      return L.marker([item.lat, item.lng], {
        icon: L.divIcon({ className: "", html: `<div class="bc-dot" style="background:${color}"></div>`, iconSize: [14, 14] }),
        title,
      })
        .bindTooltip(escapeHtml(title))
        .on("click", () => openRef.current(item.id));
    });
    group.addLayers(markers);
  }, [points, ready, t]);

  // Keep the radius circle in sync and frame it.
  useEffect(() => {
    if (!ready || !circle.current || !map.current) return;
    circle.current.setRadius(radius * 1000);
    map.current.fitBounds(circle.current.getBounds(), { padding: [24, 24] });
  }, [radius, ready]);

  useEffect(() => {
    if (!ready || !focusRegion || !map.current) return;
    const r = REGION_BY_ID[focusRegion];
    if (r) map.current.setView([r.lat, r.lng], 13);
  }, [focusRegion, ready]);

  const inDraft = points.filter((p) => p.km <= draft).length;

  return (
    <div className="absolute inset-0">
      <div ref={el} className="absolute inset-0 bg-[#e8eef4]" aria-label={t("home.map")} role="region" />
      <div className="pointer-events-none absolute inset-x-2 top-2 z-[500] flex justify-center sm:inset-x-auto sm:right-3 sm:left-auto sm:w-80">
        <div className="pointer-events-auto w-full rounded-2xl border border-border bg-card/95 p-3 shadow-lg">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-lg font-bold tabular-nums">{t("home.mapCount", { n: inDraft, km: draft })}</span>
            <span className="text-xs text-muted">{t("home.mapTotal", { n: points.length })}</span>
          </div>
          <label className="mt-2 block">
            <span className="sr-only">{t("filter.distance")}</span>
            <input
              type="range"
              min={1}
              max={50}
              step={1}
              value={draft}
              onChange={(e) => setDraft(Number(e.target.value))}
              onPointerUp={() => onRadius(draft)}
              onKeyUp={() => onRadius(draft)}
              onBlur={() => draft !== radius && onRadius(draft)}
              className="w-full accent-[var(--primary)]"
            />
          </label>
          <div className="mt-1 flex gap-1.5">
            {[5, 10, 25, 50].map((km) => (
              <button
                key={km}
                onClick={() => onRadius(km)}
                aria-pressed={radius === km}
                className={`h-8 flex-1 rounded-lg text-xs font-semibold ${radius === km ? "bg-primary text-white" : "bg-bg text-text hover:bg-border"}`}
              >
                {t("common.km", { n: km })}
              </button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            {(["online", "away", "offline"] as const).map((s) => (
              <span key={s} className="flex items-center gap-1">
                <span className="inline-block size-2.5 rounded-full" style={{ background: STATUS_HEX[s] }} />
                {t(`status.${s}`)}
              </span>
            ))}
            <span className="ml-auto">{t("home.mapApprox")}</span>
          </div>
          {tilesFailed && <p className="mt-2 text-xs text-away">{t("home.mapOffline")}</p>}
        </div>
      </div>
    </div>
  );
}
