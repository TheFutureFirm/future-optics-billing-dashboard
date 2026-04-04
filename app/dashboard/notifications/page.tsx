"use client";

import React from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { UnsupportedFeatureNotice } from "@/components/ui/UnsupportedFeatureNotice";
import { IconBell, IconCheck, IconTrash } from "@tabler/icons-react";

export default function NotificationsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <DashboardHeader
            title="Notifications"
            subtitle="Review workspace alerts, system notices, and account activity."
          />
          <div className="flex bg-background/50 border border-white/10 rounded-xl p-1 w-fit">
            <button
              disabled
              className="px-4 py-1.5 rounded-lg text-sm font-normal tracking-[0.08em] bg-white/10 text-foreground/80"
            >
              All
            </button>
            <button
              disabled
              className="px-4 py-1.5 rounded-lg text-sm font-normal tracking-[0.08em] text-foreground/40"
            >
              Unread
            </button>
          </div>
        </div>
        <div className="bg-card border border-white/10 rounded-2xl p-6 shadow-sm min-h-[60vh]">
          <div className="flex items-center justify-between pb-4 border-b border-border/60 mb-6">
            <h2 className="text-lg font-normal tracking-[0.12em] text-foreground flex items-center gap-2">
              <IconBell size={20} className="text-primary" /> Recent Alerts
            </h2>
            <div className="flex items-center gap-3">
              <button
                disabled
                className="text-xs font-normal uppercase tracking-[0.18em] text-foreground/30 flex items-center gap-1.5"
              >
                <IconCheck size={16} /> Mark all read
              </button>
              <button
                disabled
                className="text-xs font-normal uppercase tracking-[0.18em] text-red-500/40 flex items-center gap-1.5"
              >
                <IconTrash size={16} /> Clear all
              </button>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center h-[22rem] rounded-xl border border-dashed border-border/60 bg-background/20 px-6 text-center">
            <IconBell size={48} className="mb-4 opacity-20 text-foreground/40" />
            <UnsupportedFeatureNotice
              title="Notification sync is not enabled yet"
              description="This screen no longer uses local seeded notification data. We will surface live notification history here once Ekinpay exposes a supported notifications or activity-feed endpoint for company dashboards."
              details="Mark-as-read and clear actions are intentionally disabled until the underlying provider API is available."
              className="max-w-2xl border-0 bg-transparent p-0 shadow-none"
            />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
