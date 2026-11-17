"use client";

import clsx from "clsx";
import { BadgeCheck, Building2, CircleCheck, House, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BUSINESS_SUBTYPES,
  BUSINESS_TYPES,
  CATEGORY_IDS,
  type BusinessType,
  type CategoryId,
} from "@/lib/catalog";
import { actions, newId } from "@/lib/store";
import type { Account, Role } from "@/lib/types";
import { catName, useT } from "@/lib/world";
import {
  isValidPhone,
  LocationPicker,
  MpinSetup,
  OtpStep,
  phoneTaken,
  PhoneInput,
  StepHeader,
  type PickedLocation,
} from "./flow";
import { FlowLayout } from "./shell";
import { Button, Chip, Field, OptionCard, TextInput } from "./ui";
import { CategoryIcon } from "./visuals";

type Step = "name" | "phone" | "otp" | "mpin" | "employerType" | "categories" | "location" | "identity" | "done";

const EMPLOYER_STEPS: Step[] = ["name", "phone", "otp", "mpin", "employerType", "location"];
const EMPLOYEE_STEPS: Step[] = ["name", "phone", "otp", "mpin", "categories", "location", "identity"];

export function RegisterFlow({ role }: { role: Role }) {
  const t = useT();
  const router = useRouter();
  const steps = role === "employer" ? EMPLOYER_STEPS : EMPLOYEE_STEPS;
  const [step, setStep] = useState<Step>("name");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [mpin, setMpin] = useState("");
  const [employerType, setEmployerType] = useState<"business" | "household" | null>(null);
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType | null>(null);
  const [businessSub, setBusinessSub] = useState<string | null>(null);
  const [categories, setCategories] = useState<CategoryId[]>([]);
  const [location, setLocation] = useState<PickedLocation | null>(null);
  const [idState, setIdState] = useState<"none" | "verifying" | "verified">("none");
  const [adult, setAdult] = useState(false);

  const index = steps.indexOf(step);
  const next = () => setStep(steps[index + 1] ?? "done");
  const back = () => (index > 0 ? setStep(steps[index - 1]) : router.push("/register"));

  const create = () => {
    if (!location) return;
    const now = Date.now();
    const account: Account = {
      id: newId("acc"),
      role,
      name: name.trim(),
      phone,
      mpin,
      createdAt: now,
      searchingSince: now,
      regionId: location.regionId,
      lat: location.lat,
      lng: location.lng,
      idVerified: idState === "verified",
      ...(role === "employer"
        ? {
            employerType: employerType ?? "business",
            businessName: employerType === "household" ? "" : businessName.trim(),
            businessType: employerType === "household" ? "household" : businessType ?? "retail_shop",
            businessSub: businessSub ?? undefined,
          }
        : { categories, available: true }),
    };
    actions.createAccount(account);
    setStep("done");
  };

  const header = (title: string, subtitle?: string) => (
    <StepHeader step={index + 1} total={steps.length} onBack={back} title={title} subtitle={subtitle} />
  );

  let body: React.ReactNode = null;

  if (step === "name") {
    body = (
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim().length >= 2) next();
        }}
      >
        {header(t("register.nameTitle"))}
        <Field label={t("register.namePlaceholder")} hint={t("register.nameHint")}>
          <TextInput
            autoFocus
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("register.namePlaceholder")}
          />
        </Field>
        <Button type="submit" size="lg" className="w-full" disabled={name.trim().length < 2}>
          {t("common.continue")}
        </Button>
      </form>
    );
  } else if (step === "phone") {
    body = (
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!isValidPhone(phone)) return setPhoneError(t("auth.phoneInvalid"));
          if (phoneTaken(phone)) return setPhoneError(t("auth.phoneTaken"));
          next();
        }}
      >
        {header(t("register.phoneTitle"), t("register.phoneSubtitle"))}
        <PhoneInput
          value={phone}
          onChange={(v) => {
            setPhone(v);
            setPhoneError(null);
          }}
          error={phoneError ?? undefined}
        />
        <Button type="submit" size="lg" className="w-full" disabled={phone.length !== 10}>
          {t("auth.sendOtp")}
        </Button>
      </form>
    );
  } else if (step === "otp") {
    body = (
      <>
        {header(t("auth.otpTitle"))}
        <OtpStep phone={phone} onVerified={next} onChangeNumber={() => setStep("phone")} />
      </>
    );
  } else if (step === "mpin") {
    body = (
      <>
        {header(t("auth.setMpinTitle"), t("auth.setMpinSubtitle"))}
        <MpinSetup
          onDone={(pin) => {
            setMpin(pin);
            next();
          }}
        />
      </>
    );
  } else if (step === "employerType") {
    const subs = businessType ? BUSINESS_SUBTYPES[businessType] : employerType === "household" ? BUSINESS_SUBTYPES.household : undefined;
    const valid = employerType === "household" || (employerType === "business" && businessName.trim().length > 1 && !!businessType);
    body = (
      <div className="space-y-5">
        {header(t("register.employerTypeTitle"))}
        <div className="grid gap-3 sm:grid-cols-2">
          <OptionCard
            selected={employerType === "business"}
            title={t("register.business")}
            hint={t("register.businessHint")}
            icon={<Building2 className="size-6" />}
            onClick={() => {
              setEmployerType("business");
              setBusinessSub(null);
            }}
          />
          <OptionCard
            selected={employerType === "household"}
            title={t("register.household")}
            hint={t("register.householdHint")}
            icon={<House className="size-6" />}
            onClick={() => {
              setEmployerType("household");
              setBusinessType(null);
              setBusinessSub(null);
            }}
          />
        </div>
        {employerType === "business" && (
          <>
            <Field label={t("register.businessName")}>
              <TextInput
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder={t("register.businessNamePlaceholder")}
              />
            </Field>
            <Field label={t("register.businessType")}>
              <div className="flex flex-wrap gap-2">
                {BUSINESS_TYPES.filter((b) => b !== "household").map((b) => (
                  <Chip
                    key={b}
                    selected={businessType === b}
                    onClick={() => {
                      setBusinessType(b);
                      setBusinessSub(null);
                    }}
                  >
                    {t(`biz.${b}`)}
                  </Chip>
                ))}
              </div>
            </Field>
          </>
        )}
        {subs && (
          <Field label={employerType === "household" ? t("register.householdNeeds") : t("register.businessSub")}>
            <div className="flex flex-wrap gap-2">
              {subs.map((s) => (
                <Chip key={s} selected={businessSub === s} onClick={() => setBusinessSub(businessSub === s ? null : s)}>
                  {t(`bizSub.${s}` as never)}
                </Chip>
              ))}
            </div>
          </Field>
        )}
        <Button size="lg" className="w-full" disabled={!valid} onClick={next}>
          {t("common.continue")}
        </Button>
      </div>
    );
  } else if (step === "categories") {
    body = (
      <div className="space-y-5">
        {header(t("register.categoriesTitle"), t("register.categoriesSubtitle"))}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {CATEGORY_IDS.map((c) => {
            const selected = categories.includes(c);
            const full = categories.length >= 3 && !selected;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={selected}
                disabled={full}
                onClick={() => setCategories((cs) => (selected ? cs.filter((x) => x !== c) : [...cs, c]))}
                className={clsx(
                  "flex min-h-14 items-center gap-2 rounded-xl border-2 p-2.5 text-left text-sm font-semibold transition-colors",
                  selected ? "border-primary bg-primary-soft text-primary" : "border-border bg-card hover:border-primary/40",
                  full && "opacity-40",
                )}
              >
                <CategoryIcon id={c} className="size-5 shrink-0" />
                {catName(t, c)}
              </button>
            );
          })}
        </div>
        <Button size="lg" className="w-full" disabled={!categories.length} onClick={next}>
          {t("common.continue")}
        </Button>
      </div>
    );
  } else if (step === "location") {
    body = (
      <div className="space-y-5">
        {header(t("register.locationTitle"), t("register.locationSubtitle"))}
        <LocationPicker value={location} onChange={setLocation} />
        <Button size="lg" className="w-full" disabled={!location} onClick={role === "employer" ? create : next}>
          {role === "employer" ? t("register.createAccount") : t("common.continue")}
        </Button>
      </div>
    );
  } else if (step === "identity") {
    body = (
      <div className="space-y-5">
        {header(t("register.idTitle"), t("register.idSubtitle"))}
        {idState === "verified" ? (
          <div className="flex items-center gap-3 rounded-2xl bg-online/10 p-4 font-semibold text-online">
            <BadgeCheck className="size-6" aria-hidden />
            {t("register.idVerified")}
          </div>
        ) : (
          <Button
            variant="secondary"
            size="lg"
            className="w-full"
            disabled={idState === "verifying"}
            onClick={() => {
              setIdState("verifying");
              setTimeout(() => setIdState("verified"), 1400);
            }}
          >
            <ShieldCheck className="size-5 text-primary" />
            {idState === "verifying" ? t("register.idVerifying") : t("register.idDigilocker")}
          </Button>
        )}
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border bg-card p-4">
          <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} className="mt-1 size-5 accent-[var(--primary)]" />
          <span className="text-[15px]">{t("register.adult")}</span>
        </label>
        {!adult && <p className="text-sm text-muted">{t("register.adultRequired")}</p>}
        <Button size="lg" className="w-full" disabled={!adult || idState === "verifying"} onClick={create}>
          {idState === "verified" ? t("register.createAccount") : `${t("register.idLater")} · ${t("register.createAccount")}`}
        </Button>
      </div>
    );
  } else if (step === "done") {
    body = (
      <div className="space-y-6 text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-online/10 text-online">
          <CircleCheck className="size-9" aria-hidden />
        </div>
        <div>
          <h1 className="text-2xl font-bold">{t("register.doneTitle", { name: name.trim().split(" ")[0] })}</h1>
          <p className="mt-2 text-base text-muted">
            {role === "employer" ? t("register.doneEmployer") : t("register.doneEmployee")}
          </p>
        </div>
        <div className="grid gap-3">
          <Button size="lg" onClick={() => router.push(role === "employer" ? "/post-job" : "/profile-setup")}>
            {role === "employer" ? t("register.postNow") : t("register.profileNow")}
          </Button>
          <Button size="lg" variant="secondary" onClick={() => router.push("/home")}>
            {t("register.later")}
          </Button>
        </div>
      </div>
    );
  }

  return <FlowLayout>{body}</FlowLayout>;
}
