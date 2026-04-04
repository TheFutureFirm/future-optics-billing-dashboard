"use client";

import React from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { IconCheck } from "@tabler/icons-react";
import { UnsupportedFeatureNotice } from "@/components/ui/UnsupportedFeatureNotice";

const placeholderFeatures = [
  "Live subscription catalog pending",
  "Customer limits pending",
  "Renewal workflow pending",
];

export default function LicensePage() {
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
                  Pending live billing sync
                </span>
              </div>
              <div className="flex justify-between items-center text-[13px] border-b border-border/60 pb-3">
                <span className="font-normal tracking-[0.08em] text-foreground/90">
                  Maximum Customers:
                </span>
                <span className="font-mono text-foreground font-normal">-</span>
              </div>
              <div className="flex justify-between items-center text-[13px] pb-2">
                <span className="font-normal tracking-[0.08em] text-foreground/90">
                  Latest Payment:
                </span>
                <span className="font-mono text-foreground font-normal">
                  Not available
                </span>
              </div>
            </div>
            <div className="flex gap-3 mt-4 pt-4">
              <Button
                disabled
                className="flex-1 bg-white/10 hover:bg-white/15 text-foreground/90 rounded-xl transition-colors text-[13px]"
              >
                Renew Plan
              </Button>
              <Button
                disabled
                className="flex-1 bg-white/10 hover:bg-white/15 text-foreground/90 rounded-xl transition-colors text-[13px]"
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
            <UnsupportedFeatureNotice
              title="License billing is not exposed in the company API surface"
              description="This area no longer relies on local mock license plans or local payment history. We will reconnect plan renewal and extra-client purchases here once Ekinpay exposes company-scoped license and subscription endpoints."
              details="Until then, renewal buttons are intentionally disabled so the dashboard does not imply a working billing flow that is not backed by the provider."
              className="flex-1"
            />
          </div>
        </div>
        <div>
          <h2 className="text-xl font-normal tracking-[0.12em] text-foreground mb-4">
            Our Plans
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-transparent border border-primary/30 rounded-2xl p-6 flex flex-col h-full">
              <div className="mb-4 inline-flex">
                <span className="bg-primary/20 text-primary-foreground text-xs font-normal px-2 py-0.5 rounded uppercase tracking-[0.18em]">
                  Awaiting Provider Catalog
                </span>
              </div>
              <div className="mb-6 flex items-baseline">
                <span className="text-primary font-normal tracking-[0.08em] text-sm mr-1">
                  KES
                </span>
                <span className="text-primary font-normal text-3xl font-mono tracking-[0.06em]">
                  -
                </span>
              </div>
              <div className="flex-1 space-y-3 mb-8">
                {placeholderFeatures.map((feature) => (
                  <div key={feature} className="flex items-start gap-2.5">
                    <IconCheck className="w-4 h-4 text-primary/70 shrink-0 mt-0.5" />
                    <span className="text-[12px] text-foreground/70">{feature}</span>
                  </div>
                ))}
              </div>
              <Button
                disabled
                className="w-full bg-primary hover:bg-primary-hover text-white rounded-xl py-5 shadow-lg shadow-primary/20 transition-all font-normal tracking-[0.12em] text-sm"
              >
                Subscribe
              </Button>
            </div>
            <div className="md:col-span-1 lg:col-span-3">
              <UnsupportedFeatureNotice
                title="Plan catalog hidden until live subscription endpoints are available"
                description="The dashboard no longer renders seeded package cards here. When Ekinpay exposes company-facing subscription products, this section will return with live pricing, feature limits, and working upgrade actions."
                className="h-full"
              />
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
