"use client";

import React from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { IconSettings } from "@tabler/icons-react";

export default function AdminSettingsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <DashboardHeader 
          title="System Settings" 
          subtitle="Global platform configurations and API credentials." 
        />

        <div className="flex flex-col items-center justify-center py-24 rounded-3xl border border-dashed border-border/60 bg-card/40">
          <IconSettings size={48} stroke={1.5} className="text-foreground/20 mb-4" />
          <h2 className="text-xl font-medium mb-2">Settings Module Coming Soon</h2>
          <p className="text-sm font-medium text-foreground/50 max-w-sm text-center">
            Manage global platform-wide settings such as default themes, email SMTP providers, and global M-pesa Paybill integration settings.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
