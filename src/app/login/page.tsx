"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FlowLayout } from "@/components/shell";
import { isValidPhone, MpinSetup, OtpStep, PhoneInput, StepHeader } from "@/components/flow";
import { Button, DigitInput, Field } from "@/components/ui";
import { actions } from "@/lib/store";
import { uiActions } from "@/lib/ui";
import { useT } from "@/lib/world";

type Mode = "mpin" | "otpPhone" | "otp" | "forgotOtp" | "reset";

export default function LoginPage() {
  const t = useT();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("mpin");
  const [phone, setPhone] = useState("");
  const [mpin, setMpin] = useState("");
  const [tries, setTries] = useState(3);
  const [error, setError] = useState<string | null>(null);
  const [forgot, setForgot] = useState(false);

  const finish = (id: string) => {
    actions.login(id);
    router.push("/home");
  };

  const accountFor = () => {
    if (!isValidPhone(phone)) {
      setError(t("auth.phoneInvalid"));
      return null;
    }
    const acc = actions.findByPhone(phone);
    if (!acc) {
      setError(t("auth.noSuchAccount"));
      return null;
    }
    return acc;
  };

  const submitMpin = () => {
    setError(null);
    const acc = accountFor();
    if (!acc) return;
    if (acc.mpin === mpin) return finish(acc.id);
    const left = tries - 1;
    setTries(left);
    setMpin("");
    if (left <= 0) {
      setError(t("auth.locked"));
      setMode("otp");
    } else setError(t("auth.wrongMpin", { n: left }));
  };

  if (mode === "otp" || mode === "forgotOtp") {
    return (
      <FlowLayout>
        <StepHeader title={t("auth.otpTitle")} onBack={() => setMode(forgot ? "mpin" : "otpPhone")} />
        <OtpStep
          phone={phone}
          onChangeNumber={() => setMode("otpPhone")}
          onVerified={() => {
            const acc = actions.findByPhone(phone);
            if (!acc) return;
            if (forgot) setMode("reset");
            else finish(acc.id);
          }}
        />
      </FlowLayout>
    );
  }

  if (mode === "reset") {
    return (
      <FlowLayout>
        <StepHeader title={t("auth.resetMpinTitle")} subtitle={t("auth.setMpinSubtitle")} />
        <MpinSetup
          onDone={(pin) => {
            const acc = actions.findByPhone(phone);
            if (!acc) return;
            actions.updateAccount(acc.id, { mpin: pin });
            uiActions.toast(t("auth.mpinReset"));
            finish(acc.id);
          }}
        />
      </FlowLayout>
    );
  }

  const otpOnly = mode === "otpPhone";
  return (
    <FlowLayout>
      <StepHeader
        title={t("auth.loginTitle")}
        subtitle={otpOnly ? t("register.phoneSubtitle") : t("auth.loginSubtitle")}
        onBack={() => router.push("/")}
      />
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (otpOnly) {
            setError(null);
            if (accountFor()) setMode("otp");
          } else submitMpin();
        }}
      >
        <PhoneInput
          value={phone}
          onChange={(v) => {
            setPhone(v);
            setError(null);
          }}
        />
        {!otpOnly && (
          <Field label={t("auth.mpin")}>
            <DigitInput length={4} value={mpin} onChange={setMpin} secret label={t("auth.mpin")} invalid={!!error} />
          </Field>
        )}
        {error && (
          <p role="alert" className="text-sm font-medium text-danger">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={otpOnly ? phone.length !== 10 : phone.length !== 10 || mpin.length !== 4}>
          {otpOnly ? t("auth.sendOtp") : t("auth.loginButton")}
        </Button>
      </form>
      <div className="mt-5 flex flex-wrap justify-between gap-2 text-sm font-semibold">
        <button
          className="text-primary hover:underline"
          onClick={() => {
            setError(null);
            setForgot(false);
            setMode(otpOnly ? "mpin" : "otpPhone");
          }}
        >
          {otpOnly ? t("auth.useMpin") : t("auth.useOtp")}
        </button>
        {!otpOnly && (
          <button
            className="text-primary hover:underline"
            onClick={() => {
              setError(null);
              const acc = accountFor();
              if (acc) {
                setForgot(true);
                setMode("forgotOtp");
              }
            }}
          >
            {t("auth.forgotMpin")}
          </button>
        )}
      </div>
      <p className="mt-8 text-center text-[15px] text-muted">
        {t("auth.noAccount")}{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          {t("auth.createAccount")}
        </Link>
      </p>
      <p className="mt-6 rounded-xl bg-accent-soft px-3 py-2 text-center text-sm text-accent-strong">{t("auth.demoAccounts")}</p>
    </FlowLayout>
  );
}
