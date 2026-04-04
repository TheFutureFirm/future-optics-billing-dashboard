"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  IconCheck,
  IconEye,
  IconReceipt2,
  IconRefresh,
} from "@tabler/icons-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSystemTransactions } from "@/lib/hooks/useApi";

type SystemTransaction = {
  id?: string;
  account?: string;
  customer?: string;
  companyName?: string;
  packageName?: string;
  packageTitle?: string;
  amount?: number;
  status?: string;
  gateway?: string;
  createdAt?: string;
  date?: string;
  code?: string;
  trx?: string;
  transactionId?: string;
};

function statusBadge(status?: string) {
  const value = String(status || "").toLowerCase();

  if (value.includes("true") || value.includes("success")) {
    return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
  }

  if (value.includes("pending")) {
    return "bg-amber-500/10 text-amber-400 border border-amber-500/20";
  }

  return "bg-rose-500/10 text-rose-400 border border-rose-500/20";
}

export default function AdminOrdersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const { data: orders = [], isLoading } = useSystemTransactions();

  const tabs = [
    { id: "all", label: "All Orders" },
    { id: "success", label: "Success" },
    { id: "pending", label: "Pending" },
    { id: "failed", label: "Failed" },
  ];

  const filteredOrders = useMemo(() => {
    return orders.filter((order: SystemTransaction) => {
      const status = String(order.status || "").toLowerCase();
      const query = `${order.id || ""} ${order.customer || ""} ${order.account || ""} ${order.packageName || ""} ${order.packageTitle || ""}`.toLowerCase();

      if (activeTab === "success" && !status.includes("true") && !status.includes("success")) {
        return false;
      }

      if (activeTab === "pending" && !status.includes("pending")) {
        return false;
      }

      if (activeTab === "failed" && (status.includes("true") || status.includes("success") || status.includes("pending"))) {
        return false;
      }

      return !searchQuery || query.includes(searchQuery.toLowerCase());
    });
  }, [activeTab, orders, searchQuery]);

  const successCount = filteredOrders.filter((order: SystemTransaction) => {
    const status = String(order.status || "").toLowerCase();
    return status.includes("true") || status.includes("success");
  }).length;

  const pendingCount = filteredOrders.filter((order: SystemTransaction) =>
    String(order.status || "").toLowerCase().includes("pending")
  ).length;

  return (
    <DashboardLayout>
      <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-[1600px] mx-auto mt-10 lg:mt-0">
        <DashboardHeader
          title="Orders Management"
          subtitle="Review live system transactions, billing outcomes, and order-level payment metadata."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="group relative bg-card/40 backdrop-blur-3xl border border-border/60 rounded-2xl p-4 flex items-center gap-4 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-500/20 hover:shadow-lg">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <IconCheck size={20} className="text-emerald-500" stroke={1.5} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-foreground/40 font-medium mb-0.5">Successful</p>
              <p className="text-2xl font-mono font-medium text-foreground tracking-wide">{successCount}</p>
            </div>
          </div>

          <div className="group relative bg-card/40 backdrop-blur-3xl border border-border/60 rounded-2xl p-4 flex items-center gap-4 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-500/20 hover:shadow-lg">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <IconRefresh size={20} className="text-amber-500" stroke={1.5} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-foreground/40 font-medium mb-0.5">Pending</p>
              <p className="text-2xl font-mono font-medium text-foreground tracking-wide">{pendingCount}</p>
            </div>
          </div>

          <div className="group relative bg-card/40 backdrop-blur-3xl border border-border/60 rounded-2xl p-4 flex items-center gap-4 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-lg">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <IconReceipt2 size={20} className="text-primary" stroke={1.5} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-foreground/40 font-medium mb-0.5">Visible Orders</p>
              <p className="text-2xl font-mono font-medium text-foreground tracking-wide">{filteredOrders.length}</p>
            </div>
          </div>
        </div>

        <div className="w-full border-t border-border/60 pt-12" />

        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          placeholder="Search by order ID, customer, or account..."
          rightElement={
            <Button disabled className="h-10 bg-white/5 text-foreground/45 border border-white/10 rounded-xl text-xs font-medium uppercase tracking-wider gap-2 px-4 cursor-not-allowed">
              Export currently unavailable
            </Button>
          }
        />

        <div className="bg-card/40 backdrop-blur-xl border border-border/60 rounded-3xl shadow-lg overflow-hidden flex flex-col hover:border-white/10 transition-colors duration-300">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr className="border-b border-border/60 bg-background/20">
                  <th className="px-6 py-4 text-[10px] font-medium text-foreground/40 uppercase tracking-wide">Order ID</th>
                  <th className="px-6 py-4 text-[10px] font-medium text-foreground/40 uppercase tracking-wide">Customer</th>
                  <th className="px-6 py-4 text-[10px] font-medium text-foreground/40 uppercase tracking-wide">Plan</th>
                  <th className="px-6 py-4 text-[10px] font-medium text-foreground/40 uppercase tracking-wide">Amount</th>
                  <th className="px-6 py-4 text-[10px] font-medium text-foreground/40 uppercase tracking-wide">Status</th>
                  <th className="px-6 py-4 text-[10px] font-medium text-foreground/40 uppercase tracking-wide">Gateway</th>
                  <th className="px-6 py-4 text-[10px] font-medium text-foreground/40 uppercase tracking-wide">Date</th>
                  <th className="px-6 py-4 text-[10px] font-medium text-foreground/40 uppercase tracking-wide text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-foreground/50 text-sm tracking-wide">
                      Loading live system transactions...
                    </td>
                  </tr>
                ) : filteredOrders.length ? (
                  filteredOrders.map((order: SystemTransaction) => (
                    <tr key={order.id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-4">
                        <Link href={`/dashboard/admin/orders/${order.id}`} className="font-mono text-[13px] text-primary hover:underline">
                          {order.id}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-[13px] font-medium text-foreground tracking-wide">
                        {order.customer || order.account || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-[13px] text-foreground/70">
                        {order.packageTitle || order.packageName || "N/A"}
                      </td>
                      <td className="px-6 py-4 font-mono text-[13px] tracking-wide text-foreground/90">
                        KES {Number(order.amount || 0).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn("text-[10px] font-medium uppercase tracking-wide px-2.5 py-1 rounded-md", statusBadge(order.status))}>
                          {String(order.status || "unknown")}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[13px] text-foreground/70">{order.gateway || "N/A"}</td>
                      <td className="px-6 py-4 font-mono text-[12px] text-foreground/60 tracking-wider">
                        {order.date || order.createdAt || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link href={`/dashboard/admin/orders/${order.id}`} className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 text-[11px] font-medium uppercase tracking-wide text-foreground/70 hover:bg-white/10">
                          <IconEye size={15} />
                          View
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-foreground/50 text-sm tracking-wide">
                      No live orders matched the current filter.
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
