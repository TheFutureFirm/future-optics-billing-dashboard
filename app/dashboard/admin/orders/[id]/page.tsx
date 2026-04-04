"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  IconArrowLeft,
  IconReceipt2,
  IconWallet,
} from "@tabler/icons-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { Button } from "@/components/ui/button";
import { useSystemTransactions } from "@/lib/hooks/useApi";

type SystemTransaction = {
  id?: string;
  account?: string;
  customer?: string;
  packageName?: string;
  packageTitle?: string;
  amount?: number;
  status?: string;
  gateway?: string;
  createdAt?: string;
  date?: string;
  phone?: string;
  code?: string;
  trx?: string;
  transactionId?: string;
  description?: string;
  checkoutId?: string;
  mpesaCode?: string;
};

export default function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { data: orders = [], isLoading } = useSystemTransactions();

  const order = useMemo(
    () => orders.find((item: SystemTransaction) => String(item.id) === params.id),
    [orders, params.id]
  );

  return (
    <DashboardLayout>
      <div className="space-y-6 mt-10 lg:mt-0">
        <div className="flex items-center justify-between gap-4">
          <DashboardHeader
            title="Order Detail"
            subtitle="Live transaction detail sourced from Ekinpay system transactions."
          />
          <Button asChild variant="outline" className="h-10 rounded-xl border-white/10 bg-transparent text-xs uppercase tracking-wide">
            <Link href="/dashboard/admin/orders">
              <IconArrowLeft size={16} />
              Back
            </Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="rounded-3xl border border-white/10 bg-card/40 p-8 text-sm text-foreground/55">
            Loading order details...
          </div>
        ) : !order ? (
          <div className="rounded-3xl border border-white/10 bg-card/40 p-8 text-sm text-foreground/55">
            No live order detail was found for `{params.id}`.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2 rounded-3xl border border-white/10 bg-card/40 p-6 space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-background/25 p-4">
                  <p className="text-[10px] uppercase tracking-wide text-foreground/40">Order ID</p>
                  <p className="mt-3 text-sm font-mono text-foreground">{order.id}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-background/25 p-4">
                  <p className="text-[10px] uppercase tracking-wide text-foreground/40">Status</p>
                  <p className="mt-3 text-sm text-foreground">{String(order.status || "unknown")}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-background/25 p-4">
                  <p className="text-[10px] uppercase tracking-wide text-foreground/40">Customer</p>
                  <p className="mt-3 text-sm text-foreground">{order.customer || order.account || "N/A"}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-background/25 p-4">
                  <p className="text-[10px] uppercase tracking-wide text-foreground/40">Plan</p>
                  <p className="mt-3 text-sm text-foreground">{order.packageTitle || order.packageName || "N/A"}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-background/25 p-4">
                  <p className="text-[10px] uppercase tracking-wide text-foreground/40">Gateway</p>
                  <p className="mt-3 text-sm text-foreground">{order.gateway || "N/A"}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-background/25 p-4">
                  <p className="text-[10px] uppercase tracking-wide text-foreground/40">Date</p>
                  <p className="mt-3 text-sm font-mono text-foreground">{order.date || order.createdAt || "N/A"}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-background/25 p-4">
                  <p className="text-[10px] uppercase tracking-wide text-foreground/40">Phone</p>
                  <p className="mt-3 text-sm font-mono text-foreground">{order.phone || "N/A"}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-background/25 p-4">
                  <p className="text-[10px] uppercase tracking-wide text-foreground/40">Reference</p>
                  <p className="mt-3 text-sm font-mono text-foreground">{order.code || order.trx || order.transactionId || order.mpesaCode || "N/A"}</p>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-background/25 p-4">
                <p className="text-[10px] uppercase tracking-wide text-foreground/40">Description</p>
                <p className="mt-3 text-sm text-foreground/70">
                  {order.description || "No additional order description was provided by Ekinpay for this transaction."}
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-3xl border border-white/10 bg-card/40 p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <IconReceipt2 size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wide text-foreground/40">Amount</p>
                    <p className="text-2xl font-mono text-foreground">KES {Number(order.amount || 0).toLocaleString()}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-card/40 p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <IconWallet size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wide text-foreground/40">Checkout ID</p>
                    <p className="text-sm font-mono text-foreground break-all">{order.checkoutId || "Not provided"}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
