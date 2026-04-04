"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  IconBolt,
  IconDatabase,
  IconMail,
  IconStack2,
} from "@tabler/icons-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { Button } from "@/components/ui/button";
import {
  AdminSectionCard,
  AdminStatCard,
  AdminStatusBadge,
} from "@/components/admin/AdminPrimitives";
import type { AdminSettingsPayload } from "@/lib/api-client";
import { useAdminSettings, useUpdateAdminSettings } from "@/lib/hooks/useApi";
import { toast } from "sonner";

const inputClass =
  "h-11 w-full rounded-2xl border border-white/10 bg-background/40 px-4 text-[13px] font-normal tracking-[0.08em] text-foreground outline-none transition-all focus:border-primary/30 focus:ring-1 focus:ring-primary/30";
const textAreaClass =
  "min-h-[116px] w-full rounded-2xl border border-white/10 bg-background/40 px-4 py-3 text-[13px] font-normal tracking-[0.08em] text-foreground outline-none transition-all focus:border-primary/30 focus:ring-1 focus:ring-primary/30";
const labelClass = "text-[10px] font-normal uppercase tracking-wide text-foreground/45";

function emptySettings(): AdminSettingsPayload {
  return {
    brand: {
      platformName: "",
      shortName: "",
      supportEmail: "",
      supportPortal: "",
      accentHex: "",
      loginHeadline: "",
      legalCompany: "",
      maintenanceMode: false,
      useCompactLogo: false,
    },
    email: {
      senderName: "",
      senderEmail: "",
      replyTo: "",
      smtpHost: "",
      smtpPort: "",
      encryption: "TLS",
      username: "",
      password: "",
      testRecipient: "",
    },
    payment: {
      currency: "KES",
      invoicePrefix: "",
      gracePeriodDays: 0,
      taxRate: 0,
      allowManualCredits: false,
      autoSuspendOverdue: false,
      supportedGateways: {
        mpesa: false,
        stripe: false,
        card: false,
        bankTransfer: false,
      },
    },
    pusher: {
      appId: "",
      key: "",
      cluster: "",
      forceTLS: false,
      enableSupportEvents: false,
      enableCommunityEvents: false,
      enableSystemAlerts: false,
    },
    recaptcha: {
      enabled: false,
      provider: "",
      siteKey: "",
      secretKey: "",
      scoreThreshold: "",
      protectLogin: false,
      protectRegister: false,
      protectForgotPassword: false,
    },
    cookie: {
      enabled: false,
      requireConsent: false,
      analyticsByDefault: false,
      marketingByDefault: false,
      bannerTitle: "",
      bannerCopy: "",
      policyUrl: "",
      privacyUrl: "",
    },
    cache: {
      pageCacheEnabled: false,
      queryCacheWindow: "",
      assetVersion: "",
      lastFlushAt: "",
      lastWarmAt: "",
      namespaces: [],
    },
  };
}

