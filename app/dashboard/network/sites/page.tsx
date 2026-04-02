"use client";

import React, { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { Button } from "@/components/ui/button";
import { IconEye, IconRefresh } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useSites } from "@/lib/hooks/useApi";

type SiteEntry = {
  id: string | number;
  name?: string;
  location?: string;
  status?: string;
};

export default function SitesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const { data, isLoading, refetch } = useSites();

  const entries = useMemo(() => {
    return (data || []).filter((site: SiteEntry) => {
      const query = searchQuery.toLowerCase();
      return (
        !query ||
        String(site.name || "")
          .toLowerCase()
          .includes(query) ||
        String(site.location || "")
          .toLowerCase()
          .includes(query) ||
        String(site.status || "")
          .toLowerCase()
          .includes(query)
      );
    });
  }, [data, searchQuery]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader
          title="Sites Management"
          subtitle="Monitor routing sites, locations, and service state across the network."
        />

        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={[{ id: "all", label: `All Sites (${data?.length || 0})` }]}
          activeTab="all"
          onTabChange={() => {}}
          placeholder="Search explicitly by site name or location..."
          rightElement={
            <Button
              onClick={() => refetch()}
              className="h-10 bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-normal uppercase tracking-[0.18em] gap-2 px-5 shadow-lg shadow-primary/20 transition-all cursor-pointer"
            >
              <IconRefresh size={18} /> Refresh Sites
            </Button>
          }
        />

        <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl overflow-hidden shadow-default">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 dark:border-border/60">
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Site Name
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Location
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Connection
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Status
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em] text-center">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-10 text-center text-foreground/50 text-sm"
                    >
                      Loading sites...
                    </td>
                  </tr>
                ) : entries.length > 0 ? (
                  entries.map((item: SiteEntry) => (
                    <tr
                      key={item.id}
                      className="group hover:bg-primary/5 transition-all duration-300"
                    >
                      <td className="px-6 py-4 text-[13px] md:text-[14px] font-normal text-foreground/90">
                        {item.name}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-[14px] text-foreground/70">
                        {item.location || "Not provided"}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-[14px] font-mono text-foreground/70">
                        Managed Link
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center justify-center px-2 py-0.5 rounded text-[11px] font-normal border",
                            String(item.status || "")
                              .toLowerCase()
                              .includes("on") ||
                              String(item.status || "")
                                .toLowerCase()
                                .includes("active")
                              ? "bg-green-500/10 text-green-500 border-green-500/20"
                              : "bg-red-500/10 text-red-500 border-red-500/20",
                          )}
                        >
                          {item.status || "Unknown"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center items-center gap-2">
                          <Link
                            href={`/dashboard/network/sites/${item.id}`}
                            className="bg-primary/90 hover:bg-primary text-white p-2 rounded-lg transition-colors cursor-pointer"
                            title="View Detail"
                          >
                            <IconEye size={18} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-10 text-center text-foreground/50 text-sm"
                    >
                      No sites matched the current view.
                    </td>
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
