"use client";

import React from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { UnsupportedFeatureNotice } from "@/components/ui/UnsupportedFeatureNotice";
import { IconSparkles } from "@tabler/icons-react";

export default function WhatsNewPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">
        <DashboardHeader
          title="What's New"
          subtitle="Stay up to date with the latest product improvements, fixes, and releases."
        />
        <div className="rounded-2xl border border-white/10 bg-card p-8 shadow-sm">
          <div className="flex items-center gap-3 text-primary">
            <IconSparkles size={22} />
            <p className="text-sm font-normal tracking-[0.12em] uppercase">
              Product Updates
            </p>
          </div>
          <UnsupportedFeatureNotice
            title="Release notes are not sourced from Ekinpay yet"
            description="This page no longer renders app-local changelog seed data. We will restore live updates here once there is a supported upstream changelog or announcement feed to sync against."
            details="Until then, the dashboard intentionally avoids showing fabricated release history."
            className="mt-6"
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
