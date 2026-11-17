"use client";

import { BriefcaseBusiness, HardHat } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FlowLayout } from "@/components/shell";
import { StepHeader } from "@/components/flow";
import { OptionCard } from "@/components/ui";
import { useT } from "@/lib/world";

export default function RegisterChoice() {
  const t = useT();
  const router = useRouter();
  return (
    <FlowLayout>
      <StepHeader title={t("register.chooseTitle")} onBack={() => router.push("/")} />
      <div className="space-y-3">
        <OptionCard
          title={t("register.hiring")}
          hint={t("register.hiringHint")}
          icon={<BriefcaseBusiness className="size-6" />}
          onClick={() => router.push("/register/employer")}
        />
        <OptionCard
          title={t("register.working")}
          hint={t("register.workingHint")}
          icon={<HardHat className="size-6" />}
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
