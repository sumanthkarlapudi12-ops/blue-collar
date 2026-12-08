"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { useIconTriggers, type AnimatedIcon, type AnimatedIconHandle } from "@/components/animated";
import { BriefcaseBusinessIcon } from "@/components/icons/briefcase-business";
import { HammerIcon } from "@/components/icons/hammer";
import { FlowLayout } from "@/components/shell";
import { StepHeader } from "@/components/flow";
import { OptionCard } from "@/components/ui";
import type { Role } from "@/lib/types";
import { useT } from "@/lib/world";

export default function RegisterChoice() {
  const t = useT();
  const router = useRouter();
  return (
    <FlowLayout>
      <StepHeader title={t("register.chooseTitle")} onBack={() => router.push("/")} />
      <div className="space-y-3">
        <RoleOption
          zone="employer"
          icon={BriefcaseBusinessIcon}
          title={t("register.hiring")}
          hint={t("register.hiringHint")}
          onClick={() => router.push("/register/employer")}
        />
        <RoleOption
          zone="employee"
          icon={HammerIcon}
          title={t("register.working")}
          hint={t("register.workingHint")}
          onClick={() => router.push("/register/employee")}
        />
      </div>
      <p className="mt-8 text-center text-[15px] text-muted">
        {t("auth.haveAccount")}{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          {t("welcome.login")}
        </Link>
      </p>
    </FlowLayout>
  );
}

/** Each choice is shown in the colours of the zone it leads to. */
function RoleOption({
  zone,
  icon: Icon,
  title,
  hint,
  onClick,
}: {
  zone: Role;
  icon: AnimatedIcon;
  title: string;
  hint: string;
  onClick: () => void;
}) {
  const iconRef = useRef<AnimatedIconHandle>(null);
  const triggers = useIconTriggers<HTMLButtonElement>(iconRef);
  return (
    <OptionCard
      data-zone={zone}
      title={title}
      hint={hint}
      icon={<Icon ref={iconRef} size={24} aria-hidden />}
      onClick={onClick}
      {...triggers}
    />
  );
}
