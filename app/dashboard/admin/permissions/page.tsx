"use client";

import React from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { IconShieldLock } from "@tabler/icons-react";

export default function AdminPermissionsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 mt-10 lg:mt-0">
        <DashboardHeader 
          title="Permissions & Roles" 
          subtitle="Manage the global roles and access rights for the entire system." 
        />

        <div className="flex flex-col items-center justify-center py-24 rounded-3xl border border-dashed border-border/60 bg-card/40">
          <IconShieldLock size={48} stroke={1.5} className="text-foreground/20 mb-4" />
          <h2 className="text-xl font-medium mb-2">Permissions Module Coming Soon</h2>
          <p className="text-sm font-medium text-foreground/50 max-w-sm text-center">
            This module will control RBAC globally, allowing Super Admins to define granular rights for different subscription tiers.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
