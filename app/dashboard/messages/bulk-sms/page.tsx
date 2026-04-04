"use client";

import React from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { IconSend, IconClock, IconPlus } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { UnsupportedFeatureNotice } from "@/components/ui/UnsupportedFeatureNotice";

export default function BulkSMSPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader subtitle="Send, schedule, and review bulk SMS campaigns across the workspace." />
        <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl overflow-hidden shadow-sm">
          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 p-4 border-b border-white/10 dark:border-border/60 bg-background/30">
            <Button
              disabled
              className="h-10 bg-primary hover:bg-primary-hover text-white rounded-[4px] text-xs font-normal uppercase tracking-[0.18em] gap-2 px-5 transition-all shadow-lg shadow-primary/20"
            >
              <IconSend size={16} /> Send Bulk SMS
            </Button>
            <Button
              disabled
              className="h-10 bg-primary hover:bg-primary-hover text-white rounded-[4px] text-xs font-normal uppercase tracking-[0.18em] gap-2 px-5 transition-all shadow-lg shadow-primary/20"
            >
              <IconClock size={16} /> Delivery Reports
            </Button>
            <Button
              disabled
              className="h-10 bg-primary hover:bg-primary-hover text-white rounded-[4px] text-xs font-normal uppercase tracking-[0.18em] gap-2 px-5 transition-all shadow-lg shadow-primary/20"
            >
              <IconPlus size={16} /> Create SMS Template
            </Button>
          </div>
          <div className="p-6">
            <UnsupportedFeatureNotice
              title="Bulk SMS is awaiting an Ekinpay campaign endpoint"
              description="This page no longer queues SMS campaigns into local storage. Campaign creation, delivery reports, and template management will be re-enabled here once the provider exposes supported bulk messaging endpoints for the company dashboard."
              details="The SMS-related customer actions that Ekinpay already supports remain available through customer detail workflows."
            />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
