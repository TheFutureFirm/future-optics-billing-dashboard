"use client";

import React from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { IconListDetails, IconDownload } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { UnsupportedFeatureNotice } from "@/components/ui/UnsupportedFeatureNotice";

export default function AuditLogsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader
          title="System Audit Logs"
          subtitle="Track key operational events, admin actions, and workspace history."
        />
        <div className="bg-card/40 backdrop-blur-md border border-white/10 dark:border-border/60 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-normal text-foreground/45 uppercase tracking-[0.2em]">
                Audit Export
              </p>
              <p className="mt-2 text-sm text-foreground/60">
                Audit history is not yet exposed by the Ekinpay API for this workspace.
              </p>
            </div>
            <Button
              disabled
              className="h-10 border border-white/10 bg-card text-foreground rounded-xl text-xs font-normal uppercase tracking-[0.18em] gap-2 px-5 shadow-sm inline-flex items-center"
            >
              <IconDownload size={18} /> Export Logs
            </Button>
          </div>
        </div>
        <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl p-8 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="rounded-2xl bg-primary/10 p-3 text-primary">
              <IconListDetails size={24} />
            </div>
            <UnsupportedFeatureNotice
              title="Audit logs have been moved out of local storage"
              description="This page no longer displays locally persisted audit records. We will reconnect it once there is a supported upstream audit, activity, or security-events feed that can be synced from Ekinpay."
              details="Export is intentionally disabled to avoid producing incomplete or fabricated operational history."
              className="flex-1 border-0 bg-transparent p-0 shadow-none"
            />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
