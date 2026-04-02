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

export default function MpesaTransactionsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const { data: transactions = [], isLoading } = useTransactions({ view: "period" });

  const entries = useMemo(() => {
    return transactions.filter((item: TransactionRecord) => {
      const query = searchQuery.toLowerCase();
      const status = String(item.status || "").toLowerCase();
      const matchesTab =
        activeTab === "all" ||
        (activeTab === "successful"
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
          title="Mpesa Transactions"
          subtitle="Track mobile payment receipts across the workspace."
        />
        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={[
            { id: "all", label: "All Transactions" },
            { id: "successful", label: "Successful" },
            { id: "failed", label: "Failed" },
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
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 dark:border-border/60">
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Mpesa Code
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Account
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Paybill/Till
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Name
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
                      Loading Mpesa transactions...
                    </td>
                  </tr>
                ) : entries.length ? (
                  entries.map((item: TransactionRecord, i: number) => (
                    <tr
                      key={item._id || item.id || i}
                      className="group hover:bg-primary/5 transition-all duration-300 cursor-pointer"
                    >
                      <td className="px-6 py-4 text-[13px] md:text-sm font-mono text-primary group-hover:underline">
                        {item.code || item.trx || item.transactionId || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-sm font-normal text-foreground">
                        {item.account || item.customer || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-sm font-mono text-foreground/70">
                        {item.paybill || item.till || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-sm font-normal text-foreground">
                        {item.name || item.customerName || "N/A"}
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
                      No Mpesa transactions logged for this criteria.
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
