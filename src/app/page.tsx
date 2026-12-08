"use client";

import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type CSSProperties } from "react";
import { LoopIcon, useIconTriggers, type AnimatedIcon, type AnimatedIconHandle } from "@/components/animated";
import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { BriefcaseBusinessIcon } from "@/components/icons/briefcase-business";
import { ConstructionIcon } from "@/components/icons/construction";
import { CookingPotIcon } from "@/components/icons/cooking-pot";
import { HammerIcon } from "@/components/icons/hammer";
import { MapPinIcon } from "@/components/icons/map-pin";
import { PhoneCallIcon } from "@/components/icons/phone-call";
import { ShieldCheckIcon } from "@/components/icons/shield-check";
import { SparklesIcon } from "@/components/icons/sparkles";
import { SprayCanIcon } from "@/components/icons/spray-can";
import { TruckIcon } from "@/components/icons/truck";
import { WrenchIcon } from "@/components/icons/wrench";
import { FlowLayout } from "@/components/shell";
import { buttonClasses } from "@/components/ui";
import { actions, DEMO_EMPLOYEE_ID, DEMO_EMPLOYER_ID, useSession } from "@/lib/store";
import type { Role } from "@/lib/types";
import { useT } from "@/lib/world";

/** The trades that float across the hero, each in a glass tile. */
const TOOLS: { icon: AnimatedIcon; rot: string; className?: string }[] = [
  { icon: HammerIcon, rot: "-8deg" },
  { icon: WrenchIcon, rot: "6deg", className: "mt-4" },
  { icon: TruckIcon, rot: "-3deg" },
  { icon: CookingPotIcon, rot: "8deg", className: "mt-4" },
  { icon: SprayCanIcon, rot: "-6deg", className: "hidden min-[380px]:flex" },
  { icon: ConstructionIcon, rot: "5deg", className: "mt-4 hidden sm:flex" },
];

export default function Welcome() {
  const t = useT();
  const router = useRouter();
  const account = useSession();
  const arrowRef = useRef<AnimatedIconHandle>(null);
  const registerTriggers = useIconTriggers<HTMLAnchorElement>(arrowRef);

  useEffect(() => {
    if (account) router.replace("/home");
  }, [account, router]);

  const demo = (id: string) => {
    actions.login(id);
    router.push("/home");
  };

  return (
    <FlowLayout>
      <div className="space-y-7">
        <section className="bg-hero relative overflow-hidden rounded-3xl p-6 text-white shadow-glow sm:p-8">
          {/* Soft colour blooms for depth, kept off the text. */}
          <span className="bg-deco-1/35 pointer-events-none absolute -top-20 -right-16 size-56 rounded-full blur-3xl" aria-hidden />
          <span className="bg-deco-2/30 pointer-events-none absolute -right-10 -bottom-24 size-48 rounded-full blur-3xl" aria-hidden />
          <span className="pointer-events-none absolute -right-6 -bottom-6 text-white/10" aria-hidden>
            <LoopIcon icon={SparklesIcon} size={140} every={7000} delay={2500} />
          </span>

          <div className="relative flex items-start gap-2.5" aria-hidden>
            {TOOLS.map((tool, i) => (
              <span
                key={i}
                className={clsx(
                  "bc-float flex size-11 items-center justify-center rounded-2xl bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-sm sm:size-12",
                  tool.className,
                )}
                style={{ "--bc-rot": tool.rot, animationDelay: `${i * -0.9}s` } as CSSProperties}
              >
                <LoopIcon icon={tool.icon} size={22} every={TOOLS.length * 1300} delay={600 + i * 1300} />
              </span>
            ))}
          </div>

          <h1 className="relative mt-7 text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">{t("welcome.title")}</h1>
          <p className="relative mt-3 max-w-md text-base text-white/90 sm:text-lg">{t("welcome.subtitle")}</p>
        </section>

        <ul className="space-y-2.5">
          {[
            { icon: MapPinIcon, text: t("welcome.point1") },
            { icon: PhoneCallIcon, text: t("welcome.point2") },
            { icon: ShieldCheckIcon, text: t("welcome.point3") },
          ].map((p, i) => (
            <Point key={p.text} icon={p.icon} text={p.text} delay={1200 + i * 900} />
          ))}
        </ul>

        <div className="grid gap-3 sm:grid-cols-2">
          <Link href="/register" {...registerTriggers} className={buttonClasses("primary", "lg", "w-full")}>
            {t("welcome.register")}
            <ArrowRightIcon ref={arrowRef} size={18} aria-hidden />
          </Link>
          <Link href="/login" className={buttonClasses("secondary", "lg", "w-full")}>
            {t("welcome.login")}
          </Link>
        </div>

        <section className="space-y-3">
          <h2 className="flex items-center gap-2 font-semibold">
            <span className="text-primary">
              <LoopIcon icon={SparklesIcon} size={18} every={5000} delay={1800} />
            </span>
            {t("welcome.demoTitle")}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <DemoCard
              zone="employer"
              icon={BriefcaseBusinessIcon}
              title={t("welcome.demoEmployer")}
              hint={t("welcome.demoEmployerHint")}
              badge={t("role.employer")}
              onClick={() => demo(DEMO_EMPLOYER_ID)}
            />
            <DemoCard
              zone="employee"
              icon={HammerIcon}
              title={t("welcome.demoEmployee")}
              hint={t("welcome.demoEmployeeHint")}
              badge={t("role.employee")}
              onClick={() => demo(DEMO_EMPLOYEE_ID)}
            />
          </div>
          <p className="text-xs text-muted">{t("common.mockNote")}</p>
        </section>
      </div>
    </FlowLayout>
  );
}

