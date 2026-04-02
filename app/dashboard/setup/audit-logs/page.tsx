"use client";

import React, { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import {
  IconChevronDown,
  IconListDetails,
  IconDownload,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { useDashboardCollection } from "@/lib/hooks/useApi";

type AuditLogRecord = {
  _id?: string;
  id?: string | number;
  site?: string;
  date?: string;
  createdAt?: string;
  action?: string;
  event?: string;
  user?: string;
  details?: string;
  detail?: string;
};

export default function AuditLogsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSite, setSelectedSite] = useState("All Sites");
  const { data: logs = [], isLoading } = useDashboardCollection<AuditLogRecord>(
    "audit-logs",
    { limit: 500 },
  );

  const sites = [
    "All Sites",
    ...Array.from(new Set(logs.map((log) => log.site).filter(Boolean))),
  ];
  const filteredLogs = useMemo(
    () =>
      logs.filter(
        (log) =>
          (selectedSite === "All Sites" || log.site === selectedSite) &&
          (!searchQuery ||
            JSON.stringify(log)
              .toLowerCase()
              .includes(searchQuery.toLowerCase())),
      ),
    [logs, searchQuery, selectedSite],
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader
          title="System Audit Logs"
          subtitle="Track key operational events, admin actions, and workspace history."
        />
        <div className="bg-card/40 backdrop-blur-md border border-white/10 dark:border-border/60 rounded-2xl p-6 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-4">
              <label className="text-[11px] font-normal text-foreground/45 uppercase tracking-[0.2em]">
                Filter by Site
              </label>
              <div className="relative group">
                <select
                  value={selectedSite}
                  onChange={(e) => setSelectedSite(e.target.value)}
                  className="w-full bg-background/50 hover:bg-background/80 focus:bg-background border border-white/10 rounded-xl px-4 py-2 text-[14px] font-normal appearance-none focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all cursor-pointer"
                >
                  {sites.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <IconChevronDown
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-foreground/30 group-hover:text-foreground/60 transition-colors pointer-events-none"
                  size={16}
                />
              </div>
            </div>
          </div>
        </div>
        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={[]}
          activeTab=""
          onTabChange={() => {}}
          placeholder="Search by action, user or details..."
          rightElement={
            <Button className="h-10 border border-white/10 bg-card hover:bg-white/5 text-foreground rounded-xl text-xs font-normal uppercase tracking-[0.18em] gap-2 px-5 shadow-sm transition-all cursor-pointer inline-flex items-center">
              <IconDownload size={18} /> Export Logs
            </Button>
          }
        />
        <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl overflow-x-auto shadow-sm no-scrollbar">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-white/5 border-b border-white/10 dark:border-border/60">
                <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                  Date & Time
                </th>
                <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                  Action
                </th>
                <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                  User
                </th>
                <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                  Site
                </th>
                <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                  Details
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
                    Loading audit logs...
                  </td>
                </tr>
              ) : filteredLogs.length ? (
                filteredLogs.map((log: AuditLogRecord) => (
                  <tr
                    key={log._id || log.id}
                    className="group hover:bg-primary/5 transition-all duration-300"
                  >
                    <td className="px-6 py-4 text-[13px] md:text-[14px] font-mono text-foreground/70">
                      {log.date || log.createdAt || "-"}
                    </td>
                    <td className="px-6 py-4 text-[13px] md:text-[14px] font-normal tracking-[0.08em] text-foreground">
                      {log.action || log.event || "-"}
                    </td>
                    <td className="px-6 py-4 text-[13px] md:text-[14px] font-normal tracking-[0.08em] text-primary/80">
                      {log.user || "System"}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex py-1 px-2.5 text-[11px] font-normal border border-white/10 bg-background rounded-md text-foreground/70 uppercase tracking-[0.18em]">
                        {log.site || "N/A"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[13px] md:text-[14px] text-foreground/60">
                      {log.details || log.detail || "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-10 text-center text-foreground/50 text-sm"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <IconListDetails size={32} className="opacity-20 mb-2" />
                      No audit logs found matching your criteria.
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
