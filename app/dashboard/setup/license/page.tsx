"use client";

import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { IconCheck } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { RenewPlanModal } from "@/components/setup/RenewPlanModal";
import { AddExtraClientsModal } from "@/components/setup/AddExtraClientsModal";
import { useDashboardCollection } from "@/lib/hooks/useApi";

type LicensePayment = {
  _id?: string;
  id?: string | number;
  orderId?: string | number;
  plan?: string;
  price?: string | number;
  status?: string;
  code?: string;
  date?: string;
  createdAt?: string;
};

type LicensePlan = {
  _id?: string;
  id?: string | number;
  name?: string;
  price?: string | number;
  maxCustomers?: string | number;
  features?: string[];
};

export default function LicensePage() {
  const { data: payments = [] } = useDashboardCollection<LicensePayment>(
    "license-payments",
    { limit: 100 },
  );
  const { data: plans = [] } = useDashboardCollection<LicensePlan>("license-plans", {
    limit: 20,
  });
  const [isRenewModalOpen, setIsRenewModalOpen] = useState(false);
  const [isExtraClientsModalOpen, setIsExtraClientsModalOpen] = useState(false);
  const [activePlanTarget, setActivePlanTarget] = useState({
    title: "Current Plan",
    price: "KES 0",
  });
  const latestPayment = payments[0];
  const currentPlan = latestPayment?.plan || plans[0]?.name || "Not configured";
  const maxCustomers =
    plans.find((plan: LicensePlan) => plan.name === currentPlan)?.maxCustomers ||
    "N/A";

  const openSubscribe = (title: string, price: string | number) => {
    setActivePlanTarget({ title, price: `KES ${price}` });
    setIsRenewModalOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <DashboardHeader
          title="License & Subscriptions"
          subtitle="Review license status, plan coverage, and renewal activity."
        />
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="bg-card border border-primary/30 rounded-2xl p-6 shadow-sm flex flex-col h-full xl:col-span-1">
            <h3 className="text-[17px] font-normal text-foreground tracking-[0.12em] mb-6">
              Current License Information
            </h3>
            <div className="space-y-4 flex-1">
              <div className="flex justify-between items-center text-[13px] border-b border-border/60 pb-3">
                <span className="font-normal tracking-[0.08em] text-foreground/90">
                  Plan Name:
                </span>
                <span className="font-normal tracking-[0.08em] text-foreground">
                  {currentPlan}
                </span>
              </div>
              <div className="flex justify-between items-center text-[13px] border-b border-border/60 pb-3">
                <span className="font-normal tracking-[0.08em] text-foreground/90">
                  Maximum Customers:
                </span>
                <span className="font-mono text-foreground font-normal">
                  {maxCustomers}
                </span>
              </div>
              <div className="flex justify-between items-center text-[13px] pb-2">
                <span className="font-normal tracking-[0.08em] text-foreground/90">
                  Latest Payment:
                </span>
                <span className="font-mono text-foreground font-normal">
                  {latestPayment?.date || latestPayment?.createdAt || "N/A"}
                </span>
              </div>
            </div>
            <div className="flex gap-3 mt-4 pt-4">
              <Button
                onClick={() =>
                  openSubscribe(currentPlan, latestPayment?.price || 0)
                }
                className="flex-1 bg-white/10 hover:bg-white/15 text-foreground/90 rounded-xl transition-colors cursor-pointer text-[13px]"
              >
                Renew Plan
              </Button>
              <Button
                onClick={() => setIsExtraClientsModalOpen(true)}
                className="flex-1 bg-white/10 hover:bg-white/15 text-foreground/90 rounded-xl transition-colors cursor-pointer text-[13px]"
              >
                Add Extra Clients
              </Button>
            </div>
          </div>
          <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl p-6 shadow-sm xl:col-span-2 overflow-hidden flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-[15px] font-normal text-foreground/80 tracking-[0.12em]">
                Recent Payments
              </h3>
            </div>
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse min-w-162.5">
                <thead>
                  <tr className="border-b border-border/60">
                    <th className="py-3 px-2 text-[11px] font-normal text-foreground/60 uppercase tracking-[0.18em]">
                      Order ID
                    </th>
                    <th className="py-3 px-2 text-[11px] font-normal text-foreground/60 uppercase tracking-[0.18em]">
                      Plan Name
                    </th>
                    <th className="py-3 px-2 text-[11px] font-normal text-foreground/60 uppercase tracking-[0.18em]">
                      Price
                    </th>
                    <th className="py-3 px-2 text-[11px] font-normal text-foreground/60 uppercase tracking-[0.18em]">
                      Status
                    </th>
                    <th className="py-3 px-2 text-[11px] font-normal text-foreground/60 uppercase tracking-[0.18em]">
                      Mpesa Code
                    </th>
                    <th className="py-3 px-2 text-[11px] font-normal text-foreground/60 uppercase tracking-[0.18em]">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {payments.length ? (
                    payments.map((payment: LicensePayment) => (
                      <tr
                        key={payment._id || payment.id}
                        className="group hover:bg-white/5 transition-colors"
                      >
                        <td className="py-3.5 px-2 text-[13px] font-mono text-foreground/70">
                          {payment.id || payment.orderId}
                        </td>
                        <td className="py-3.5 px-2 text-[13px] font-normal tracking-[0.08em] text-foreground/90">
                          {payment.plan}
                        </td>
                        <td className="py-3.5 px-2 text-[13px] font-mono text-foreground/90">
                          {payment.price}
                        </td>
                        <td className="py-3.5 px-2">
                          <span
                            className={cn(
                              "inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[11px] font-normal border",
                              String(payment.status || "")
                                .toLowerCase()
                                .includes("success")
                                ? "bg-green-500/10 text-green-500 border-green-500/20"
                                : "bg-red-500/10 text-red-500 border-red-500/20",
                            )}
                          >
                            {payment.status || "Unknown"}
                          </span>
                        </td>
                        <td className="py-3.5 px-2 text-[13px] font-mono text-foreground/50">
                          {payment.code || "-"}
                        </td>
                        <td className="py-3.5 px-2 text-[13px] font-mono text-foreground/70">
                          {payment.date || payment.createdAt || "-"}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-8 px-2 text-sm text-foreground/50 text-center"
                      >
                        No license payments are available for this view.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div>
          <h2 className="text-xl font-normal tracking-[0.12em] text-foreground mb-4">
            Our Plans
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {plans.length ? (
              plans.map((plan: LicensePlan, index: number) => (
                <div
                  key={plan._id || plan.id || index}
                  className="bg-transparent border border-primary/30 rounded-2xl p-6 flex flex-col h-full hover:border-primary shrink-0 transition-colors group"
                >
                  <div className="mb-4 inline-flex">
                    <span className="bg-primary/20 text-primary-foreground text-xs font-normal px-2 py-0.5 rounded uppercase tracking-[0.18em]">
                      {plan.name}
                    </span>
                  </div>
                  <div className="mb-6 flex items-baseline">
                    <span className="text-primary font-normal tracking-[0.08em] text-sm mr-1">
                      KES
                    </span>
                    <span className="text-primary font-normal text-3xl font-mono tracking-[0.06em]">
                      {plan.price}
                    </span>
                  </div>
                  <div className="flex-1 space-y-3 mb-8">
                    {(plan.features || []).map(
                      (feature: string, featureIndex: number) => (
                        <div
                          key={featureIndex}
                          className="flex items-start gap-2.5"
                        >
                          <IconCheck className="w-4 h-4 text-primary/70 shrink-0 mt-0.5" />
                          <span className="text-[12px] text-foreground/70">
                            {feature}
                          </span>
                        </div>
                      ),
                    )}
                  </div>
                  <Button
                    onClick={() => plan.name && openSubscribe(plan.name, plan.price || 0)}
                    className="w-full bg-primary hover:bg-primary-hover text-white rounded-xl py-5 shadow-lg shadow-primary/20 transition-all font-normal tracking-[0.12em] text-sm group-hover:-translate-y-1 cursor-pointer"
                  >
                    Subscribe
                  </Button>
                </div>
              ))
            ) : (
              <div className="text-sm text-foreground/50">
                No plans are available yet.
              </div>
            )}
          </div>
        </div>
        <RenewPlanModal
          isOpen={isRenewModalOpen}
          onClose={() => {
            setIsRenewModalOpen(false);
            toast.success("Plan renewal request queued.");
          }}
          onSubmit={() => {
            setIsRenewModalOpen(false);
            toast.success("Plan renewal request queued.");
          }}
          isLoading={false}
          packageTitle={activePlanTarget.title}
          price={activePlanTarget.price}
        />
        <AddExtraClientsModal
          isOpen={isExtraClientsModalOpen}
          onClose={() => {
            setIsExtraClientsModalOpen(false);
            toast.success("Extra client request queued.");
          }}
          onSubmit={() => {
            setIsExtraClientsModalOpen(false);
            toast.success("Extra client request queued.");
          }}
          isLoading={false}
        />
      </div>
    </DashboardLayout>
  );
}
