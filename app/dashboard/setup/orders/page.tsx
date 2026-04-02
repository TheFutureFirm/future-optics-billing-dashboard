"use client";

import React, { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { cn } from "@/lib/utils";
import { useDashboardCollection } from "@/lib/hooks/useApi";

export default function OrdersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const { data: orders = [], isLoading } = useDashboardCollection<any>("orders", { limit: 500 });
  const entries = useMemo(() => orders.filter((order) => !searchQuery || JSON.stringify(order).toLowerCase().includes(searchQuery.toLowerCase())), [orders, searchQuery]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader title="Orders History" subtitle="Billing procurements loaded from the API" />
        <SearchFilterBar searchQuery={searchQuery} onSearchChange={setSearchQuery} tabs={[]} activeTab="" onTabChange={() => {}} placeholder="Search orders..." />
        <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl overflow-hidden shadow-default">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead><tr className="bg-white/5 border-b border-white/10 dark:border-border/60"><th className="px-6 py-4.5 text-[11px] md:text-xs font-medium text-foreground/60 uppercase tracking-widest">Order ID</th><th className="px-6 py-4.5 text-[11px] md:text-xs font-medium text-foreground/60 uppercase tracking-widest">Name</th><th className="px-6 py-4.5 text-[11px] md:text-xs font-medium text-foreground/60 uppercase tracking-widest">Plan Name</th><th className="px-6 py-4.5 text-[11px] md:text-xs font-medium text-foreground/60 uppercase tracking-widest">Price</th><th className="px-6 py-4.5 text-[11px] md:text-xs font-medium text-foreground/60 uppercase tracking-widest">Status</th><th className="px-6 py-4.5 text-[11px] md:text-xs font-medium text-foreground/60 uppercase tracking-widest">Payment Type</th><th className="px-6 py-4.5 text-[11px] md:text-xs font-medium text-foreground/60 uppercase tracking-widest">Date</th><th className="px-6 py-4.5 text-[11px] md:text-xs font-medium text-foreground/60 uppercase tracking-widest">Coupon</th><th className="px-6 py-4.5 text-[11px] md:text-xs font-medium text-foreground/60 uppercase tracking-widest">Invoice</th></tr></thead>
              <tbody className="divide-y divide-white/5">{isLoading ? <tr><td colSpan={9} className="px-6 py-10 text-center text-foreground/50 text-sm">Loading order history from the API...</td></tr> : entries.length ? entries.map((order: any) => <tr key={order._id || order.id} className="group hover:bg-white/5 transition-all duration-300"><td className="px-6 py-4 text-[13px] font-mono text-foreground/80">{order.id || order.orderId}</td><td className="px-6 py-4 text-[13px] font-medium text-foreground uppercase tracking-wide">{order.name || order.companyName || "-"}</td><td className="px-6 py-4 text-[13px] font-medium text-foreground/90">{order.plan || order.planName || "-"}</td><td className="px-6 py-4 text-[13px] font-mono text-foreground">{order.price || order.amount || "-"}</td><td className="px-6 py-4"><span className={cn("inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[11px] font-medium border", String(order.status || "").toLowerCase().includes("success") ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-red-500/10 text-red-500 border-red-500/20")}>{order.status || "Unknown"}</span></td><td className="px-6 py-4 text-[13px] font-medium text-foreground/80">{order.type || order.paymentType || "-"}</td><td className="px-6 py-4 text-[13px] font-mono text-foreground/70">{order.date || order.createdAt || "-"}</td><td className="px-6 py-4 text-[13px] font-mono text-foreground/50 text-center">{order.coupon || "-"}</td><td className="px-6 py-4 text-[13px] font-medium text-foreground/80">{order.invoice || order.invoiceNote || "-"}</td></tr>) : <tr><td colSpan={9} className="px-6 py-10 text-center text-foreground/50 text-sm">No orders were returned by the API.</td></tr>}</tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
