"use client";

import React, { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { Button } from "@/components/ui/button";
import { IconDownload } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { useCustomers } from "@/lib/hooks/useApi";

type CustomerBalanceRecord = {
  id: string | number;
  username?: string;
  fullName?: string;
  expiry?: string;
  balance?: number | string | null;
  service?: string;
  status?: string;
};

export default function CustomerBalancePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const { data: customers = [], isLoading } = useCustomers({
    limit: 500,
    search: searchQuery || undefined,
  });

  const entries = useMemo(() => {
    return (customers as CustomerBalanceRecord[])
      .map((customer: CustomerBalanceRecord) => ({
        id: customer.id,
        customer: customer.username || customer.fullName || customer.id,
        expiry: customer.expiry || "N/A",
        balance:
          customer.balance != null
            ? `Ksh ${Number(customer.balance).toLocaleString()}`
            : "Unavailable",
        type: customer.service || "Unknown",
        status:
          customer.status === "on"
            ? "Active"
            : customer.status === "suspended"
              ? "Suspended"
              : "Expired",
      }))
      .filter(
        (item) =>
          activeTab === "all" || item.status.toLowerCase() === activeTab,
      );
  }, [activeTab, customers]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader
          title="Customer Balance"
          subtitle="Track customer balances, service status, and renewal timing across the workspace."
        />
        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={[
            { id: "all", label: "All Balances" },
            { id: "active", label: "Active" },
            { id: "expired", label: "Expired" },
          ]}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          placeholder="Search by customer name or ID..."
          rightElement={
            <Button
              variant="outline"
              className="h-10 border-white/10 bg-card/60 rounded-xl text-xs font-normal uppercase tracking-[0.18em] gap-2 px-4 transition-all cursor-pointer"
            >
              <IconDownload size={18} /> Export Data
            </Button>
          }
        />
        <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl overflow-hidden shadow-default">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 dark:border-border/60">
                  <th className="px-6 py-5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Customer
                  </th>
                  <th className="px-6 py-5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Expiry
                  </th>
                  <th className="px-6 py-5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Balance
                  </th>
                  <th className="px-6 py-5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Type
                  </th>
                  <th className="px-6 py-5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Status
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
                      Loading customer balances...
                    </td>
                  </tr>
                ) : entries.length ? (
                  entries.map((item) => (
                    <tr
                      key={item.id}
                      className="group hover:bg-primary/5 transition-all duration-300 cursor-pointer"
                    >
                      <td className="px-6 py-4 text-[13px] md:text-[14px] font-mono font-normal text-primary group-hover:underline transition-colors">
                        {item.customer}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-[14px] font-mono text-foreground/70">
                        {item.expiry}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-[14px] font-mono text-foreground">
                        {item.balance}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-[14px] font-normal text-foreground/80">
                        {item.type}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center justify-center px-2 py-0.5 rounded text-[11px] md:text-xs font-normal border",
                            item.status === "Active"
                              ? "bg-green-500/10 text-green-500 border-green-500/20"
                              : "bg-amber-500/10 text-amber-500 border-amber-500/20",
                          )}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-10 text-center text-foreground/50 text-sm"
                    >
                      No customer balances matched this filter.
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
