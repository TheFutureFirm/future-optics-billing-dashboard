"use client";

import React, { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { Button } from "@/components/ui/button";
import { IconDownload } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import type { TransactionRecord } from "@/lib/api-client";
import { useTransactions } from "@/lib/hooks/useApi";

export default function PeriodTransactionsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const { data: transactions = [], isLoading } = useTransactions({ view: "period" });

  const entries = useMemo(() => {
    return transactions.filter((item: TransactionRecord) => {
      const query = searchQuery.toLowerCase();
      const status = String(item.status || "").toLowerCase();
      const matchesTab =
        activeTab === "all" ||
        status.includes(activeTab.replace("successful", "success"));
      const matchesSearch =
        !query || JSON.stringify(item).toLowerCase().includes(query);
      return matchesTab && matchesSearch;
    });
  }, [activeTab, searchQuery, transactions]);

  const totalAmount = entries.reduce(
    (sum: number, item: TransactionRecord) =>
      sum + Number(item.amount || item.amountPaid || 0),
    0,
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader
          title="Period Transactions"
          subtitle="Detailed transaction overview across the selected period."
        />
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          <div className="xl:col-span-1">
            <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl p-6 shadow-default sticky top-24">
              <h3 className="text-lg font-normal tracking-[0.12em] text-foreground mb-6">
                Filter by Period
              </h3>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[13px] font-normal tracking-[0.08em] text-foreground/70">
                    Start Date
                  </label>
                  <input
                    type="date"
                    className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[13px] focus:outline-none focus:ring-1 focus:ring-primary/40 font-mono text-foreground/90 cursor-pointer hover:border-white/20 transition-colors"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[13px] font-normal tracking-[0.08em] text-foreground/70">
                    End Date
                  </label>
                  <input
                    type="date"
                    className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[13px] focus:outline-none focus:ring-1 focus:ring-primary/40 font-mono text-foreground/90 cursor-pointer hover:border-white/20 transition-colors"
                  />
                </div>
                <button className="w-full bg-primary hover:bg-primary-hover text-white rounded-xl py-3 font-normal tracking-[0.14em] text-sm transition-all mt-4 shadow-sm shadow-primary/20 cursor-pointer">
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
          <div className="xl:col-span-3 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-primary/90 text-white rounded-xl p-5 shadow-sm">
                <p className="text-[13px] text-white/80 font-normal tracking-[0.14em] mb-2 uppercase">
                  Total Transactions
                </p>
                <h3 className="text-3xl font-mono font-normal">
                  {entries.length}
                </h3>
              </div>
              <div className="bg-amber-500/90 text-white rounded-xl p-5 shadow-sm">
                <p className="text-[13px] text-white/80 font-normal tracking-[0.14em] mb-2 uppercase">
                  Pending
                </p>
                <h3 className="text-3xl font-mono font-normal">
                  {
                    entries.filter((item: TransactionRecord) =>
                      String(item.status || "")
                        .toLowerCase()
                        .includes("pending"),
                    ).length
                  }
                </h3>
              </div>
              <div className="bg-green-500/90 text-white rounded-xl p-5 shadow-sm">
                <p className="text-[13px] text-white/80 font-normal tracking-[0.14em] mb-2 uppercase">
                  Total Period Amount
                </p>
                <h3 className="text-3xl font-mono font-normal tracking-[0.08em]">
                  Ksh {totalAmount.toLocaleString()}
                </h3>
              </div>
            </div>
            <SearchFilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              tabs={[
                { id: "all", label: "All Transactions" },
                { id: "successful", label: "Successful" },
              ]}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              placeholder="Search explicitly by Mpesa code or phone..."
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
                      <th className="px-5 py-4 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                        Customer
                      </th>
                      <th className="px-5 py-4 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                        Package
                      </th>
                      <th className="px-5 py-4 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                        Phone
                      </th>
                      <th className="px-5 py-4 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                        Mpesa Trx
                      </th>
                      <th className="px-5 py-4 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                        Amount
                      </th>
                      <th className="px-5 py-4 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                        Status
                      </th>
                      <th className="px-5 py-4 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em] text-right">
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
                          <td className="px-5 py-3.5 text-[13px] md:text-[14px] font-mono text-foreground/70 group-hover:text-primary transition-colors">
                            {item.customer || item.account || "N/A"}
                          </td>
                          <td className="px-5 py-3.5 text-[13px] md:text-[14px] font-mono text-foreground/70">
                            {item.packageTitle || item.packageName || "N/A"}
                          </td>
                          <td className="px-5 py-3.5 text-[13px] md:text-[14px] font-mono text-foreground">
                            {item.phone || item.msisdn || "N/A"}
                          </td>
                          <td className="px-5 py-3.5 text-[13px] md:text-[14px] font-mono text-foreground">
                            {item.trx ||
                              item.code ||
                              item.transactionId ||
                              "N/A"}
                          </td>
                          <td className="px-5 py-3.5 text-[13px] md:text-[14px] font-mono text-foreground">
                            Ksh{" "}
                            {Number(
                              item.amount || item.amountPaid || 0,
                            ).toLocaleString()}
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={cn(
                                "inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[11px] font-normal border",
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
                          <td className="px-5 py-3.5 text-[13px] md:text-[14px] font-mono text-foreground/60 text-right">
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
                          No period transactions matched this filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
