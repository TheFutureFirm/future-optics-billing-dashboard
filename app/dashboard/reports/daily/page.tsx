"use client";

import React, { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { IconDownload } from "@tabler/icons-react";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { cn } from "@/lib/utils";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { Button } from "@/components/ui/button";
import type { TransactionRecord } from "@/lib/api-client";
import { useTransactions } from "@/lib/hooks/useApi";

export default function DailyTransactionsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const { data: transactions = [], isLoading } = useTransactions({ view: "daily" });

  const entries = useMemo(() => {
    return transactions.filter((item: TransactionRecord) => {
      const status = String(item.status || "").toLowerCase();
      const query = searchQuery.toLowerCase();
      const matchesTab =
        activeTab === "all" ||
        (activeTab === "success"
          ? status.includes("success")
          : status.includes("fail"));
      const matchesSearch =
        !query || JSON.stringify(item).toLowerCase().includes(query);
      return matchesTab && matchesSearch;
    });
  }, [activeTab, searchQuery, transactions]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader
          title="Daily Transactions"
          subtitle="Review the latest transaction activity across the workspace."
        />
        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={[
            { id: "all", label: "All Transactions" },
            { id: "success", label: "Successful" },
            { id: "failed", label: "Failed" },
          ]}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          placeholder="Search by customer, phone or transaction code..."
          rightElement={
            <Button
              variant="outline"
              className="h-10 border-white/10 bg-card/60 rounded-xl text-xs font-normal uppercase tracking-[0.18em] gap-2 px-4 transition-all cursor-pointer"
            >
              <IconDownload size={18} /> Export
            </Button>
          }
        />
        <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl overflow-hidden shadow-default">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 dark:border-border/60">
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Customer
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Package
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Phone
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Transaction
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Amount
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Status
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em] text-right">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-10 text-center text-foreground/50 text-sm"
                    >
                      Loading transactions...
                    </td>
                  </tr>
                ) : entries.length ? (
                  entries.map((item: TransactionRecord, i: number) => (
                    <tr
                      key={item._id || item.id || i}
                      className="group hover:bg-primary/5 transition-all duration-300 cursor-pointer"
                    >
                      <td className="px-6 py-4 text-[13px] md:text-sm font-mono text-foreground group-hover:text-primary transition-colors">
                        {item.customer || item.account || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-sm font-normal text-foreground">
                        {item.packageTitle || item.packageName || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-sm font-mono text-foreground/70">
                        {item.phone || item.msisdn || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-sm font-mono text-foreground/70">
                        {item.trx || item.code || item.transactionId || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-sm font-mono text-foreground">
                        Ksh{" "}
                        {Number(
                          item.amount || item.amountPaid || 0,
                        ).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center justify-center px-2 py-0.5 rounded text-[11px] md:text-xs font-normal border",
                            String(item.status || "")
                              .toLowerCase()
                              .includes("success")
                              ? "bg-green-500/10 text-green-500 border-green-500/20"
                              : "bg-red-500/10 text-red-500 border-red-500/20",
                          )}
                        >
                          {item.status || "Unknown"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-sm font-mono text-foreground/60 text-right">
                        {item.date || item.createdAt || "N/A"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-10 text-center text-foreground/50 text-sm"
                    >
                      No transactions matched this filter.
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