function Point({ icon: Icon, text, delay }: { icon: AnimatedIcon; text: string; delay: number }) {
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-border bg-card p-2.5 pr-4 text-[15px] font-medium shadow-soft">
      <span className="bg-hero flex size-10 shrink-0 items-center justify-center rounded-xl text-white shadow-glow">
        <LoopIcon icon={Icon} size={20} every={6000} delay={delay} />
      </span>
      {text}
    </li>
  );
}

/** A demo login card painted in its own zone's colours, so people can see both zones from the front door. */
function DemoCard({
  zone,
  icon: Icon,
  title,
  hint,
  badge,
  onClick,
}: {
  zone: Role;
  icon: AnimatedIcon;
  title: string;
  hint: string;
  badge: string;
  onClick: () => void;
}) {
  const iconRef = useRef<AnimatedIconHandle>(null);
  const arrowRef = useRef<AnimatedIconHandle>(null);
  const icon = useIconTriggers<HTMLButtonElement>(iconRef);
  const arrow = useIconTriggers<HTMLButtonElement>(arrowRef);
  return (
    <button
      type="button"
      data-zone={zone}
      onClick={onClick}
      onPointerEnter={(e) => {
        icon.onPointerEnter(e);
        arrow.onPointerEnter(e);
      }}
      onPointerLeave={(e) => {
        icon.onPointerLeave(e);
        arrow.onPointerLeave(e);
      }}
      onPointerDown={icon.onPointerDown}
      onFocus={icon.onFocus}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-4 pt-5 text-left shadow-soft transition-[box-shadow,transform,border-color] outline-none hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-glow focus-visible:ring-3 focus-visible:ring-primary/40"
    >
      <span className="bg-brand absolute inset-x-0 top-0 h-1" aria-hidden />
      <span className="flex items-center justify-between">
        <span className="bg-hero flex size-12 items-center justify-center rounded-2xl text-white shadow-glow">
          <Icon ref={iconRef} size={24} aria-hidden />
        </span>
        <span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-bold text-primary">{badge}</span>
      </span>
      <span className="mt-3 block font-semibold">{title}</span>
      <span className="mt-0.5 block text-sm text-muted">{hint}</span>
      <span className="mt-3 flex items-center gap-1 text-sm font-semibold text-primary">
        <ArrowRightIcon ref={arrowRef} size={18} aria-hidden />
      </span>
    </button>
  );
}
