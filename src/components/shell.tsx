"use client";

import clsx from "clsx";
import { Gem, PartyPopper } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LANGS } from "@/lib/i18n";
import { DEFAULT_FILTERS, computeMatches } from "@/lib/match";
import { actions, useAccountData, useSession, useStore } from "@/lib/store";
import { accountToWorker, areaName, useT, useWorld } from "@/lib/world";
import { Portrait, Logo } from "./visuals";
import { useIconTriggers, usePlayOnChange, type AnimatedIcon, type AnimatedIconHandle } from "./animated";
import { InfoStrip } from "./info-strip";
import { BellIcon } from "./icons/bell";
import { BriefcaseBusinessIcon } from "./icons/briefcase-business";
import { ClipboardCheckIcon } from "./icons/clipboard-check";
import { HomeIcon } from "./icons/home";
import { MessageCircleIcon } from "./icons/message-circle";
import { UserIcon } from "./icons/user";

export function LanguageSwitcher({ className }: { className?: string }) {
  const { lang } = useStore();
  const t = useT();
  return (
    <div role="group" aria-label={t("common.language")} className={clsx("flex rounded-xl border border-border bg-card p-0.5", className)}>
      {LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          onClick={() => actions.setLang(l.id)}
          aria-pressed={lang === l.id}
          aria-label={l.label}
          title={l.label}
          className={clsx(
            "h-8 min-w-9 rounded-lg px-2 text-sm font-semibold transition-colors",
            lang === l.id ? "bg-primary text-white" : "text-muted hover:text-text",
          )}
        >
          <span className="sm:hidden">{l.short}</span>
          <span className="hidden sm:inline">{l.label}</span>
        </button>
      ))}
    </div>
  );
}

function useUnreadCount() {
  const data = useAccountData();
  return useMemo(() => {
    let n = 0;
    for (const [peer, msgs] of Object.entries(data.conversations)) {
      const read = data.reads?.[peer] ?? 0;
      n += msgs.filter((m) => m.from === "them" && m.at > read).length;
    }
    return n;
  }, [data]);
}

