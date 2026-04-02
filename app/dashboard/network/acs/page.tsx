"use client";

import React, { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { Button } from "@/components/ui/button";
import {
  IconSettings,
  IconPower,
  IconCloudDownload,
  IconActivity,
  IconRouter,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useDashboardCollection } from "@/lib/hooks/useApi";

type AcsDevice = {
  _id?: string;
  id?: string | number;
  mac?: string;
  customer?: string;
  status?: string;
  ip?: string;
  uptime?: string;
  firmware?: string;
  sync?: string;
  updatedAt?: string;
  pendingUpgrade?: boolean;
};

export default function ACSManagementPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const { data: entries = [], isLoading } = useDashboardCollection<AcsDevice>(
    "acs-devices",
    { limit: 500 },
  );

  const filteredEntries = useMemo(() => {
    return entries.filter((item) => {
      const matchesTab =
        activeTab === "all" ||
        String(item.status || "").toLowerCase() === activeTab;
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        !query ||
        String(item.mac || "")
          .toLowerCase()
          .includes(query) ||
        String(item.customer || "")
          .toLowerCase()
          .includes(query);
      return matchesTab && matchesSearch;
    });
  }, [activeTab, entries, searchQuery]);

  const onlineCount = entries.filter(
    (item) => String(item.status || "").toLowerCase() === "online",
  ).length;
  const pendingUpgrades = entries.filter((item) => item.pendingUpgrade).length;

  const handleAction = (action: string, mac: string) => {
    toast.success(`${action} command queued`, {
      description: `Target device: ${mac}`,
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader
          title="ACS Management"
          subtitle="Monitor TR-069 devices, firmware state, and remote actions."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl p-5 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
                <IconRouter size={20} />
              </div>
              <span className="text-[11px] font-normal bg-green-500/10 text-green-500 px-2 py-0.5 rounded uppercase tracking-[0.18em]">
                Live
              </span>
            </div>
            <h3 className="text-3xl font-mono font-normal tracking-[0.06em] text-foreground mb-1">
              {entries.length}
            </h3>
            <p className="text-[13px] font-normal text-foreground/60 uppercase tracking-[0.12em]">
              Total Managed CPEs
            </p>
          </div>
          <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl p-5 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2.5 bg-green-500/10 text-green-500 rounded-xl">
                <IconActivity size={20} />
              </div>
            </div>
            <h3 className="text-3xl font-mono font-normal tracking-[0.06em] text-foreground mb-1">
              {onlineCount}
            </h3>
            <p className="text-[13px] font-normal text-foreground/60 uppercase tracking-[0.12em]">
              Online Nodes
            </p>
          </div>
          <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl p-5 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2.5 bg-amber-500/10 text-amber-500 rounded-xl">
                <IconCloudDownload size={20} />
              </div>
            </div>
            <h3 className="text-3xl font-mono font-normal tracking-[0.06em] text-foreground mb-1">
              {pendingUpgrades}
            </h3>
            <p className="text-[13px] font-normal text-foreground/60 uppercase tracking-[0.12em]">
              Pending FW Upgrades
            </p>
          </div>
          <div className="bg-primary border border-white/10 dark:border-border/60 rounded-2xl p-5 shadow-sm flex flex-col justify-center items-center text-center relative overflow-hidden group cursor-pointer hover:bg-primary-hover transition-colors">
            <IconSettings
              size={32}
              className="text-white mb-2 group-hover:rotate-90 transition-transform duration-500"
            />
            <h3 className="text-lg font-normal tracking-[0.12em] text-white">Global Policy</h3>
            <p className="text-xs text-white/80 mt-1">
              Mass configure TR-069 nodes
            </p>
          </div>
        </div>

        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={[
            { id: "all", label: "All Devices" },
            { id: "online", label: "Online" },
            { id: "offline", label: "Offline" },
          ]}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          placeholder="Search devices by MAC Address or Customer..."
          rightElement={
            <Button
              variant="outline"
              className="h-10 border-white/10 bg-card/60 rounded-xl text-xs font-normal uppercase tracking-[0.18em] gap-2 px-4 transition-all cursor-pointer"
            >
              <IconCloudDownload size={18} /> Push Firmware
            </Button>
          }
        />

        <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl overflow-hidden shadow-default">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[950px]">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 dark:border-border/60">
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    MAC Address
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Customer
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    IP Address
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Uptime
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Firmware
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Last Sync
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
                      colSpan={8}
                      className="px-6 py-10 text-center text-foreground/50 text-sm"
                    >
                      Loading device inventory...
                    </td>
                  </tr>
                ) : filteredEntries.length ? (
                  filteredEntries.map((item: AcsDevice) => (
                    <tr
                      key={item._id || item.id || item.mac}
                      className="group hover:bg-primary/5 transition-all duration-300"
                    >
                      <td className="px-6 py-4 text-[13px] md:text-sm font-mono text-primary group-hover:underline cursor-pointer">
                        {item.mac || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-sm font-normal text-foreground">
                        {item.customer || "Unknown customer"}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-sm font-mono text-foreground/70">
                        {item.ip || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-sm font-mono text-foreground">
                        {item.uptime || "N/A"}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[12px] font-mono bg-background border border-white/10 px-2 py-1 rounded text-foreground/80">
                          {item.firmware || "N/A"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-sm font-mono text-foreground/60">
                        {item.sync || item.updatedAt || "N/A"}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[11px] font-normal border",
                            String(item.status || "").toLowerCase() === "online"
                              ? "bg-green-500/10 text-green-500 border-green-500/20"
                              : "bg-red-500/10 text-red-500 border-red-500/20",
                          )}
                        >
                          {item.status || "Offline"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center items-center gap-2">
                          <button
                            onClick={() =>
                              handleAction("Reboot", item.mac || "unknown")
                            }
                            className="bg-primary/10 hover:bg-primary text-primary hover:text-white p-1.5 rounded-lg transition-colors cursor-pointer"
                            title="Reboot Device"
                          >
                            <IconPower size={18} />
                          </button>
                          <button
                            onClick={() =>
                              handleAction(
                                "Factory Reset",
                                item.mac || "unknown",
                              )
                            }
                            className="bg-amber-500/10 hover:bg-amber-500 text-amber-500 hover:text-white p-1.5 rounded-lg transition-colors cursor-pointer"
                            title="Factory Reset"
                          >
                            <IconSettings size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-6 py-10 text-center text-foreground/50 text-sm"
                    >
                      No devices matched the current filters.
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
