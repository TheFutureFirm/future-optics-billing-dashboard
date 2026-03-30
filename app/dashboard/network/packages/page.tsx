"use client";

import React, { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { Button } from "@/components/ui/button";
import { IconRefresh } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { usePackages } from "@/lib/hooks/useApi";

export default function PackagesPage() {
  const [activeTab, setActiveTab] = useState("pppoe");
  const [searchQuery, setSearchQuery] = useState("");
  const { data, isLoading, refetch } = usePackages();

  const normalizedPackages = useMemo(() => {
    return (data || []).map((pkg: any) => ({
      id: pkg.id,
      name: pkg.name,
      bandwidth: `${pkg.rateDown}${pkg.rateDownUnit} / ${pkg.rateUp}${pkg.rateUpUnit}`,
      price: `Ksh ${Number(pkg.price || 0).toLocaleString()}`,
      validity: `${pkg.validity} ${pkg.validityUnit}`,
      type: pkg.type,
      status: "Active",
    }));
  }, [data]);

  const pppoeData = normalizedPackages.filter((pkg) => pkg.type === "PPPOE");
  const hotspotData = normalizedPackages.filter((pkg) => pkg.type === "HOTSPOT");
  const currentData = (activeTab === "pppoe" ? pppoeData : hotspotData).filter((pkg) => {
    const query = searchQuery.toLowerCase();
    return !query || pkg.name.toLowerCase().includes(query) || pkg.bandwidth.toLowerCase().includes(query) || pkg.price.toLowerCase().includes(query);
  });

  const tabs = [
    { id: "pppoe", label: `PPPoE (${pppoeData.length})` },
    { id: "hotspot", label: `Hotspot (${hotspotData.length})` },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader title="Packages" subtitle="Live package catalog fetched from the API" />

        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          placeholder="Search explicitly by package name or rate..."
          rightElement={
            <Button onClick={() => refetch()} className="h-10 bg-[#FF9F43] hover:bg-[#FF9F43]/90 text-white rounded-xl text-xs font-medium uppercase tracking-wider gap-2 px-4 shadow-lg shadow-[#FF9F43]/20 transition-all cursor-pointer">
              <IconRefresh size={18} /> Refresh Packages
            </Button>
          }
        />

        <div className="bg-card border border-white/10 dark:border-white/5 rounded-2xl overflow-hidden shadow-default">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 dark:border-white/5">
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-medium text-foreground/60 uppercase tracking-widest">Name</th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-medium text-foreground/60 uppercase tracking-widest">Bandwidth</th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-medium text-foreground/60 uppercase tracking-widest">Price</th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-medium text-foreground/60 uppercase tracking-widest">Validity</th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-medium text-foreground/60 uppercase tracking-widest">Type</th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-medium text-foreground/60 uppercase tracking-widest">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-foreground/50 text-sm">Loading packages from the API...</td>
                  </tr>
                ) : currentData.length > 0 ? (
                  currentData.map((item) => (
                    <tr key={item.id} className="group hover:bg-primary/5 transition-all duration-300">
                      <td className="px-6 py-4 text-[13px] md:text-[14px] font-medium text-foreground/80">{item.name}</td>
                      <td className="px-6 py-4 text-[13px] md:text-[14px] font-mono text-foreground/70">{item.bandwidth}</td>
                      <td className="px-6 py-4 text-[13px] md:text-[14px] font-mono text-foreground/90">{item.price}</td>
                      <td className="px-6 py-4 text-[13px] md:text-[14px] font-mono text-foreground/70">{item.validity}</td>
                      <td className="px-6 py-4"><span className="inline-flex items-center justify-center px-2 py-0.5 rounded text-[11px] font-medium border bg-cyan-500/10 text-cyan-500 border-cyan-500/20">{item.type}</span></td>
                      <td className="px-6 py-4"><span className={cn("inline-flex items-center justify-center px-2 py-0.5 rounded text-[11px] font-medium border", "bg-green-500/10 text-green-500 border-green-500/20")}>{item.status}</span></td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-foreground/50 text-sm">No packages were returned by the API for this filter.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