function ToggleRow({
  label,
  checked,
  onChange,
  description,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  description: string;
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
      <div className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? "bg-primary" : "bg-white/10"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${checked ? "translate-x-5" : "translate-x-0.5"}`} />
      </div>
    </button>
  );
}

export default function AdminSettingsPage() {
  const { data: apiSettings, isLoading } = useAdminSettings();
  const { mutateAsync: updateSettings, isPending: isSaving } = useUpdateAdminSettings();
  const [settings, setSettings] = useState<AdminSettingsPayload>(emptySettings);
  const [baseline, setBaseline] = useState<AdminSettingsPayload>(emptySettings);

  useEffect(() => {
    if (apiSettings) {
      setSettings(apiSettings);
      setBaseline(apiSettings);
    }
  }, [apiSettings]);

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(settings) !== JSON.stringify(baseline),
    [baseline, settings]
  );

  async function saveSettings() {
    try {
      const saved = await updateSettings(settings);
      setSettings(saved);
      setBaseline(saved);
      toast.success("Platform settings saved");
    } catch (error) {
      toast.error("Unable to save settings", {
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      });
    }
  }

  const activeGateways = Object.values(settings.payment.supportedGateways).filter(Boolean).length;
  const liveToggles = [
    settings.brand.useCompactLogo,
    settings.brand.maintenanceMode,
    settings.payment.allowManualCredits,
    settings.payment.autoSuspendOverdue,
    settings.cookie.enabled,
    settings.cache.pageCacheEnabled,
  ].filter(Boolean).length;

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 mt-10 lg:mt-0">
        <DashboardHeader
          title="System Settings"
          subtitle="Live admin settings from Ekinpay with direct save support and no local mock fallbacks."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <AdminStatCard label="Configured Modules" value={7} helper="Brand, email, payment, security, and cache settings." icon={IconStack2} accent="primary" />
          <AdminStatCard label="Live Toggles" value={liveToggles} helper="Enabled switches across the returned settings payload." icon={IconBolt} accent="emerald" />
          <AdminStatCard label="Gateways Enabled" value={activeGateways} helper="Payment gateways currently marked available." icon={IconMail} accent="amber" />
          <AdminStatCard label="Last Flush" value={settings.cache.lastFlushAt || "N/A"} helper="Latest cache metadata returned by Ekinpay." icon={IconDatabase} accent="sky" />
        </div>

        <div className="w-full border-t border-border/60 pt-12" />

        {isLoading ? (
          <div className="rounded-3xl border border-white/10 bg-card/40 p-6 text-sm text-foreground/55">
            Loading live admin settings...
          </div>
        ) : (
          <div className="space-y-6">
            <AdminSectionCard title="Brand Identity" description="Core naming, support touchpoints, and login messaging.">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <label className="space-y-2"><span className={labelClass}>Platform Name</span><input className={inputClass} value={settings.brand.platformName} onChange={(event) => setSettings({ ...settings, brand: { ...settings.brand, platformName: event.target.value } })} /></label>
                <label className="space-y-2"><span className={labelClass}>Short Name</span><input className={inputClass} value={settings.brand.shortName} onChange={(event) => setSettings({ ...settings, brand: { ...settings.brand, shortName: event.target.value } })} /></label>
                <label className="space-y-2"><span className={labelClass}>Support Email</span><input className={inputClass} value={settings.brand.supportEmail} onChange={(event) => setSettings({ ...settings, brand: { ...settings.brand, supportEmail: event.target.value } })} /></label>
                <label className="space-y-2"><span className={labelClass}>Support Portal</span><input className={inputClass} value={settings.brand.supportPortal} onChange={(event) => setSettings({ ...settings, brand: { ...settings.brand, supportPortal: event.target.value } })} /></label>
                <label className="space-y-2"><span className={labelClass}>Accent Hex</span><input className={inputClass} value={settings.brand.accentHex} onChange={(event) => setSettings({ ...settings, brand: { ...settings.brand, accentHex: event.target.value } })} /></label>
                <label className="space-y-2"><span className={labelClass}>Legal Company</span><input className={inputClass} value={settings.brand.legalCompany} onChange={(event) => setSettings({ ...settings, brand: { ...settings.brand, legalCompany: event.target.value } })} /></label>
                <label className="space-y-2 md:col-span-2"><span className={labelClass}>Login Headline</span><textarea className={textAreaClass} value={settings.brand.loginHeadline} onChange={(event) => setSettings({ ...settings, brand: { ...settings.brand, loginHeadline: event.target.value } })} /></label>
              </div>
              <div className="mt-5 space-y-4">
                <ToggleRow label="Compact logo mode" checked={settings.brand.useCompactLogo} onChange={(value) => setSettings({ ...settings, brand: { ...settings.brand, useCompactLogo: value } })} description="Prefer the compact brand mark in tighter layouts." />
                <ToggleRow label="Maintenance mode" checked={settings.brand.maintenanceMode} onChange={(value) => setSettings({ ...settings, brand: { ...settings.brand, maintenanceMode: value } })} description="Expose maintenance shell behavior on public entry points." />
              </div>
            </AdminSectionCard>

            <AdminSectionCard title="Email & Payment" description="Delivery defaults and billing configuration returned by Ekinpay.">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <label className="space-y-2"><span className={labelClass}>Sender Name</span><input className={inputClass} value={settings.email.senderName} onChange={(event) => setSettings({ ...settings, email: { ...settings.email, senderName: event.target.value } })} /></label>
                <label className="space-y-2"><span className={labelClass}>Sender Email</span><input className={inputClass} value={settings.email.senderEmail} onChange={(event) => setSettings({ ...settings, email: { ...settings.email, senderEmail: event.target.value } })} /></label>
                <label className="space-y-2"><span className={labelClass}>SMTP Host</span><input className={inputClass} value={settings.email.smtpHost} onChange={(event) => setSettings({ ...settings, email: { ...settings.email, smtpHost: event.target.value } })} /></label>
                <label className="space-y-2"><span className={labelClass}>SMTP Port</span><input className={inputClass} value={settings.email.smtpPort} onChange={(event) => setSettings({ ...settings, email: { ...settings.email, smtpPort: event.target.value } })} /></label>
                <label className="space-y-2"><span className={labelClass}>Currency</span><input className={inputClass} value={settings.payment.currency} onChange={(event) => setSettings({ ...settings, payment: { ...settings.payment, currency: event.target.value } })} /></label>
                <label className="space-y-2"><span className={labelClass}>Invoice Prefix</span><input className={inputClass} value={settings.payment.invoicePrefix} onChange={(event) => setSettings({ ...settings, payment: { ...settings.payment, invoicePrefix: event.target.value } })} /></label>
                <label className="space-y-2"><span className={labelClass}>Grace Period Days</span><input className={inputClass} type="number" value={settings.payment.gracePeriodDays} onChange={(event) => setSettings({ ...settings, payment: { ...settings.payment, gracePeriodDays: Number(event.target.value) } })} /></label>
                <label className="space-y-2"><span className={labelClass}>Tax Rate</span><input className={inputClass} type="number" value={settings.payment.taxRate} onChange={(event) => setSettings({ ...settings, payment: { ...settings.payment, taxRate: Number(event.target.value) } })} /></label>
              </div>
              <div className="mt-5 space-y-4">
                <ToggleRow label="Allow manual credits" checked={settings.payment.allowManualCredits} onChange={(value) => setSettings({ ...settings, payment: { ...settings.payment, allowManualCredits: value } })} description="Show manual credit flows in the admin workspace." />
                <ToggleRow label="Auto-suspend overdue companies" checked={settings.payment.autoSuspendOverdue} onChange={(value) => setSettings({ ...settings, payment: { ...settings.payment, autoSuspendOverdue: value } })} description="Let billing delinquency drive automatic company suspension." />
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {Object.entries(settings.payment.supportedGateways).map(([gateway, enabled]) => (
                  <AdminStatusBadge key={gateway} label={`${gateway}:${enabled ? "on" : "off"}`} tone={enabled ? "primary" : "muted"} />
                ))}
              </div>
            </AdminSectionCard>

            <AdminSectionCard title="Security & Cache" description="These settings are visible from Ekinpay, but test/verify actions are not currently exposed in the API surface.">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-background/25 p-4">
                  <p className={labelClass}>Captcha Provider</p>
                  <p className="mt-3 text-[13px] text-foreground">{settings.recaptcha.provider || "N/A"}</p>
                  <p className="mt-2 text-[12px] text-foreground/50">Login protected: {settings.recaptcha.protectLogin ? "Yes" : "No"}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-background/25 p-4">
                  <p className={labelClass}>Cookie Banner</p>
                  <p className="mt-3 text-[13px] text-foreground">{settings.cookie.bannerTitle || "N/A"}</p>
                  <p className="mt-2 text-[12px] text-foreground/50">Enabled: {settings.cookie.enabled ? "Yes" : "No"}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-background/25 p-4">
                  <p className={labelClass}>Cache Window</p>
                  <p className="mt-3 text-[13px] text-foreground">{settings.cache.queryCacheWindow || "N/A"}</p>
                  <p className="mt-2 text-[12px] text-foreground/50">Asset version: {settings.cache.assetVersion || "N/A"}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-background/25 p-4">
                  <p className={labelClass}>Realtime Cluster</p>
                  <p className="mt-3 text-[13px] text-foreground">{settings.pusher.cluster || "N/A"}</p>
                  <p className="mt-2 text-[12px] text-foreground/50">Support events: {settings.pusher.enableSupportEvents ? "On" : "Off"}</p>
                </div>
              </div>
            </AdminSectionCard>

            <div className="sticky bottom-4 z-10 rounded-3xl border border-white/10 bg-card/75 px-5 py-4 backdrop-blur-3xl">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="space-y-1">
                  <p className="text-[11px] font-normal uppercase tracking-wide text-foreground/40">Save State</p>
                  <p className="text-[12px] font-normal tracking-[0.08em] text-foreground/55">
                    {hasUnsavedChanges ? "You have unsaved live-setting changes." : "No pending changes."}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" onClick={() => setSettings(baseline)} disabled={!hasUnsavedChanges || isSaving} className="h-10 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-foreground/70 shadow-none hover:bg-white/10">Reset</Button>
                  <Button type="button" onClick={saveSettings} disabled={!hasUnsavedChanges || isSaving} className="h-10 cursor-pointer rounded-xl bg-primary px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20 hover:bg-primary/90">{isSaving ? "Saving..." : "Save Changes"}</Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
