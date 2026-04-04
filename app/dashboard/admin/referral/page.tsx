"use client";

import React, { useMemo, useState } from "react";
import {
  IconGift,
  IconReceipt,
  IconRosetteDiscountCheck,
  IconWallet,
} from "@tabler/icons-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import {
  AdminEmptyState,
  AdminSectionCard,
  AdminStatCard,
  AdminStatusBadge,
} from "@/components/admin/AdminPrimitives";
import { useAdminReferrals } from "@/lib/hooks/useApi";

type Referral = {
  id?: string;
  referralCode?: string;
  status?: string;
  createdAt?: string;
  completedAt?: string;
  referrer?: { name?: string; companyName?: string; email?: string };
  referredUser?: { name?: string; companyName?: string; email?: string };
  coupon?: { code?: string; discountValue?: string };
};

export default function AdminReferralPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const { data: referrals = [], isLoading } = useAdminReferrals();

  const filteredReferrals = useMemo(() => {
    return referrals.filter((item: Referral) => {
      const status = String(item.status || "").toLowerCase();
      const query = `${item.referralCode || ""} ${item.referrer?.companyName || ""} ${item.referredUser?.companyName || ""}`.toLowerCase();

      if (activeTab !== "all" && status !== activeTab) {
        return false;
      }

      return !searchQuery || query.includes(searchQuery.toLowerCase());
    });
  }, [activeTab, referrals, searchQuery]);

  const tabs = [
    { id: "all", label: "All Referrals" },
    { id: "completed", label: "Completed" },
    { id: "pending", label: "Pending" },
  ];

  const completedCount = referrals.filter((item: Referral) =>
    String(item.status || "").toLowerCase() === "completed"
  ).length;

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 mt-10 lg:mt-0">
        <DashboardHeader
          title="Referral Program"
          subtitle="Live referral activity sourced from Ekinpay. Program controls and payout workflows remain read-only until Ekinpay exposes dedicated endpoints."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <AdminStatCard label="Referral Records" value={referrals.length} helper="Live referral rows returned by Ekinpay." icon={IconGift} accent="primary" />
          <AdminStatCard label="Completed" value={completedCount} helper="Referrals that have completed the current flow." icon={IconRosetteDiscountCheck} accent="emerald" />
          <AdminStatCard label="Pending" value={referrals.length - completedCount} helper="Still waiting for completion or reward qualification." icon={IconWallet} accent="amber" />
          <AdminStatCard label="Coupon-Linked" value={referrals.filter((item: Referral) => item.coupon?.code).length} helper="Referral rows with coupon data attached." icon={IconReceipt} accent="sky" />
        </div>

        <div className="w-full border-t border-border/60 pt-12" />

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-4">
            <AdminSectionCard title="Program Controls" description="Ekinpay currently exposes referral records, but not referral-program CRUD or payout approval endpoints for this dashboard.">
              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-[12px] text-foreground/65">
                This area is intentionally read-only for now. Once Ekinpay exposes dedicated referral program and payout endpoints, we can wire the controls and approval actions back in without returning to mock state.
              </div>
            </AdminSectionCard>
          </div>

          <div className="xl:col-span-8">
            <SearchFilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              tabs={tabs}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              placeholder="Search by referral code or company..."
            />
          </div>
        </div>

        {isLoading ? (
          <div className="rounded-3xl border border-white/10 bg-card/40 p-6 text-sm text-foreground/55">
            Loading live referrals...
          </div>
        ) : filteredReferrals.length ? (
          <AdminSectionCard title="Referral Activity" description="Review the live referral ledger without falling back to local mock program state.">
            <div className="overflow-x-auto">
              <table className="w-full min-w-215 text-left">
                <thead>
                  <tr className="border-b border-border/60 text-[10px] font-normal uppercase tracking-wide text-foreground/40">
                    <th className="px-2 py-3">Referral Code</th>
                    <th className="px-2 py-3">Referrer</th>
                    <th className="px-2 py-3">Referred Company</th>
                    <th className="px-2 py-3">Coupon</th>
                    <th className="px-2 py-3">Status</th>
                    <th className="px-2 py-3">Created</th>
                    <th className="px-2 py-3">Completed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredReferrals.map((item: Referral, index: number) => (
                    <tr key={item.id || index} className="hover:bg-white/5">
                      <td className="px-2 py-4 text-[12px] font-mono text-foreground">{item.referralCode || "N/A"}</td>
                      <td className="px-2 py-4">
                        <p className="text-[13px] text-foreground">{item.referrer?.companyName || item.referrer?.name || "N/A"}</p>
                        <p className="text-[12px] text-foreground/50">{item.referrer?.email || ""}</p>
                      </td>
                      <td className="px-2 py-4">
                        <p className="text-[13px] text-foreground">{item.referredUser?.companyName || item.referredUser?.name || "N/A"}</p>
                        <p className="text-[12px] text-foreground/50">{item.referredUser?.email || ""}</p>
                      </td>
                      <td className="px-2 py-4 text-[12px] text-foreground/60">
                        {item.coupon?.code ? `${item.coupon.code} (${item.coupon.discountValue || ""})` : "None"}
                      </td>
                      <td className="px-2 py-4">
                        <AdminStatusBadge label={String(item.status || "unknown")} tone={String(item.status || "").toLowerCase() === "completed" ? "emerald" : "muted"} />
                      </td>
                      <td className="px-2 py-4 text-[12px] font-mono text-foreground/60">{item.createdAt || "N/A"}</td>
                      <td className="px-2 py-4 text-[12px] font-mono text-foreground/60">{item.completedAt || "N/A"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </AdminSectionCard>
        ) : (
          <AdminEmptyState icon={IconGift} title="No referrals matched this filter" description="Clear the search term or tab filter to inspect the live referral ledger." />
        )}
      </div>
    </DashboardLayout>
  );
}