function Notifications() {
  const t = useT();
  const account = useSession();
  const world = useWorld();
  const { jobs } = useStore();
  const unread = useUnreadCount();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const bellRef = useRef<AnimatedIconHandle>(null);
  const bellTriggers = useIconTriggers<HTMLButtonElement>(bellRef);

  const newMatches = useMemo(() => {
    if (!account) return 0;
    const job = jobs.find((j) => j.id === account.activeJobId) ?? null;
    return computeMatches(world, account, job, DEFAULT_FILTERS).newTodayInRange;
  }, [account, world, jobs]);

  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  const total = (newMatches > 0 ? 1 : 0) + (unread > 0 ? 1 : 0);
  // Ring the bell when something new arrives.
  usePlayOnChange(bellRef, total, total > 0);
  if (!account) return null;
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={t("nav.notifications")}
        aria-expanded={open}
        {...bellTriggers}
        className="relative flex size-10 items-center justify-center rounded-full hover:bg-primary-soft hover:text-primary"
      >
        <BellIcon ref={bellRef} size={20} aria-hidden />
        {total > 0 && (
          <span className="absolute top-1.5 right-1.5 flex size-4 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-on-accent ring-2 ring-card">
            {total}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-72 rounded-2xl border border-border bg-card p-2 shadow-xl shadow-primary/10">
          {total === 0 && <p className="p-3 text-sm text-muted">{t("notif.none")}</p>}
          {newMatches > 0 && (
            <button
              className="w-full rounded-xl p-3 text-left text-sm hover:bg-bg"
              onClick={() => {
                setOpen(false);
                router.push("/home?new=1");
              }}
            >
              {t("notif.newMatches", { n: newMatches, area: areaName(t, account.regionId) })}
            </button>
          )}
          {unread > 0 && (
            <button
              className="w-full rounded-xl p-3 text-left text-sm hover:bg-bg"
              onClick={() => {
                setOpen(false);
                router.push("/messages");
              }}
            >
              {t("notif.messages", { n: unread })}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

interface NavItem {
  href: string;
  label: string;
  icon: AnimatedIcon;
  badge?: number;
}

export function useNavItems(): NavItem[] {
  const account = useSession();
  const t = useT();
  const unread = useUnreadCount();
  if (!account) return [];
  return [
    { href: "/home", label: t("nav.home"), icon: HomeIcon },
    account.role === "employer"
      ? { href: "/my-jobs", label: t("nav.myJobs"), icon: BriefcaseBusinessIcon }
      : { href: "/applications", label: t("nav.applications"), icon: ClipboardCheckIcon },
    { href: "/messages", label: t("nav.messages"), icon: MessageCircleIcon, badge: unread },
    { href: "/profile", label: t("nav.profile"), icon: UserIcon },
  ];
}

/** A nav link whose icon plays on hover / tap, and once when its page opens. */
function NavLink({ item, active, variant }: { item: NavItem; active: boolean; variant: "top" | "bottom" }) {
  const iconRef = useRef<AnimatedIconHandle>(null);
  const triggers = useIconTriggers<HTMLAnchorElement>(iconRef);
  usePlayOnChange(iconRef, active, active);
  const Icon = item.icon;
  if (variant === "top") {
    return (
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        {...triggers}
        className={clsx(
          "relative flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors",
          active ? "bg-primary-soft text-primary" : "text-muted hover:bg-bg hover:text-text",
        )}
      >
        <Icon ref={iconRef} size={16} aria-hidden />
        {item.label}
        {!!item.badge && <span className="rounded-full bg-accent px-1.5 text-[11px] font-bold text-on-accent">{item.badge}</span>}
      </Link>
    );
  }
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      {...triggers}
      className={clsx(
        "relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold",
        active ? "text-primary" : "text-muted",
      )}
    >
      {active && <span className="bg-brand absolute inset-x-6 top-0 h-[3px] rounded-b-full" aria-hidden />}
      <span className={clsx("flex h-7 w-12 items-center justify-center rounded-full transition-colors", active && "bg-primary-soft")}>
        <Icon ref={iconRef} size={20} aria-hidden />
      </span>
      <span className="max-w-full truncate px-1">{item.label}</span>
      {!!item.badge && (
        <span className="absolute top-1.5 left-1/2 ml-2 rounded-full bg-accent px-1.5 text-[10px] font-bold text-on-accent ring-2 ring-card">
          {item.badge}
        </span>
      )}
    </Link>
  );
}

/** Shows which zone the user is in: the fun worker zone or the premium employer zone. */
function ZoneBadge({ role }: { role: "employer" | "employee" }) {
  const t = useT();
  const Icon = role === "employer" ? Gem : PartyPopper;
  return (
    <span className="hidden items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-xs font-bold text-primary sm:inline-flex">
      <Icon className="size-3.5" aria-hidden />
      {t(role === "employer" ? "role.employer" : "role.employee")}
    </span>
  );
}

/** Redirects to the welcome page when nobody is logged in. */
export function useRequireSession() {
  const account = useSession();
  const router = useRouter();
  useEffect(() => {
    if (!account) router.replace("/");
  }, [account, router]);
  return account;
}

export function AppShell({ children, fullHeight }: { children: ReactNode; fullHeight?: boolean }) {
  const account = useRequireSession();
  const t = useT();
  const pathname = usePathname();
  const nav = useNavItems();
  const me = account ? accountToWorker(account) : null;
  if (!account) return null;
  return (
    <div className={clsx("flex flex-col", fullHeight ? "h-dvh" : "min-h-dvh")}>
      <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-card/75 px-3 backdrop-blur-md sm:px-5">
        <span className="bg-brand absolute inset-x-0 top-0 h-[3px]" aria-hidden />
        <Link href="/home" className="flex items-center gap-2">
          <Logo />
          <span className="hidden text-lg font-bold text-text sm:inline">{t("app.name")}</span>
          <ZoneBadge role={account.role} />
        </Link>
        <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="Main">
          {nav.map((n) => (
            <NavLink key={n.href} item={n} active={pathname === n.href} variant="top" />
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <LanguageSwitcher />
          <Notifications />
          <Link href="/profile" aria-label={t("nav.profile")} className="hidden rounded-full sm:block">
            {me ? (
              <Portrait worker={me} className="size-9" rounded="rounded-full" />
            ) : (
              <span className="bg-hero flex size-9 items-center justify-center rounded-full font-bold text-white ring-2 ring-primary-soft">
                {account.name[0]}
              </span>
            )}
          </Link>
        </div>
      </header>
      <InfoStrip />
      <main className={clsx("flex-1", fullHeight ? "min-h-0" : "pb-20 md:pb-0")}>{children}</main>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-border bg-card/85 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-16px_rgb(16_12_40/0.25)] backdrop-blur-md md:hidden"
      >
        {nav.map((n) => (
          <NavLink key={n.href} item={n} active={pathname === n.href} variant="bottom" />
        ))}
      </nav>
    </div>
  );
}

/** Simple centred layout for sign-in and setup flows. */
export function FlowLayout({ children, onClose }: { children: ReactNode; onClose?: () => void }) {
  const t = useT();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="relative flex h-16 items-center gap-3 border-b border-border bg-card/75 px-3 backdrop-blur-md sm:px-5">
        <span className="bg-brand absolute inset-x-0 top-0 h-[3px]" aria-hidden />
        <Link href="/" className="flex items-center gap-2">
          <Logo />
          <span className="text-lg font-bold text-text">{t("app.name")}</span>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <LanguageSwitcher />
          {onClose && (
            <button onClick={onClose} className="h-10 rounded-xl px-3 text-sm font-semibold text-muted hover:bg-bg">
              {t("common.close")}
            </button>
          )}
        </div>
      </header>
      <main className="flex flex-1 justify-center px-4 py-6 sm:py-10">
        <div className="w-full max-w-lg">{children}</div>
      </main>
    </div>
  );
}
