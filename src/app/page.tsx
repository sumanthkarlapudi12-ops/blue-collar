"use client";

import { BadgeCheck, BriefcaseBusiness, MapPinned, PhoneCall, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FlowLayout } from "@/components/shell";
import { buttonClasses } from "@/components/ui";
import { actions, DEMO_EMPLOYEE_ID, DEMO_EMPLOYER_ID, useSession } from "@/lib/store";
import { useT } from "@/lib/world";

export default function Welcome() {
  const t = useT();
  const router = useRouter();
  const account = useSession();

  useEffect(() => {
    if (account) router.replace("/home");
  }, [account, router]);

  const demo = (id: string) => {
    actions.login(id);
    router.push("/home");
  };

  return (
    <FlowLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold leading-tight text-text sm:text-4xl">{t("welcome.title")}</h1>
          <p className="mt-3 text-lg text-muted">{t("welcome.subtitle")}</p>
        </div>
        <ul className="space-y-3">
          {[
            { icon: MapPinned, text: t("welcome.point1") },
            { icon: PhoneCall, text: t("welcome.point2") },
            { icon: BadgeCheck, text: t("welcome.point3") },
          ].map((p) => (
            <li key={p.text} className="flex items-center gap-3 text-base">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <p.icon className="size-5" aria-hidden />
              </span>
              {p.text}
            </li>
          ))}
        </ul>
        <div className="grid gap-3 sm:grid-cols-2">
          <Link href="/register" className={buttonClasses("primary", "lg", "w-full")}>
            {t("welcome.register")}
          </Link>
          <Link href="/login" className={buttonClasses("secondary", "lg", "w-full")}>
            {t("welcome.login")}
          </Link>
        </div>
        <div className="rounded-2xl border border-dashed border-primary/40 bg-card p-4">
          <h2 className="font-semibold">{t("welcome.demoTitle")}</h2>
          <div className="mt-3 grid gap-2">
            <button
              onClick={() => demo(DEMO_EMPLOYER_ID)}
              className="flex items-center gap-3 rounded-xl border border-border p-3 text-left hover:border-primary/50 hover:bg-primary-soft"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-white">
                <BriefcaseBusiness className="size-5" aria-hidden />
              </span>
              <span>
                <span className="block font-semibold">{t("welcome.demoEmployer")}</span>
                <span className="block text-sm text-muted">{t("welcome.demoEmployerHint")}</span>
              </span>
            </button>
            <button
              onClick={() => demo(DEMO_EMPLOYEE_ID)}
              className="flex items-center gap-3 rounded-xl border border-border p-3 text-left hover:border-primary/50 hover:bg-primary-soft"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-white">
                <UserRound className="size-5" aria-hidden />
              </span>
              <span>
                <span className="block font-semibold">{t("welcome.demoEmployee")}</span>
                <span className="block text-sm text-muted">{t("welcome.demoEmployeeHint")}</span>
              </span>
            </button>
          </div>
          <p className="mt-3 text-xs text-muted">{t("common.mockNote")}</p>
        </div>
      </div>
    </FlowLayout>
  );
}
