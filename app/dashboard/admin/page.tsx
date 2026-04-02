"use client";

import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Skeleton } from "@/components/ui/skeleton";
import AdminStatsGrid from "@/components/dashboard/admin/AdminStatsGrid";
import ResourceUtilization from "@/components/dashboard/admin/ResourceUtilization";
import RecentOrderGraph from "@/components/dashboard/admin/RecentOrderGraph";
import {
  TopCompaniesList,
  RevenueByPlanDonut,
} from "@/components/dashboard/admin/AdditionalAdminWidgets";
import { DashboardHeader } from "@/components/ui/DashboardHeader";

export default function SuperAdminDashboard() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="mb-8 opacity-60">
          <DashboardHeader
            title="Super Admin Overview"
            subtitle="Initializing ecosystem metrics..."
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 opacity-20 pointer-events-none">
          {/* Stats Skeletons */}
          {Array(4)
            .fill(0)
            .map((_, i) => (
              <div key={`stat-${i}`} className="xl:col-span-3">
                <Skeleton className="h-[140px] w-full rounded-2xl" />
              </div>
            ))}

          {/* Resource Utilization Skeleton */}
          <div className="xl:col-span-12">
            <h3 className="text-xl font-normal tracking-wide mb-4 animate-pulse">
              Server Resource Utilization
            </h3>
            <div className="grid grid-cols-3 gap-6">
              {Array(3)
                .fill(0)
                .map((_, i) => (
                  <Skeleton
                    key={`res-${i}`}
                    className="h-[300px] w-full rounded-3xl"
                  />
                ))}
            </div>
          </div>

          {/* Lower row skeletons */}
          <div className="xl:col-span-12">
            <div className="h-6 w-32 bg-foreground/10 rounded mb-4" />
            <Skeleton className="h-[350px] w-full rounded-3xl" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 mt-10 lg:mt-0">
        <DashboardHeader
          title="Super Admin Overview"
          subtitle="Monitor the entire Future Billing ecosystem. View platform growth, active subscriptions, and aggregate financial metrics."
        />

        {/* Stats Grid */}
        <div className="w-full">
          <AdminStatsGrid />
        </div>

        {/* Visual Separator */}
        <div className="w-full border-t border-border/60 pt-12" />

        {/* Server Resource Utilization */}
        <div className="w-full space-y-6">
          <ResourceUtilization />
        </div>

        {/* Recent Analytics and Additional Widgets */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 w-full items-stretch">
          <div className="xl:col-span-6 h-full">
            <RecentOrderGraph />
          </div>

          <div className="xl:col-span-3 h-full">
            <RevenueByPlanDonut />
          </div>

          <div className="xl:col-span-3 h-full">
            <TopCompaniesList />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
