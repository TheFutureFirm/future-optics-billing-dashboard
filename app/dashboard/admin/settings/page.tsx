"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconBolt,
  IconDatabase,
  IconMail,
  IconReload,
  IconStack2,
} from "@tabler/icons-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { Button } from "@/components/ui/button";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  AdminPageSkeleton,
  AdminSectionCard,
  AdminStatCard,
  AdminStatusBadge,
} from "@/components/admin/AdminPrimitives";
import {
  createMockSuperAdminSettings,
  SettingsTabId,
  SuperAdminSettings,
  superAdminSettingsNav,
} from "@/lib/mock-data/super-admin";
import { usePersistedState } from "@/hooks/use-persisted-state";
import { AdminSettingsPayload } from "@/lib/api-client";
import {
  useAdminSettings,
  useAdminSettingsCategory,
  useUpdateAdminSettings,
  useUpdateAdminSettingsCategory,
  useVerifyAdminSettingsAction,
} from "@/lib/hooks/useApi";

const inputClass =
  "h-11 w-full rounded-2xl border border-white/10 bg-background/40 px-4 text-[13px] font-normal tracking-[0.08em] text-foreground outline-none transition-all focus:border-primary/30 focus:ring-1 focus:ring-primary/30";
const textAreaClass =
  "min-h-[116px] w-full rounded-2xl border border-white/10 bg-background/40 px-4 py-3 text-[13px] font-normal tracking-[0.08em] text-foreground outline-none transition-all focus:border-primary/30 focus:ring-1 focus:ring-primary/30";
const labelClass = "text-[10px] font-normal uppercase tracking-wide text-foreground/45";

function isSettingsTabId(value: string | null): value is SettingsTabId {
  return superAdminSettingsNav.some((item) => item.id === value);
}

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className="space-y-2">
      <span className={labelClass}>{label}</span>
      {children}
      {hint ? <p className="text-[11px] font-normal tracking-[0.08em] text-foreground/45">{hint}</p> : null}
    </label>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-background/30 px-4 py-4 text-left transition-all hover:border-primary/20 hover:bg-white/5"
    >
      <div className="space-y-1 pr-4">
        <p className="text-[13px] font-normal tracking-wide text-foreground">{label}</p>
        <p className="text-[11px] font-normal tracking-[0.08em] text-foreground/50">{description}</p>
      </div>
      <div className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", checked ? "bg-primary" : "bg-white/10")}>
        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform", checked ? "translate-x-5" : "translate-x-0.5")} />
      </div>
    </button>
  );
}

