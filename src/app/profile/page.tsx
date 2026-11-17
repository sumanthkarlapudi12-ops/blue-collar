"use client";

import { BadgeCheck, LogOut, MapPin, Pencil, RotateCcw, ShieldCheck, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { formatPhone, LocationPicker, type PickedLocation } from "@/components/flow";
import { AppShell, LanguageSwitcher, useRequireSession } from "@/components/shell";
import { WorkerTile } from "@/components/tiles";
import { Button, buttonClasses, Card, Modal, Toggle } from "@/components/ui";
import { Portrait } from "@/components/visuals";
import { actions, useStore } from "@/lib/store";
import { uiActions } from "@/lib/ui";
import { accountToWorker, areaWithCity, catName, dateLabel, payLabel, useT } from "@/lib/world";

export default function ProfilePage() {
  return (
    <AppShell>
      <Profile />
    </AppShell>
  );
}

function Row({ label, children, action }: { label: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 border-b border-border px-4 py-3.5 last:border-0">
      <div className="min-w-0 flex-1">
        <div className="text-xs font-medium text-muted">{label}</div>
        <div className="text-[15px] font-semibold">{children}</div>
      </div>
      {action}
    </div>
  );
}

function Profile() {
  const account = useRequireSession();
  const t = useT();
  const router = useRouter();
  const { lang } = useStore();
  const [disclaimer, setDisclaimer] = useState(false);
  const [locOpen, setLocOpen] = useState(false);
  const [loc, setLoc] = useState<PickedLocation | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  if (!account) return null;
  const me = accountToWorker(account);
  const isEmployee = account.role === "employee";
  const available = account.available !== false;

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-6">
      <h1 className="text-2xl font-bold">{t("profilePage.title")}</h1>

      <Card className="flex items-center gap-4 p-4">
        {me ? (
          <Portrait worker={me} className="size-20 shrink-0" rounded="rounded-2xl" />
        ) : (
          <span className="flex size-20 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-3xl font-bold text-primary">
            {account.name[0]}
          </span>
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xl font-bold">
            <span className="truncate">{account.name}</span>
            {account.idVerified && <BadgeCheck className="size-5 shrink-0 fill-primary text-white" aria-label={t("common.verified")} />}
          </div>
          <div className="text-sm text-muted">
            {isEmployee ? t("role.employee") : t("role.employer")} · +91 {formatPhone(account.phone)}
          </div>
          <div className="text-xs text-muted">{t("profilePage.memberSince", { date: dateLabel(lang, account.createdAt) })}</div>
        </div>
      </Card>

      {isEmployee && (
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <div className="font-semibold">{t("profilePage.available")}</div>
              <p className="text-sm text-muted">{available && account.profile ? t("profilePage.availableOn") : t("profilePage.availableOff")}</p>
            </div>
            <Toggle
              checked={available && !!account.profile}
              label={t("profilePage.available")}
              onChange={(v) => {
                if (!account.profile) return router.push("/profile-setup");
                if (v) setDisclaimer(true);
                else actions.updateAccount(account.id, { available: false });
              }}
            />
          </div>
          {account.profile && me ? (
            <div className="mt-4 grid grid-cols-[120px_1fr] gap-4 border-t border-border pt-4 sm:grid-cols-[150px_1fr]">
              <div>
                <div className="mb-2 text-xs font-medium text-muted">{t("profilePage.preview")}</div>
                <WorkerTile worker={{ ...me, status: available ? "online" : "offline" }} onOpen={() => uiActions.openDetail(me.id)} />
              </div>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-muted">{t("home.yourWork")}: </span>
                  <span className="font-semibold">{account.categories?.map((c) => catName(t, c)).join(", ")}</span>
                </div>
                <div>
                  <span className="text-muted">{t("detail.expectedPay")}: </span>
                  <span className="font-semibold">{payLabel(t, account.profile.pay)}</span>
                </div>
                <div>
                  <span className="text-muted">{t("detail.languages")}: </span>
                  <span className="font-semibold">{account.profile.languages.map((l) => t(`lang.${l}`)).join(", ")}</span>
                </div>
                <Link href="/profile-setup" className={buttonClasses("secondary", "sm", "mt-2")}>
                  <Pencil className="size-4" />
                  {t("profilePage.editProfile")}
                </Link>
              </div>
            </div>
          ) : (
            <Link href="/profile-setup" className={buttonClasses("primary", "md", "mt-4 w-full")}>
              {t("profile.finish")}
            </Link>
          )}
        </Card>
      )}

      <Card>
        {!isEmployee && (
          <Row label={t("profilePage.business")}>
            {account.employerType === "household"
              ? t("biz.household")
              : `${account.businessName} · ${t(`biz.${account.businessType ?? "retail_shop"}` as never)}`}
          </Row>
        )}
        <Row
          label={t("profilePage.location")}
          action={
            <Button size="sm" variant="secondary" onClick={() => setLocOpen(true)}>
              {t("profilePage.change")}
            </Button>
          }
        >
          <span className="flex items-center gap-1.5">
            <MapPin className="size-4 text-primary" aria-hidden />
            {areaWithCity(t, account.regionId)}
          </span>
        </Row>
        <Row
          label={t("register.idTitle")}
          action={
            !account.idVerified && (
              <Button
                size="sm"
                disabled={verifying}
                onClick={() => {
                  setVerifying(true);
                  setTimeout(() => {
                    actions.updateAccount(account.id, { idVerified: true });
                    setVerifying(false);
                    uiActions.toast(t("register.idVerified"));
                  }, 1200);
                }}
              >
                <ShieldCheck className="size-4" />
                {verifying ? t("register.idVerifying") : t("profilePage.verifyNow")}
              </Button>
            )
          }
        >
          {account.idVerified ? t("common.verified") : t("common.notVerified")}
        </Row>
        <Row label={t("common.language")} action={<LanguageSwitcher />}>
          {""}
        </Row>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          onClick={() => {
            actions.logout();
            router.push("/");
          }}
        >
          <LogOut className="size-4" />
          {t("common.signOut")}
        </Button>
        <Button variant="ghost" onClick={() => setResetOpen(true)}>
          <RotateCcw className="size-4" />
          {t("profilePage.reset")}
        </Button>
      </div>

      <Modal
        open={disclaimer}
        onClose={() => setDisclaimer(false)}
        title={t("profilePage.disclaimerTitle")}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDisclaimer(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="success"
              onClick={() => {
                actions.updateAccount(account.id, { available: true, hiredAt: undefined, searchingSince: Date.now() });
                setDisclaimer(false);
                uiActions.toast(t("profilePage.availableOn"));
              }}
            >
              {t("profilePage.turnOn")}
            </Button>
          </>
        }
      >
        <div className="flex gap-3 rounded-xl bg-away/10 p-3 text-[15px]">
          <TriangleAlert className="mt-0.5 size-5 shrink-0 text-away" aria-hidden />
          <p>{t("profilePage.disclaimer")}</p>
        </div>
      </Modal>

      <Modal
        open={locOpen}
        onClose={() => setLocOpen(false)}
        title={t("register.locationTitle")}
        footer={
          <>
            <Button variant="secondary" onClick={() => setLocOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              disabled={!loc}
              onClick={() => {
                if (loc) actions.updateAccount(account.id, { regionId: loc.regionId, lat: loc.lat, lng: loc.lng });
                setLocOpen(false);
              }}
            >
              {t("common.save")}
            </Button>
          </>
        }
      >
        <p className="mb-3 text-sm text-muted">{t("register.locationSubtitle")}</p>
        <LocationPicker value={loc} onChange={setLoc} />
      </Modal>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title={t("profilePage.reset")}
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                actions.resetDemo();
                router.push("/");
              }}
            >
              {t("profilePage.reset")}
            </Button>
          </>
        }
      >
        <p className="text-[15px] text-muted">{t("profilePage.resetBody")}</p>
      </Modal>
    </div>
  );
}
