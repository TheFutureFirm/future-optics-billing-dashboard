"use client";

import React from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { IconTicket } from "@tabler/icons-react";

export default function AdminCouponsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <DashboardHeader 
          title="Discount Coupons" 
          subtitle="Create and manage promotional codes for ISP onboarding." 
        />

        <div className="flex flex-col items-center justify-center py-24 rounded-3xl border border-dashed border-border/60 bg-card/40">
          <IconTicket size={48} stroke={1.5} className="text-foreground/20 mb-4" />
          <h2 className="text-xl font-medium mb-2">Coupons Module Coming Soon</h2>
          <p className="text-sm font-medium text-foreground/50 max-w-sm text-center">
            Create multi-use or single-use discount codes to attract new ISP registrations and incentivize annual commitments.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