export default function AdminSettingsPage() {
  const pathname = usePathname();
  
  // Fetch settings from API
  const { data: apiSettings, isLoading: isLoadingSettings, isError: isErrorSettings } = useAdminSettings();
  const { mutateAsync: updateSettings, isPending: isSaving } = useUpdateAdminSettings();
  const { mutateAsync: verifyAction, isPending: isVerifyingAction } = useVerifyAdminSettingsAction("email");
  
  // Local state initialization with fallback to mock data
  const mockData = createMockSuperAdminSettings();
  const [settings, setSettings] = usePersistedState<SuperAdminSettings>(
    "future-admin-settings-state",
    (apiSettings as unknown as SuperAdminSettings) || mockData
  );
  const [savedSettings, setSavedSettings] = usePersistedState<SuperAdminSettings>(
    "future-admin-settings-baseline",
    (apiSettings as unknown as SuperAdminSettings) || mockData
  );
  
  const [isBooting, setIsBooting] = useState(true);
  const [actionState, setActionState] = useState<null | "email" | "pusher" | "captcha">(null);
  const [confirmFlush, setConfirmFlush] = useState(false);

  // Sync API data to local state when available
  useEffect(() => {
    if (apiSettings && !isLoadingSettings) {
      setSettings(apiSettings as unknown as SuperAdminSettings);
      setSavedSettings(apiSettings as unknown as SuperAdminSettings);
    }
  }, [apiSettings, isLoadingSettings, setSettings, setSavedSettings]);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsBooting(false), 450);
    return () => window.clearTimeout(timer);
  }, []);

  const activeTab = useMemo(() => {
    const segment = pathname?.split("/").pop() ?? null;
    return isSettingsTabId(segment) ? segment : "brand";
  }, [pathname]);

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(settings) !== JSON.stringify(savedSettings),
    [savedSettings, settings]
  );

  const updateSection = <K extends keyof SuperAdminSettings>(
    section: K,
    updates: Partial<SuperAdminSettings[K]>
  ) => {
    setSettings((current) => ({
      ...current,
      [section]: { ...current[section], ...updates },
    }));
  };

  const saveSettings = async () => {
    try {
      await updateSettings(settings as unknown as AdminSettingsPayload);
      setSavedSettings(JSON.parse(JSON.stringify(settings)) as SuperAdminSettings);
      toast.success("Platform settings saved", {
        description: "Configuration changes have been applied to the current workspace.",
      });
    } catch (error) {
      toast.error("Failed to save settings", {
        description: error instanceof Error ? error.message : "An error occurred",
      });
    }
  };

  const resetChanges = () => {
    setSettings(JSON.parse(JSON.stringify(savedSettings)) as SuperAdminSettings);
    toast.info("Unsaved changes cleared");
  };

  const runAction = async (type: "email" | "pusher" | "captcha") => {
    setActionState(type);
    try {
      // Map to actual settings section for verification
      const payload = type === "email" ? settings.email : type === "pusher" ? settings.pusher : settings.recaptcha;
      await verifyAction(payload);
      const copy = {
        email: "Email delivery settings verified",
        pusher: "Realtime delivery channel is available",
        captcha: "Security validation completed successfully",
      };
      toast.success(copy[type]);
    } catch (error) {
      toast.error("Verification failed", {
        description: error instanceof Error ? error.message : "Unable to verify settings",
      });
    } finally {
      setActionState(null);
    }
  };

  const updatePaymentGateway = (key: keyof SuperAdminSettings["payment"]["supportedGateways"], checked: boolean) => {
    setSettings((current) => ({
      ...current,
      payment: {
        ...current.payment,
        supportedGateways: {
          ...current.payment.supportedGateways,
          [key]: checked,
        },
      },
    }));
  };

  const stampCache = (field: "lastFlushAt" | "lastWarmAt") => {
    const next = new Date().toLocaleString();
    setSettings((current) => ({ ...current, cache: { ...current.cache, [field]: next } }));
    setSavedSettings((current) => ({ ...current, cache: { ...current.cache, [field]: next } }));
  };

  const activeGateways = Object.values(settings.payment.supportedGateways).filter(Boolean).length;
  const liveToggles = [
    settings.brand.useCompactLogo,
    settings.payment.autoSuspendOverdue,
    settings.pusher.enableSystemAlerts,
    settings.recaptcha.enabled,
    settings.cookie.enabled,
    settings.cache.pageCacheEnabled,
  ].filter(Boolean).length;

  const panel = {
    brand: (
      <div className="space-y-6">
        <AdminSectionCard title="Brand Identity" description="Keep naming, copy, and support touchpoints aligned with the rest of the dashboard shell.">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field label="Platform Name"><input className={inputClass} value={settings.brand.platformName} onChange={(event) => updateSection("brand", { platformName: event.target.value })} /></Field>
            <Field label="Short Name"><input className={inputClass} value={settings.brand.shortName} onChange={(event) => updateSection("brand", { shortName: event.target.value })} /></Field>
            <Field label="Support Email"><input className={inputClass} value={settings.brand.supportEmail} onChange={(event) => updateSection("brand", { supportEmail: event.target.value })} /></Field>
            <Field label="Support Portal"><input className={inputClass} value={settings.brand.supportPortal} onChange={(event) => updateSection("brand", { supportPortal: event.target.value })} /></Field>
            <Field label="Accent Hex"><input className={inputClass} value={settings.brand.accentHex} onChange={(event) => updateSection("brand", { accentHex: event.target.value })} /></Field>
            <Field label="Legal Company"><input className={inputClass} value={settings.brand.legalCompany} onChange={(event) => updateSection("brand", { legalCompany: event.target.value })} /></Field>
            <div className="md:col-span-2"><Field label="Login Headline"><textarea className={textAreaClass} value={settings.brand.loginHeadline} onChange={(event) => updateSection("brand", { loginHeadline: event.target.value })} /></Field></div>
          </div>
        </AdminSectionCard>
        <AdminSectionCard title="Experience Defaults" description="Keep public and sign-in surfaces consistent with the platform brand and access flow.">
          <div className="space-y-4">
            <ToggleRow label="Compact logo mode" description="Prefer the logo mark in narrow rails and auth screens." checked={settings.brand.useCompactLogo} onChange={(checked) => updateSection("brand", { useCompactLogo: checked })} />
            <ToggleRow label="Maintenance mode" description="Use the maintenance shell on public routes when needed." checked={settings.brand.maintenanceMode} onChange={(checked) => updateSection("brand", { maintenanceMode: checked })} />
          </div>
        </AdminSectionCard>
      </div>
    ),
    email: (
      <div className="space-y-6">
        <AdminSectionCard
          title="SMTP Channel"
          description="Confirm sender identity, delivery routing, and recovery handling from one place."
          action={<Button type="button" onClick={() => runAction("email")} disabled={actionState === "email" || isSaving} className="h-10 cursor-pointer rounded-xl bg-primary/10 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-primary shadow-none hover:bg-primary/20">{actionState === "email" ? "Checking..." : "Send Test"}</Button>}
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field label="Sender Name"><input className={inputClass} value={settings.email.senderName} onChange={(event) => updateSection("email", { senderName: event.target.value })} /></Field>
            <Field label="Sender Email"><input className={inputClass} value={settings.email.senderEmail} onChange={(event) => updateSection("email", { senderEmail: event.target.value })} /></Field>
            <Field label="Reply To"><input className={inputClass} value={settings.email.replyTo} onChange={(event) => updateSection("email", { replyTo: event.target.value })} /></Field>
            <Field label="Encryption"><select className={cn(inputClass, "cursor-pointer appearance-none")} value={settings.email.encryption} onChange={(event) => updateSection("email", { encryption: event.target.value })}><option>TLS</option><option>SSL</option><option>None</option></select></Field>
            <Field label="SMTP Host"><input className={inputClass} value={settings.email.smtpHost} onChange={(event) => updateSection("email", { smtpHost: event.target.value })} /></Field>
            <Field label="SMTP Port"><input className={cn(inputClass, "font-mono")} value={settings.email.smtpPort} onChange={(event) => updateSection("email", { smtpPort: event.target.value })} /></Field>
            <Field label="Username"><input className={inputClass} value={settings.email.username} onChange={(event) => updateSection("email", { username: event.target.value })} /></Field>
            <Field label="Password"><input className={inputClass} value={settings.email.password} onChange={(event) => updateSection("email", { password: event.target.value })} /></Field>
            <div className="md:col-span-2"><Field label="Test Recipient"><input className={inputClass} value={settings.email.testRecipient} onChange={(event) => updateSection("email", { testRecipient: event.target.value })} /></Field></div>
          </div>
        </AdminSectionCard>
      </div>
    ),
    payment: (
      <div className="space-y-6">
        <AdminSectionCard title="Billing Defaults" description="These fields shape the rules used across plans, orders, and company billing views.">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field label="Currency"><select className={cn(inputClass, "cursor-pointer appearance-none")} value={settings.payment.currency} onChange={(event) => updateSection("payment", { currency: event.target.value })}><option>KES</option><option>USD</option><option>EUR</option></select></Field>
            <Field label="Invoice Prefix"><input className={inputClass} value={settings.payment.invoicePrefix} onChange={(event) => updateSection("payment", { invoicePrefix: event.target.value })} /></Field>
            <Field label="Grace Period Days"><input type="number" className={cn(inputClass, "font-mono")} value={settings.payment.gracePeriodDays} onChange={(event) => updateSection("payment", { gracePeriodDays: Number(event.target.value) })} /></Field>
            <Field label="Tax Rate"><input type="number" className={cn(inputClass, "font-mono")} value={settings.payment.taxRate} onChange={(event) => updateSection("payment", { taxRate: Number(event.target.value) })} /></Field>
          </div>
          <div className="mt-5 space-y-4">
            <ToggleRow label="Allow manual credits" description="Show credit-based actions in admin workflows." checked={settings.payment.allowManualCredits} onChange={(checked) => updateSection("payment", { allowManualCredits: checked })} />
            <ToggleRow label="Auto-suspend overdue companies" description="Move overdue companies into suspended status after the grace window closes." checked={settings.payment.autoSuspendOverdue} onChange={(checked) => updateSection("payment", { autoSuspendOverdue: checked })} />
          </div>
        </AdminSectionCard>
        <AdminSectionCard title="Gateway Availability" description="These toggles define which billing affordances appear across the admin UI.">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <ToggleRow label="Mpesa" description="Primary collection path." checked={settings.payment.supportedGateways.mpesa} onChange={(checked) => updatePaymentGateway("mpesa", checked)} />
            <ToggleRow label="Stripe" description="Card-based fallback path." checked={settings.payment.supportedGateways.stripe} onChange={(checked) => updatePaymentGateway("stripe", checked)} />
            <ToggleRow label="Card checkout" description="Show card payment actions in order flows." checked={settings.payment.supportedGateways.card} onChange={(checked) => updatePaymentGateway("card", checked)} />
            <ToggleRow label="Bank transfer" description="Make manual settlement available for approved billing workflows." checked={settings.payment.supportedGateways.bankTransfer} onChange={(checked) => updatePaymentGateway("bankTransfer", checked)} />
          </div>
        </AdminSectionCard>
      </div>
    ),
    pusher: (
      <div className="space-y-6">
        <AdminSectionCard
          title="Realtime Credentials"
          description="Manage the realtime channel settings used by support, communities, and alerts."
          action={<Button type="button" onClick={() => runAction("pusher")} disabled={actionState === "pusher" || isSaving} className="h-10 cursor-pointer rounded-xl bg-primary/10 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-primary shadow-none hover:bg-primary/20">{actionState === "pusher" ? "Checking..." : "Ping Channel"}</Button>}
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field label="App ID"><input className={cn(inputClass, "font-mono")} value={settings.pusher.appId} onChange={(event) => updateSection("pusher", { appId: event.target.value })} /></Field>
            <Field label="Key"><input className={cn(inputClass, "font-mono")} value={settings.pusher.key} onChange={(event) => updateSection("pusher", { key: event.target.value })} /></Field>
            <Field label="Cluster"><input className={inputClass} value={settings.pusher.cluster} onChange={(event) => updateSection("pusher", { cluster: event.target.value })} /></Field>
            <ToggleRow label="Force TLS" description="Use encrypted transport for platform events." checked={settings.pusher.forceTLS} onChange={(checked) => updateSection("pusher", { forceTLS: checked })} />
          </div>
        </AdminSectionCard>
        <AdminSectionCard title="Event Routing" description="Control which current UI surfaces receive platform-level realtime events.">
          <div className="space-y-4">
            <ToggleRow label="Support events" description="Typing, resolve, and attachment state." checked={settings.pusher.enableSupportEvents} onChange={(checked) => updateSection("pusher", { enableSupportEvents: checked })} />
            <ToggleRow label="Community events" description="Presence, rooms, and message broadcasting." checked={settings.pusher.enableCommunityEvents} onChange={(checked) => updateSection("pusher", { enableCommunityEvents: checked })} />
            <ToggleRow label="System alerts" description="Broadcast billing, operations, and account notifications." checked={settings.pusher.enableSystemAlerts} onChange={(checked) => updateSection("pusher", { enableSystemAlerts: checked })} />
          </div>
        </AdminSectionCard>
      </div>
    ),
    recaptcha: (
      <div className="space-y-6">
        <AdminSectionCard
          title="Guard Rails"
          description="Control sign-in and recovery protection rules across public entry points."
          action={<Button type="button" onClick={() => runAction("captcha")} disabled={actionState === "captcha" || isSaving} className="h-10 cursor-pointer rounded-xl bg-primary/10 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-primary shadow-none hover:bg-primary/20">{actionState === "captcha" ? "Checking..." : "Validate"}</Button>}
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <ToggleRow label="Enable captcha" description="Master switch for auth-facing routes." checked={settings.recaptcha.enabled} onChange={(checked) => updateSection("recaptcha", { enabled: checked })} />
            <Field label="Provider"><input className={inputClass} value={settings.recaptcha.provider} onChange={(event) => updateSection("recaptcha", { provider: event.target.value })} /></Field>
            <Field label="Site Key"><input className={cn(inputClass, "font-mono")} value={settings.recaptcha.siteKey} onChange={(event) => updateSection("recaptcha", { siteKey: event.target.value })} /></Field>
            <Field label="Secret Key"><input className={cn(inputClass, "font-mono")} value={settings.recaptcha.secretKey} onChange={(event) => updateSection("recaptcha", { secretKey: event.target.value })} /></Field>
            <Field label="Score Threshold"><input className={cn(inputClass, "font-mono")} value={settings.recaptcha.scoreThreshold} onChange={(event) => updateSection("recaptcha", { scoreThreshold: event.target.value })} /></Field>
          </div>
        </AdminSectionCard>
        <AdminSectionCard title="Protected Routes" description="Choose the entry points that should always enforce verification.">
          <div className="space-y-4">
            <ToggleRow label="Protect login" description="Admin and company sign-in routes." checked={settings.recaptcha.protectLogin} onChange={(checked) => updateSection("recaptcha", { protectLogin: checked })} />
            <ToggleRow label="Protect register" description="Company onboarding and registration." checked={settings.recaptcha.protectRegister} onChange={(checked) => updateSection("recaptcha", { protectRegister: checked })} />
            <ToggleRow label="Protect forgot password" description="Recovery requests and reset initiation." checked={settings.recaptcha.protectForgotPassword} onChange={(checked) => updateSection("recaptcha", { protectForgotPassword: checked })} />
          </div>
        </AdminSectionCard>
      </div>
    ),
    cookie: (
      <div className="space-y-6">
        <AdminSectionCard title="Consent Banner" description="Shape the legal and consent surface across public and sign-in experiences.">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <ToggleRow label="Enable banner" description="Show the banner on public and auth routes." checked={settings.cookie.enabled} onChange={(checked) => updateSection("cookie", { enabled: checked })} />
            <ToggleRow label="Require explicit consent" description="Block non-essential scripts until a decision is made." checked={settings.cookie.requireConsent} onChange={(checked) => updateSection("cookie", { requireConsent: checked })} />
            <div className="md:col-span-2"><Field label="Banner Title"><input className={inputClass} value={settings.cookie.bannerTitle} onChange={(event) => updateSection("cookie", { bannerTitle: event.target.value })} /></Field></div>
            <div className="md:col-span-2"><Field label="Banner Copy"><textarea className={textAreaClass} value={settings.cookie.bannerCopy} onChange={(event) => updateSection("cookie", { bannerCopy: event.target.value })} /></Field></div>
            <Field label="Cookie Policy URL"><input className={inputClass} value={settings.cookie.policyUrl} onChange={(event) => updateSection("cookie", { policyUrl: event.target.value })} /></Field>
            <Field label="Privacy URL"><input className={inputClass} value={settings.cookie.privacyUrl} onChange={(event) => updateSection("cookie", { privacyUrl: event.target.value })} /></Field>
          </div>
        </AdminSectionCard>
        <AdminSectionCard title="Default Permissions" description="Choose the default consent posture for optional categories.">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <ToggleRow label="Analytics by default" description="Preselect analytics when consent is optional." checked={settings.cookie.analyticsByDefault} onChange={(checked) => updateSection("cookie", { analyticsByDefault: checked })} />
            <ToggleRow label="Marketing by default" description="Preselect marketing cookies in low-friction campaigns." checked={settings.cookie.marketingByDefault} onChange={(checked) => updateSection("cookie", { marketingByDefault: checked })} />
          </div>
        </AdminSectionCard>
      </div>
    ),
    cache: (
      <div className="space-y-6">
        <AdminSectionCard title="Cache Health" description="Track cache freshness and keep operational controls available to administrators.">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field label="Asset Version"><input className={cn(inputClass, "font-mono")} value={settings.cache.assetVersion} onChange={(event) => updateSection("cache", { assetVersion: event.target.value })} /></Field>
            <Field label="Query Cache Window"><input className={cn(inputClass, "font-mono")} value={settings.cache.queryCacheWindow} onChange={(event) => updateSection("cache", { queryCacheWindow: event.target.value })} /></Field>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <ToggleRow label="Enable page cache" description="Keep admin surfaces warm between navigations." checked={settings.cache.pageCacheEnabled} onChange={(checked) => updateSection("cache", { pageCacheEnabled: checked })} />
            <div className="rounded-2xl border border-white/10 bg-background/30 p-4">
              <p className={labelClass}>Last Operations</p>
              <div className="mt-3 space-y-2 text-[12px] font-normal tracking-[0.08em] text-foreground/60 font-mono">
                <p>Last flush: {settings.cache.lastFlushAt}</p>
                <p>Last warm: {settings.cache.lastWarmAt}</p>
              </div>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">{settings.cache.namespaces.map((namespace) => <AdminStatusBadge key={namespace} label={namespace} tone="muted" />)}</div>
        </AdminSectionCard>
        <AdminSectionCard title="Danger Zone" description="Keep high-impact maintenance actions deliberate and fully confirmed." action={<Button type="button" onClick={() => { stampCache("lastWarmAt"); toast.success("Cache refresh started"); }} className="h-10 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-foreground/70 shadow-none hover:bg-white/10">Warm Cache</Button>}>
          <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5">
            <p className="text-[13px] font-normal tracking-wide text-foreground">Flush platform cache</p>
            <p className="mt-2 text-[12px] font-normal tracking-[0.08em] text-foreground/55">Clear cached responses and prompt a fresh platform-wide data rebuild.</p>
            <div className="mt-5"><Button type="button" onClick={() => setConfirmFlush(true)} className="h-10 cursor-pointer rounded-xl bg-rose-500 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-white shadow-lg shadow-rose-500/20 hover:bg-rose-600">Flush Cache</Button></div>
          </div>
        </AdminSectionCard>
      </div>
    ),
  }[activeTab];

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 mt-10 lg:mt-0">
        {isBooting ? (
          <AdminPageSkeleton stats={4} sections={2} />
        ) : (
          <>
            <DashboardHeader title="System Settings" subtitle="Global platform configuration, delivery controls, and operational safeguards." />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              <AdminStatCard label="Configured Modules" value={superAdminSettingsNav.length} helper="Core platform configuration areas available to administrators." icon={IconStack2} accent="primary" />
              <AdminStatCard label="Live Toggles" value={liveToggles} helper="Active switches across product, security, and cache." icon={IconBolt} accent="emerald" />
              <AdminStatCard label="Gateways Enabled" value={activeGateways} helper="Available across plans, orders, and company billing workflows." icon={IconMail} accent="amber" />
              <AdminStatCard label="Last Flush" value={settings.cache.lastFlushAt.split(",")[0]} helper="Most recent platform-wide cache refresh." icon={IconDatabase} accent="sky" />
            </div>

            <div className="w-full border-t border-border/60 pt-12" />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="xl:col-span-4">
                <AdminSectionCard title="Configuration Areas" description="This rail mirrors the reference layout while keeping state and status close.">
                  <div className="space-y-2">
                    {superAdminSettingsNav.map((item) => {
                      const isActive = activeTab === item.id;
                      return (
                        <Link
                          key={item.id}
                          href={`/dashboard/admin/settings/${item.id}`}
                          className={cn(
                            "flex w-full cursor-pointer items-center justify-between rounded-2xl border px-4 py-4 text-left transition-all",
                            isActive ? "border-primary/30 bg-primary/10 text-white shadow-lg shadow-primary/10" : "border-white/10 bg-background/20 text-foreground/70 hover:border-primary/20 hover:bg-white/5"
                          )}
                        >
                          <div className="space-y-1 pr-4">
                            <p className="text-[13px] font-normal tracking-wide">{item.label}</p>
                            <p className={cn("text-[11px] font-normal tracking-[0.08em]", isActive ? "text-white/65" : "text-foreground/45")}>{item.description}</p>
                          </div>
                          <AdminStatusBadge label={item.status} tone={isActive ? "primary" : "muted"} />
                        </Link>
                      );
                    })}
                  </div>
                </AdminSectionCard>
              </div>

              <div className="xl:col-span-8">
                <div className="space-y-6">
                  {panel}

                  <div className="sticky bottom-4 z-10 rounded-3xl border border-white/10 bg-card/75 px-5 py-4 backdrop-blur-3xl">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div className="space-y-1">
                        <p className="text-[11px] font-normal uppercase tracking-wide text-foreground/40">Save State</p>
                        <p className="text-[12px] font-normal tracking-[0.08em] text-foreground/55">{hasUnsavedChanges ? "You have unsaved changes in this configuration area." : "No pending changes. Saved values are currently in effect."}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button type="button" onClick={resetChanges} disabled={!hasUnsavedChanges || isSaving} className="h-10 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-foreground/70 shadow-none hover:bg-white/10"><IconReload size={16} /> Reset</Button>
                        <Button type="button" onClick={saveSettings} disabled={!hasUnsavedChanges || isSaving} className="h-10 cursor-pointer rounded-xl bg-primary px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20 hover:bg-primary/90">{isSaving ? "Saving..." : "Save Changes"}</Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      <ConfirmationModal
        isOpen={confirmFlush}
        onClose={() => setConfirmFlush(false)}
        onConfirm={() => { stampCache("lastFlushAt"); setConfirmFlush(false); toast.success("Platform cache flushed"); }}
        title="Flush Platform Cache"
        message="This action clears platform cache immediately and should only be used when you need fresh responses across the dashboard."
        confirmLabel="Flush Cache"
        cancelLabel="Cancel"
        variant="danger"
      />
    </DashboardLayout>
  );
}
