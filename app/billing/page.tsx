"use client";

import React from "react";
import PlanDetails from "@/components/billing/PlanDetails";
import PaymentMethods from "@/components/billing/PaymentMethods";
import BillingAddress from "@/components/billing/BillingAddress";
import BillingHistory from "@/components/billing/BillingHistory";
import { IconSettings, IconUsers, IconLock, IconBell, IconCreditCard, IconLink } from "@tabler/icons-react";

export default function BillingPage() {
  const tabs = [
    { name: "Account", icon: <IconUsers className="w-4 h-4" />, active: false },
    { name: "Security", icon: <IconLock className="w-4 h-4" />, active: false },
    { name: "Billing & Plans", icon: <IconCreditCard className="w-4 h-4" />, active: true },
    { name: "Notifications", icon: <IconBell className="w-4 h-4" />, active: false },
    { name: "Connections", icon: <IconLink className="w-4 h-4" />, active: false },
  ];

  return (
    <div className="min-h-screen bg-background p-6 md:p-12">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header/Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-border pb-px overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.name}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-normal border-b-2 transition-all whitespace-nowrap ${
                tab.active 
                  ? "border-primary text-primary" 
                  : "border-transparent text-foreground/60 hover:text-primary/70 hover:border-primary/30"
              }`}
            >
              {tab.icon}
              {tab.name}
            </button>
          ))}
        </div>

        {/* Content Side-by-Side (Optional, but Vuexy uses a vertical layout for these sections) */}
        <div className="space-y-6">
          <PlanDetails />
          <PaymentMethods />
          <BillingAddress />
          <BillingHistory />
        </div>
      </div>
    </div>
  );
}
