"use client";

import React from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { CustomerDetailView } from "@/components/crm/CustomerDetailView";
import { IconArrowLeft } from "@tabler/icons-react";
import Link from "next/link";
import { useCustomer } from "@/lib/hooks/useApi";
import { useParams } from "next/navigation";
import { IconRefresh } from "@tabler/icons-react";

export default function CustomerProfilePage() {
  const params = useParams();
  const id = params.id as string;
  const { data: customer, isLoading } = useCustomer(id);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex bg-[#1E1E2D] rounded-2xl border border-border/60 items-center justify-center min-h-[500px] text-foreground/50">
          <IconRefresh className="animate-spin mr-2" /> Loading profile...
        </div>
      </DashboardLayout>
    );
  }

  if (!customer) {
    return (
      <DashboardLayout>
        <div className="flex bg-[#1E1E2D] rounded-2xl border border-border/60 items-center justify-center min-h-[500px] text-foreground/50">
          Customer not found
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
          <div className="flex items-center gap-5">
            <Link
              href="/dashboard/crm/customers"
              className="p-3 rounded-2xl bg-card border border-white/10 text-foreground/40 hover:text-foreground transition-all hover:bg-white/5 hover:scale-110 active:scale-95 group shadow-xl"
            >
              <IconArrowLeft
                size={22}
                className="group-hover:-translate-x-0.5 transition-transform"
              />
            </Link>
            <div className="space-y-1">
              <h1 className="text-3xl font-medium tracking-wide text-foreground">
                {customer.fullName || "User"}
              </h1>
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-foreground/30">
                <span className="text-indigo-500">Customer Profile</span>
                <span className="opacity-50">•</span>
                <span>{customer.username}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="px-6 py-2 rounded-2xl bg-card border border-white/10 text-[11px] font-medium uppercase tracking-[0.2em] text-foreground/40 hover:text-foreground hover:bg-white/5 transition-all shadow-lg active:scale-95 cursor-pointer">
              Export Data
            </button>
            <button className="px-6 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-medium uppercase tracking-[0.2em] transition-all shadow-xl shadow-indigo-600/20 active:scale-95 cursor-pointer">
              Print Invoice
            </button>
          </div>
        </div>

        <CustomerDetailView customer={customer} />
      </div>
    </DashboardLayout>
  );
}
