"use client";

import React, { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { cn } from "@/lib/utils";
import { useDashboardCollection } from "@/lib/hooks/useApi";

type SetupOrder = {
  _id?: string;
  id?: string | number;
  orderId?: string | number;
  name?: string;
  companyName?: string;
  plan?: string;
  planName?: string;
  price?: string | number;
  amount?: string | number;
  status?: string;
  type?: string;
  paymentType?: string;
  date?: string;
  createdAt?: string;
  coupon?: string;
  invoice?: string;
  invoiceNote?: string;
};

export default function OrdersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const { data: orders = [], isLoading } = useDashboardCollection<SetupOrder>(
    "orders",
    { limit: 500 },
  );
  const entries = useMemo(
    () =>
      orders.filter(
        (order) =>
          !searchQuery ||
          JSON.stringify(order)
            .toLowerCase()
            .includes(searchQuery.toLowerCase()),
      ),
    [orders, searchQuery],
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader
          title="Orders History"
          subtitle="Review billing orders, plan purchases, and payment outcomes."
        />
        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={[]}
          activeTab=""
          onTabChange={() => {}}
          placeholder="Search orders..."
        />
        <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl overflow-hidden shadow-default">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 dark:border-border/60">
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Order ID
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Name
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Plan Name
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Price
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Status
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Payment Type
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Date
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Coupon
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Invoice
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-6 py-10 text-center text-foreground/50 text-sm"
                    >
                      Loading orders...
                    </td>
                  </tr>
                ) : entries.length ? (
                  entries.map((order: SetupOrder) => (
                    <tr
                      key={order._id || order.id}
                      className="group hover:bg-white/5 transition-all duration-300"
                    >
                      <td className="px-6 py-4 text-[13px] font-mono text-foreground/80">
                        {order.id || order.orderId}
                      </td>
                      <td className="px-6 py-4 text-[13px] font-normal text-foreground uppercase tracking-[0.12em]">
                        {order.name || order.companyName || "-"}
                      </td>
                      <td className="px-6 py-4 text-[13px] font-normal text-foreground/90">
                        {order.plan || order.planName || "-"}
                      </td>
                      <td className="px-6 py-4 text-[13px] font-mono text-foreground">
                        {order.price || order.amount || "-"}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[11px] font-normal border",
                            String(order.status || "")
                              .toLowerCase()
                              .includes("success")
                              ? "bg-green-500/10 text-green-500 border-green-500/20"
                              : "bg-red-500/10 text-red-500 border-red-500/20",
                          )}
                        >
                          {order.status || "Unknown"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[13px] font-normal text-foreground/80">
                        {order.type || order.paymentType || "-"}
                      </td>
                      <td className="px-6 py-4 text-[13px] font-mono text-foreground/70">
                        {order.date || order.createdAt || "-"}
                      </td>
                      <td className="px-6 py-4 text-[13px] font-mono text-foreground/50 text-center">
                        {order.coupon || "-"}
                      </td>
                      <td className="px-6 py-4 text-[13px] font-normal text-foreground/80">
                        {order.invoice || order.invoiceNote || "-"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-6 py-10 text-center text-foreground/50 text-sm"
                    >
                      No orders matched the current view.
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
