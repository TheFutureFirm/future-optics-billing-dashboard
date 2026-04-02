"use client";

import React from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { IconUsers } from "@tabler/icons-react";

export default function AdminReferralPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 mt-10 lg:mt-0">
        <DashboardHeader 
          title="Referral Program" 
          subtitle="Manage ISP-to-ISP referral bonuses and payouts." 
        />

        <div className="flex flex-col items-center justify-center py-24 rounded-3xl border border-dashed border-border/60 bg-card/40">
          <IconUsers size={48} stroke={1.5} className="text-foreground/20 mb-4" />
          <h2 className="text-xl font-medium mb-2">Referrals Module Coming Soon</h2>
          <p className="text-sm font-medium text-foreground/50 max-w-sm text-center">
            Track successful referrals, calculate commissions, and approve payouts to companies referring new business to Future Billing.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
