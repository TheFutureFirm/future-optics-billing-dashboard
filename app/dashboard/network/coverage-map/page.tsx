"use client";

import React, { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import {
  IconMapPin,
  IconRouter,
  IconWifi,
  IconChartArcs,
} from "@tabler/icons-react";
import { useSites, useDashboardCollection } from "@/lib/hooks/useApi";

type CoverageSite = {
  id: string | number;
  name?: string;
  location?: string;
  status?: string;
};

type CoverageDevice = {
  _id?: string;
  id?: string | number;
};

export default function CoverageMapPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const { data: sites = [] } = useSites();
  const { data: devices = [] } = useDashboardCollection<CoverageDevice>("acs-devices", {
    limit: 500,
  });

  const filteredSites = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return sites.filter(
      (site: CoverageSite) =>
        !query ||
        String(site.name || "")
          .toLowerCase()
          .includes(query) ||
        String(site.location || "")
          .toLowerCase()
          .includes(query),
    );
  }, [searchQuery, sites]);

  const activeGateways = sites.filter(
    (site: CoverageSite) =>
      String(site.status || "")
        .toLowerCase()
        .includes("on") ||
      String(site.status || "")
        .toLowerCase()
        .includes("active"),
  ).length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader
          title="Coverage Map"
          subtitle="Review site footprint, device reach, and coverage status across the network."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl p-6 shadow-sm flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <IconRouter size={28} />
            </div>
            <div>
              <p className="text-[13px] font-normal text-foreground/60 uppercase tracking-[0.18em] mb-1">
                Active Gateways
              </p>
              <h3 className="text-3xl font-mono font-normal tracking-[0.06em] text-foreground">
                {activeGateways}
              </h3>
            </div>
          </div>
          <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl p-6 shadow-sm flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-green-500/10 text-green-500 flex items-center justify-center shrink-0">
              <IconWifi size={28} />
            </div>
            <div>
              <p className="text-[13px] font-normal text-foreground/60 uppercase tracking-[0.18em] mb-1">
                Total Coverage Nodes
              </p>
              <h3 className="text-3xl font-mono font-normal tracking-[0.06em] text-foreground">
                {sites.length}
              </h3>
            </div>
          </div>
          <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl p-6 shadow-sm flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
              <IconChartArcs size={28} />
            </div>
            <div>
              <p className="text-[13px] font-normal text-foreground/60 uppercase tracking-[0.18em] mb-1">
                CPE Devices
              </p>
              <h3 className="text-3xl font-mono font-normal tracking-[0.06em] text-foreground">
                {devices.length}
              </h3>
            </div>
          </div>
        </div>

        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={[{ id: "all", label: `All Sites (${sites.length})` }]}
          activeTab="all"
          onTabChange={() => {}}
          placeholder="Search map sectors by site code or location..."
        />

        <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl overflow-hidden shadow-default relative min-h-[600px] p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
              <IconMapPin size={24} />
            </div>
            <div>
              <h3 className="text-lg font-normal tracking-[0.12em] text-foreground">
                Coverage Nodes
              </h3>
              <p className="text-sm text-foreground/50">
                This panel highlights the latest site coverage records.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredSites.length ? (
              filteredSites.map((site: CoverageSite) => (
                <div
                  key={site.id}
                  className="rounded-2xl border border-white/10 bg-background/30 p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-base font-normal tracking-[0.08em] text-foreground">
                        {site.name}
                      </p>
                      <p className="text-sm text-foreground/50">
                        {site.location || "Location not provided"}
                      </p>
                    </div>
                    <span className="rounded-full px-3 py-1 text-xs font-normal uppercase tracking-[0.18em] bg-primary/10 text-primary">
                      {site.status || "Unknown"}
                    </span>
                  </div>
                  <div className="mt-4 text-sm text-foreground/60">
                    Site ID:{" "}
                    <span className="font-mono text-foreground/80">
                      {site.id}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full flex items-center justify-center rounded-2xl border border-dashed border-white/10 min-h-[240px] text-foreground/50">
                No site coverage records are available right now.
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
