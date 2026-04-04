"use client";

import React, { useMemo, useState } from "react";
import { IconBuildingCommunity, IconUsersGroup } from "@tabler/icons-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import {
  AdminEmptyState,
  AdminSectionCard,
  AdminStatCard,
  AdminStatusBadge,
} from "@/components/admin/AdminPrimitives";
import { useAdminCompanies } from "@/lib/hooks/useApi";

type Company = {
  id: string;
  name: string;
  adminName?: string;
  status?: string;
  users?: number;
  plan?: string;
};

export default function AdminCommunitiesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const { data: companies = [], isLoading } = useAdminCompanies();

  const filteredCompanies = useMemo(() => {
    return companies.filter((company: Company) => {
      if (activeTab !== "all" && String(company.status || "").toLowerCase() !== activeTab) {
        return false;
      }

      return !searchQuery || `${company.name} ${company.adminName || ""}`.toLowerCase().includes(searchQuery.toLowerCase());
    });
  }, [activeTab, companies, searchQuery]);

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 mt-10 lg:mt-0">
        <DashboardHeader
          title="Communities"
          subtitle="Company workspace presence sourced from the live companies endpoint. Community moderation feeds are intentionally unavailable until Ekinpay exposes them."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <AdminStatCard label="Companies" value={companies.length} helper="Live workspaces available for community-level oversight." icon={IconBuildingCommunity} accent="primary" />
          <AdminStatCard label="Active" value={companies.filter((company: Company) => String(company.status || "").toLowerCase() === "active").length} helper="Companies currently marked active by Ekinpay." icon={IconUsersGroup} accent="emerald" />
          <AdminStatCard label="Inactive" value={companies.filter((company: Company) => String(company.status || "").toLowerCase() !== "active").length} helper="Companies not currently active." icon={IconBuildingCommunity} accent="amber" />
          <AdminStatCard label="Tracked Users" value={companies.reduce((sum: number, company: Company) => sum + Number(company.users || 0), 0)} helper="Summed from the live company payload." icon={IconUsersGroup} accent="sky" />
        </div>

        <div className="w-full border-t border-border/60 pt-12" />

        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={[
            { id: "all", label: "All Companies" },
            { id: "active", label: "Active" },
            { id: "inactive", label: "Inactive" },
          ]}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          placeholder="Search by company or owner..."
        />

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-8">
            {isLoading ? (
              <div className="rounded-3xl border border-white/10 bg-card/40 p-6 text-sm text-foreground/55">
                Loading live company communities...
              </div>
            ) : filteredCompanies.length ? (
              <AdminSectionCard title="Company Workspace Communities" description="This list is live. It replaces the old mock company roster in the communities screen.">
                <div className="space-y-3">
                  {filteredCompanies.map((company: Company) => (
                    <div key={company.id} className="rounded-2xl border border-white/10 bg-background/25 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[13px] text-foreground">{company.name}</p>
                          <p className="text-[12px] text-foreground/50">{company.adminName || "No owner name"}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <AdminStatusBadge label={company.plan || "No plan"} tone="muted" />
                          <AdminStatusBadge label={String(company.status || "unknown")} tone={String(company.status || "").toLowerCase() === "active" ? "emerald" : "muted"} />
                          <AdminStatusBadge label={`${Number(company.users || 0)} users`} tone="primary" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </AdminSectionCard>
            ) : (
              <AdminEmptyState icon={IconBuildingCommunity} title="No company communities matched this filter" description="Clear the search or status filter to inspect the live company roster." />
            )}
          </div>

          <div className="xl:col-span-4">
            <AdminSectionCard title="Moderation Surface" description="The previous mock moderation feed has been removed so the screen no longer invents unsupported community data.">
              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-[12px] text-foreground/65">
                Channel moderation events, message feeds, and community performance analytics are not currently available through the exposed Ekinpay API surface for this dashboard.
              </div>
            </AdminSectionCard>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
