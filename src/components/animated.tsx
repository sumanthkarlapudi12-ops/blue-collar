"use client";

// Helpers for the lucide-animated icons in ./icons. Each icon animates on its own hover; these let a whole
// button, link or card play it (hover, keyboard focus or tap), or play it on a timer for decorative and live UI.

import {
  useEffect,
  useMemo,
  useRef,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type PointerEvent,
  type RefAttributes,
  type RefObject,
} from "react";

export interface AnimatedIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

export type AnimatedIcon = ForwardRefExoticComponent<
  HTMLAttributes<HTMLDivElement> & { size?: number } & RefAttributes<AnimatedIconHandle>
>;

const TAP_PLAY_MS = 1100;

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Play an icon once: start, then settle back after `ms`. */
function playOnce(handle: AnimatedIconHandle | null, timer: { current: number | undefined }, ms = TAP_PLAY_MS) {
  if (!handle || reducedMotion()) return;
  window.clearTimeout(timer.current);
  handle.startAnimation();
  timer.current = window.setTimeout(() => handle.stopAnimation(), ms);
}

/**
 * Event handlers that play an icon from a whole button, link or card: spread them on that element and give
 * the same `iconRef` to the icon. Mouse: plays while hovered. Touch: plays once per tap. Keyboard: on focus.
 */
export function useIconTriggers<E extends HTMLElement = HTMLElement>(iconRef: RefObject<AnimatedIconHandle | null>) {
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    const t = timer;
    return () => window.clearTimeout(t.current);
  }, []);

  return useMemo(
    () => ({
      onPointerEnter: (e: PointerEvent<E>) => {
        if (e.pointerType !== "touch" && !reducedMotion()) iconRef.current?.startAnimation();
      },
      onPointerLeave: (e: PointerEvent<E>) => {
        if (e.pointerType !== "touch") iconRef.current?.stopAnimation();
      },
      onPointerDown: (e: PointerEvent<E>) => {
        if (e.pointerType === "touch") playOnce(iconRef.current, timer);
      },
      onFocus: () => playOnce(iconRef.current, timer),
    }),
    [iconRef],
  );
}

/** Plays the icon whenever `key` changes (e.g. a count updates or a tab becomes active). */
export function usePlayOnChange(iconRef: RefObject<AnimatedIconHandle | null>, key: unknown, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const timer = { current: undefined as number | undefined };
    playOnce(iconRef.current, timer);
    return () => window.clearTimeout(timer.current);
  }, [iconRef, key, enabled]);
}

/** An icon that plays by itself every `every` ms, starting after `delay` ms. Decorative and live UI only. */
export function LoopIcon({
  icon: Icon,
  every = 4200,
  delay = 0,
  size,
  className,
}: {
  icon: AnimatedIcon;
  every?: number;
  delay?: number;
  size?: number;
  className?: string;
}) {
  const ref = useRef<AnimatedIconHandle>(null);
  useEffect(() => {
    if (reducedMotion()) return;
    const timer = { current: undefined as number | undefined };
    let interval: number | undefined;
    const start = window.setTimeout(() => {
      playOnce(ref.current, timer, 1400);
      interval = window.setInterval(() => playOnce(ref.current, timer, 1400), every);
    }, delay);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(interval);
      window.clearTimeout(timer.current);
    };
  }, [every, delay]);
  return <Icon ref={ref} size={size} className={className} aria-hidden />;
}
