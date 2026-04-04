"use client";

import React, { useMemo } from "react";
import {
  IconBuildingSkyscraper,
  IconLayoutDashboard,
  IconReceipt2,
  IconUsers,
} from "@tabler/icons-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { useAdminCompanies, useAdminPlans, useSystemTransactions } from "@/lib/hooks/useApi";
import ResourceUtilization from "@/components/dashboard/admin/ResourceUtilization";
import RecentOrderGraph from "@/components/dashboard/admin/RecentOrderGraph";
import DistributionAnalysis from "@/components/dashboard/admin/DistributionAnalysis";

type Company = {
  id: string;
  name: string;
  adminName?: string;
  plan?: string;
  status?: string;
  users?: number;
  expiry?: string;
};

type Plan = {
  id: string;
  name: string;
  price?: number | string;
  companyCount?: number;
};

type Order = {
  id?: string;
  customer?: string;
  account?: string;
  amount?: number;
  status?: string;
  gateway?: string;
  date?: string;
  createdAt?: string;
};

function StatCard({
  label,
  value,
  helper,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  helper: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-card/40 p-6 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase text-foreground/40">{label}</p>
          <p className="mt-3 text-3xl font-mono text-foreground">{value}</p>
          <p className="mt-2 text-[12px] text-foreground/55">{helper}</p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

export default function SuperAdminDashboard() {
  const { data: companies = [], isLoading: companiesLoading } = useAdminCompanies();
  const { data: plans = [], isLoading: plansLoading } = useAdminPlans();
  const { data: orders = [], isLoading: ordersLoading } = useSystemTransactions();

  const totalRevenue = useMemo(
    () =>
      orders.reduce(
        (sum: number, order: Order) => sum + Number(order.amount || 0),
        0
      ),
    [orders]
  );

  const topCompanies = useMemo(() => {
    return [...companies]
      .sort((left: Company, right: Company) => Number(right.users || 0) - Number(left.users || 0))
      .slice(0, 5);
  }, [companies]);

  const topPlans = useMemo(() => {
    return [...plans]
      .sort((left: Plan, right: Plan) => Number(right.companyCount || 0) - Number(left.companyCount || 0))
      .slice(0, 5);
  }, [plans]);

  const recentOrders = useMemo(() => orders.slice(0, 6), [orders]);

  const recentOrdersTimeline = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return {
        day: d.toLocaleDateString(undefined, { weekday: "short" }),
        value: 0,
        dateStr: d.toISOString().split("T")[0],
      };
    });

    orders.forEach((order: Order) => {
      const dateStr = (order.date || order.createdAt || "").split("T")[0];
      const dayEntry = last7Days.find((d) => d.dateStr === dateStr);
      if (dayEntry) {
        dayEntry.value += 1;
      }
    });

    return last7Days.map(({ day, value }) => ({ day, value }));
  }, [orders]);

  const revenueByPlan = useMemo(() => {
    const bucket: Record<string, number> = {};
    orders.forEach((order: Order) => {
      // Find the name from multiple possible fields in TransactionRecord
      const name = (order as any).packageName || (order as any).packageTitle || (order as any).planName || "Other";
      bucket[name] = (bucket[name] || 0) + Number((order as any).amount || (order as any).amountPaid || 0);
    });

    const colors = ["#6366f1", "#0ea5e9", "#8b5cf6", "#10b981", "#f59e0b"];
    return Object.entries(bucket).map(([name, value], i) => ({
      name,
      value,
      color: colors[i % colors.length],
    }));
  }, [orders]);

  const isLoading = companiesLoading || plansLoading || ordersLoading;

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 mt-10 lg:mt-0">
        <DashboardHeader
          title="Super Admin Overview"
          subtitle="Monitor the live Ekinpay ecosystem across companies, plans, and platform billing activity."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="Total Companies"
            value={companies.length}
            helper="Live company workspaces returned by Ekinpay."
            icon={IconBuildingSkyscraper}
          />
          <StatCard
            label="Total Plans"
            value={plans.length}
            helper="Super-admin pricing plans available in the platform."
            icon={IconLayoutDashboard}
          />
          <StatCard
            label="System Transactions"
            value={orders.length}
            helper="Visible platform-wide billing events."
            icon={IconReceipt2}
          />
          <StatCard
            label="Total Revenue"
            value={`KES ${totalRevenue.toLocaleString()}`}
            helper="Summed from live system transaction amounts."
            icon={IconUsers}
          />
        </div>

        <div className="w-full border-t border-border/60 pt-12">
          <ResourceUtilization />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <RecentOrderGraph data={recentOrdersTimeline} />
          <DistributionAnalysis data={revenueByPlan} />
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-96 rounded-3xl bg-card/40 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-4 rounded-3xl border border-white/10 bg-card/40 p-6">
              <h3 className="text-lg text-foreground">Top Companies</h3>
              <div className="mt-5 space-y-3">
                {topCompanies.map((company: Company) => (
                  <div key={company.id} className="rounded-2xl border border-white/10 bg-background/25 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm text-foreground">{company.name}</p>
                        <p className="text-xs text-foreground/50">{company.adminName || "No owner name"}</p>
                      </div>
                      <span className="text-xs font-mono text-primary">{Number(company.users || 0).toLocaleString()} users</span>
                    </div>
                    <p className="mt-3 text-[11px] text-foreground/45">
                      {company.plan || "No plan"} • expires {company.expiry || "N/A"}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="xl:col-span-4 rounded-3xl border border-white/10 bg-card/40 p-6">
              <h3 className="text-lg text-foreground">Top Plans</h3>
              <div className="mt-5 space-y-3">
                {topPlans.map((plan: Plan) => (
                  <div key={plan.id} className="rounded-2xl border border-white/10 bg-background/25 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm text-foreground">{plan.name}</p>
                      <span className="text-xs font-mono text-primary">
                        KES {Number(plan.price || 0).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-3 text-[11px] text-foreground/45">
                      {Number(plan.companyCount || 0).toLocaleString()} companies assigned
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="xl:col-span-4 rounded-3xl border border-white/10 bg-card/40 p-6">
              <h3 className="text-lg text-foreground">Recent System Transactions</h3>
              <div className="mt-5 space-y-3">
                {recentOrders.map((order: Order) => (
                  <div key={order.id} className="rounded-2xl border border-white/10 bg-background/25 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm text-foreground">{order.customer || order.account || "Unknown account"}</p>
                        <p className="text-xs text-foreground/50">{order.gateway || "Unknown gateway"}</p>
                      </div>
                      <span className="text-xs font-mono text-primary">
                        KES {Number(order.amount || 0).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-3 text-[11px] text-foreground/45">
                      {String(order.status || "unknown")} • {order.date || order.createdAt || "No date"}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
