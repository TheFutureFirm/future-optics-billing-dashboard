"use client";

import React from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";

export default function GeneralSettingsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-medium tracking-wide uppercase">
            General Settings
          </h1>
          <p className="text-muted-foreground mt-1 text-sm uppercase tracking-wider">
            Configure core system parameters.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card/50 backdrop-blur-sm h-[400px]" />
      </div>
    </DashboardLayout>
  );
}
