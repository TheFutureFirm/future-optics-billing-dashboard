"use client";

import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import {
  IconCheck,
  IconClipboardCopy,
  IconPrinter,
  IconReceipt2,
  IconCircleCheckFilled,
  IconBuildingSkyscraper,
  IconPackage,
  IconCreditCard,
  IconArrowLeft,
  IconLoader2,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { adminOrders, topCompanies } from "@/lib/mock-data/admin-dashboard";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { toast } from "sonner";
import { useParams, useRouter } from "next/navigation";

export default function OrderDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  const orderId = params?.id as string;
  const order = adminOrders.find((o) => o.id === orderId);
  const company = order
    ? topCompanies.find((c) => c.name === order.companyName)
    : null;

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
      // Simulate real hook verification
      if (!order && orderId) {
        toast.error("Order not found");
        router.push("/dashboard/admin/orders");
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [order, orderId, router]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "success":
        return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20";
      case "pending":
        return "text-amber-500 bg-amber-500/10 border-amber-500/20";
      case "failed":
        return "text-rose-500 bg-rose-500/10 border-rose-500/20";
      default:
        return "text-foreground/70 bg-white/10 border-white/10";
    }
  };

  if (isLoading || !order) {
    return (
      <DashboardLayout>
        <div className="space-y-6 animate-pulse opacity-60">
          <DashboardHeader
            title="Order Tracking"
            subtitle="Retrieving secure transaction data..."
          />
          <div className="h-64 bg-card/40 rounded-3xl w-full" />
        </div>
      </DashboardLayout>
    );
  }

  const isSuccess = order.status === "Success";

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-[1600px] mx-auto">
        <DashboardHeader
          title={`Transaction ${order.id}`}
          subtitle="Secure audit trail and fulfillment tracking for this billing cycle."
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Details Column */}
          <div className="lg:col-span-2 space-y-8">
            <div className="group relative bg-card/60 backdrop-blur-3xl border border-border/60 rounded-3xl p-8 shadow-sm overflow-hidden transition-all duration-500 hover:shadow-2xl hover:-translate-y-1 hover:border-white/10">
              <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-border/60 gap-4 relative z-10">
                <div>
                  <h3 className="text-xl font-medium tracking-wide text-foreground mb-1.5">
                    Receipt Highlights
                  </h3>
                  <p className="text-xs text-foreground/50 tracking-wide font-mono">
                    Processed on {order.date}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span
                    className={cn(
                      "text-[11px] font-medium uppercase tracking-wide px-3 py-1.5 rounded-lg border",
                      getStatusColor(order.status),
                    )}
                  >
                    {order.status}
                  </span>
                  <Button
                    onClick={() => copyToClipboard(order.id)}
                    variant="outline"
                    className="h-9 px-3.5 rounded-xl border-white/10 bg-transparent text-[11px] font-medium uppercase tracking-wider hover:bg-white/5 text-foreground/70 transition-all cursor-pointer"
                  >
                    <IconClipboardCopy size={16} className="mr-2" /> Copy ID
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-8 border-b border-border/60 relative z-10">
                <div>
                  <p className="text-[10px] uppercase font-medium tracking-wide text-foreground/40 mb-2">
                    Amount Paid
                  </p>
                  <p className="text-2xl font-medium font-mono tracking-wide text-foreground">
                    <span className="text-sm text-primary/70 mr-1">KES</span>
                    {order.price.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-medium tracking-wide text-foreground/40 mb-2">
                    Payment Method
                  </p>
                  <p className="text-sm font-medium tracking-wide text-foreground flex items-center gap-2">
                    <IconCreditCard size={18} className="text-primary/70" />
                    {order.paymentType}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-medium tracking-wide text-foreground/40 mb-2">
                    Plan Enrolled
                  </p>
                  <p className="text-sm font-medium tracking-wide text-primary flex items-center gap-2">
                    <IconPackage size={18} className="text-primary/70" />
                    {order.planName}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-medium tracking-wide text-foreground/40 mb-2">
                    Discount Map
                  </p>
                  <p className="text-sm font-medium font-mono tracking-wide text-emerald-400">
                    {order.coupon}
                  </p>
                </div>
              </div>

              <div className="pt-10 relative z-10">
                <h4 className="text-[13px] font-medium uppercase tracking-wide text-foreground/60 mb-8">
                  Fulfillment Tracking Timeline
                </h4>
                <div className="space-y-10 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-linear-to-b before:from-primary/50 before:via-primary/20 before:to-transparent">
                  <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-card bg-primary text-white shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-lg shadow-primary/20 relative z-10">
                      <IconCheck size={18} stroke={2.5} />
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white/5 border border-white/10 p-5 rounded-2xl shadow-sm transition-all hover:bg-white/10">
                      <div className="flex items-center justify-between mb-2">
                        <h5 className="font-medium text-[13px] tracking-wide text-primary">
                          Order Created
                        </h5>
                        <time className="font-mono text-[10px] tracking-wide uppercase text-foreground/40">
                          {order.date}
                        </time>
                      </div>
                      <p className="text-xs text-foreground/60 tracking-wide leading-relaxed">
                        Checkout payload successfully compiled.
                      </p>
                    </div>
                  </div>

                  <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div
                      className={cn(
                        "flex items-center justify-center w-10 h-10 rounded-full border-4 border-card shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-lg relative z-10",
                        isSuccess
                          ? "bg-primary text-white shadow-primary/20"
                          : "bg-amber-500 text-white shadow-amber-500/20",
                      )}
                    >
                      {isSuccess ? (
                        <IconCheck size={18} stroke={2.5} />
                      ) : (
                        <IconLoader2 size={18} className="animate-spin" />
                      )}
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white/5 border border-white/10 p-5 rounded-2xl shadow-sm transition-all hover:bg-white/10">
                      <div className="flex items-center justify-between mb-2">
                        <h5
                          className={cn(
                            "font-medium text-[13px] tracking-wide",
                            isSuccess ? "text-primary" : "text-amber-500",
                          )}
                        >
                          Payment Gateway
                        </h5>
                      </div>
                      <p className="text-xs text-foreground/60 tracking-wide leading-relaxed">
                        {isSuccess
                          ? `Authorized via ${order.paymentType}. Funds captured.`
                          : "Awaiting callback confirmation from merchant network."}
                      </p>
                    </div>
                  </div>

                  <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                    <div
                      className={cn(
                        "flex items-center justify-center w-10 h-10 rounded-full border-4 border-card shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-lg relative z-10",
                        isSuccess
                          ? "bg-emerald-500 text-white shadow-emerald-500/20"
                          : "bg-white/5 text-foreground/40 shadow-none border-border/60",
                      )}
                    >
                      {isSuccess ? (
                        <IconCheck size={18} stroke={2.5} />
                      ) : (
                        <IconReceipt2 size={18} stroke={1.5} />
                      )}
                    </div>
                    <div
                      className={cn(
                        "w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] border p-5 rounded-2xl shadow-sm transition-all",
                        isSuccess
                          ? "bg-emerald-500/10 border-emerald-500/20 hover:bg-emerald-500/20"
                          : "bg-white/5 border-border/60 opacity-60",
                      )}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h5
                          className={cn(
                            "font-medium text-[13px] tracking-wide",
                            isSuccess
                              ? "text-emerald-400"
                              : "text-foreground/50",
                          )}
                        >
                          Service Provisioned
                        </h5>
                      </div>
                      <p className="text-xs tracking-wide text-foreground/60 leading-relaxed">
                        {isSuccess
                          ? order.invoice
                          : "Pending payment validation."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Side Context Column */}
          <div className="space-y-8">
            {/* Company Snippet */}
            <div className="bg-card/60 backdrop-blur-3xl border border-border/60 rounded-3xl shadow-sm p-8 transition-all duration-300 hover:border-white/10">
              <div className="flex items-center gap-4 border-b border-border/60 pb-5 mb-5">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20 shrink-0">
                  <IconBuildingSkyscraper size={24} stroke={1.5} />
                </div>
                <div>
                  <h3 className="text-[15px] font-medium tracking-wide text-foreground">
                    {order.companyName}
                  </h3>
                  <p className="text-[10px] text-foreground/50 tracking-wide font-mono uppercase mt-0.5">
                    Client Workspace
                  </p>
                </div>
              </div>
              {company ? (
                <div className="space-y-4 mt-5">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-foreground/50 tracking-wide font-medium">
                      Owner
                    </span>
                    <span className="text-foreground tracking-wide font-medium">
                      {company.ownerFullname}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-foreground/50 tracking-wide font-medium">
                      Phone
                    </span>
                    <span className="text-foreground tracking-wide font-medium">
                      {company.phone}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-foreground/50 tracking-wide font-medium">
                      Email
                    </span>
                    <span className="text-foreground tracking-wide font-medium truncate max-w-[140px]">
                      {company.email}
                    </span>
                  </div>
                  <div className="mt-8">
                    <Link
                      href="/dashboard/admin/companies"
                      className="flex items-center justify-center w-full py-3 h-11 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-medium tracking-wider uppercase transition-colors text-foreground shadow-sm"
                    >
                      View Complete Profile
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center">
                  <span className="text-xs text-foreground/40 font-medium tracking-wide">
                    Detailed profile unavailable or archived.
                  </span>
                </div>
              )}
            </div>

            {/* Action Panel */}
            <div className="bg-card/60 backdrop-blur-3xl border border-border/60 rounded-3xl shadow-sm p-8 space-y-4 transition-all duration-300 hover:border-white/10">
              <h4 className="text-[11px] font-medium uppercase tracking-wide text-foreground/50 mb-5">
                Administrative Actions
              </h4>

              <Button className="w-full justify-start h-12 bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-white rounded-xl text-[11px] font-medium uppercase tracking-wide transition-all cursor-pointer shadow-none relative overflow-hidden group">
                <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <IconPrinter size={18} className="mr-3" stroke={1.5} /> Download
                Invoice
              </Button>

              <Button className="w-full justify-start h-12 bg-white/5 border border-white/10 hover:bg-white/10 text-foreground rounded-xl text-[11px] font-medium uppercase tracking-wide transition-all cursor-pointer relative overflow-hidden group">
                <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <IconReceipt2
                  size={18}
                  className="mr-3 text-foreground/60 group-hover:text-foreground transition-colors"
                  stroke={1.5}
                />{" "}
                Resend Receipt Email
              </Button>

              <Button className="w-full justify-start h-12 bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500 hover:text-white rounded-xl text-[11px] font-medium uppercase tracking-wide transition-all cursor-pointer shadow-none mt-6 relative overflow-hidden group">
                <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                Cancel Transaction
              </Button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
