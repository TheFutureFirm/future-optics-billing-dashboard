"use client";

import React, { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { Button } from "@/components/ui/button";
import { IconPackage, IconRefresh } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { usePackages } from "@/lib/hooks/useApi";

type PackageRecord = {
  id: string | number;
  name: string;
  rateDown?: number | string;
  rateDownUnit?: string;
  rateUp?: number | string;
  rateUpUnit?: string;
  price?: number | string;
  validity?: number | string;
  validityUnit?: string;
  type?: string;
};

export default function PackagesPage() {
  const [activeTab, setActiveTab] = useState("pppoe");
  const [searchQuery, setSearchQuery] = useState("");
  const { data, isLoading, refetch } = usePackages();

  const normalizedPackages = useMemo(() => {
    return (data || []).map((pkg: PackageRecord) => ({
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
  const hotspotData = normalizedPackages.filter(
    (pkg) => pkg.type === "HOTSPOT",
  );
  const currentData = (activeTab === "pppoe" ? pppoeData : hotspotData).filter(
    (pkg) => {
      const query = searchQuery.toLowerCase();
      return (
        !query ||
        pkg.name.toLowerCase().includes(query) ||
        pkg.bandwidth.toLowerCase().includes(query) ||
        pkg.price.toLowerCase().includes(query)
      );
    },
  );

  const tabs = [
    { id: "pppoe", label: `PPPoE (${pppoeData.length})` },
    { id: "hotspot", label: `Hotspot (${hotspotData.length})` },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader
          title="Packages"
          subtitle="Review broadband packages, pricing, and validity across the catalog."
        />

        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          placeholder="Search explicitly by package name or rate..."
          rightElement={
            <Button
              onClick={() => refetch()}
              className="h-10 bg-[#FF9F43] hover:bg-[#FF9F43]/90 text-white rounded-xl text-xs font-normal uppercase tracking-[0.18em] gap-2 px-4 shadow-lg shadow-[#FF9F43]/20 transition-all cursor-pointer"
            >
              <IconRefresh size={18} /> Refresh Packages
            </Button>
          }
        />

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        ) : currentData.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {currentData.map((item) => (
              <div
                key={item.id}
                className="group relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:shadow-[0_20px_40px_rgba(0,0,0,0.1)] dark:hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)] hover:-translate-y-1 hover:border-primary/40"
              >
                <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                <div className="relative z-10 flex h-full flex-col">
                  <div className="flex items-start justify-between">
                    <span className="inline-flex items-center justify-center rounded-lg border border-primary/20 bg-primary/10 px-2.5 py-1 text-[10px] font-normal uppercase tracking-[0.16em] text-primary backdrop-blur-md">
                      {item.type}
                    </span>
                    <span
                      className={cn(
                        "inline-flex h-2.5 w-2.5 rounded-full ring-4 shadow-sm",
                        item.status === "Active"
                          ? "bg-green-500 ring-green-500/20"
                          : "bg-gray-500 ring-gray-500/20",
                      )}
                      title={item.status}
                    />
                  </div>

                  <div className="mt-6 mb-4">
                    <h3 className="text-xl font-normal tracking-[0.1em] text-foreground truncate">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-sm font-normal tracking-[0.08em] text-foreground/50 flex align-center gap-1.5 opacity-80">
                      <span className="inline-block w-3 h-3 rounded-full border-2 border-primary/40 mt-[3px]" />
                      Bandwidth: {item.bandwidth}
                    </p>
                  </div>

                  <div className="mt-auto pt-5 border-t border-border/60">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl font-mono font-normal tracking-[0.08em] text-foreground whitespace-nowrap">
                        {item.price}
                      </span>
                    </div>
                    <span className="text-[11px] font-normal uppercase tracking-[0.15em] text-foreground/40 mt-1 block">
                      / {item.validity}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 rounded-3xl border border-dashed border-border/60 bg-card/40">
            <IconPackage
              size={48}
              stroke={1.5}
              className="text-foreground/20 mb-4"
            />
            <p className="text-sm font-normal tracking-[0.08em] text-foreground/50">
              No packages match your search filter.
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
