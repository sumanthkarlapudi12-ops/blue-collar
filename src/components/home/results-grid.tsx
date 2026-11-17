"use client";

import { useEffect, useRef, useState } from "react";
import type { Scored } from "@/lib/match";
import type { Job, Worker } from "@/lib/types";
import { uiActions } from "@/lib/ui";
import { useT } from "@/lib/world";
import { JobTile, WorkerTile } from "../tiles";

const PAGE = 48;

/** Colour-coded photo grid, rendered in pages as the user scrolls. */
export function ResultsGrid({ items, resetKey }: { items: Scored<Worker | Job>[]; resetKey: string }) {
  const t = useT();
  const [count, setCount] = useState(PAGE);
  const sentinel = useRef<HTMLDivElement>(null);
  const [prevKey, setPrevKey] = useState(resetKey);

  if (prevKey !== resetKey) {
    setPrevKey(resetKey);
    setCount(PAGE);
  }

  useEffect(() => {
    const node = sentinel.current;
    if (!node) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setCount((c) => c + PAGE);
      },
      { rootMargin: "600px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [items.length]);

  const shown = items.slice(0, count);
  return (
    <>
      <ul className="grid grid-cols-3 gap-2.5 p-1 sm:grid-cols-[repeat(auto-fill,minmax(160px,1fr))] sm:gap-3.5">
        {shown.map(({ item, km }) => (
          <li key={item.id}>
            {item.kind === "worker" ? (
              <WorkerTile worker={item} km={km} onOpen={() => uiActions.openDetail(item.id)} />
            ) : (
              <JobTile job={item} km={km} onOpen={() => uiActions.openDetail(item.id)} />
            )}
          </li>
        ))}
      </ul>
      {count < items.length && (
        <div ref={sentinel} className="py-6 text-center text-sm text-muted">
          {t("home.loadMore")}
        </div>
      )}
    </>
  );
}
