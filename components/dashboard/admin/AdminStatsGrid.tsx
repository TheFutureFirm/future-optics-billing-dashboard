"use client";

import React from "react";
import { IconUsers, IconShoppingCart, IconLayoutDashboard, IconClock } from "@tabler/icons-react";
import { adminStats } from "@/lib/mock-data/admin-dashboard";

export default function AdminStatsGrid() {
  const stats = [
    { label: "Total Companies", value: adminStats.totalCompanies, icon: IconUsers, color: "text-indigo-500", bg: "bg-indigo-500/10" },
    { label: "Total Orders", value: adminStats.totalOrders, icon: IconShoppingCart, color: "text-orange-500", bg: "bg-orange-500/10" },
    { label: "Total Plans", value: adminStats.totalPlans, icon: IconLayoutDashboard, color: "text-rose-500", bg: "bg-rose-500/10" },
    { label: "Total Amount", value: `KES ${adminStats.totalAmount.toLocaleString()}`, icon: IconClock, color: "text-cyan-500", bg: "bg-cyan-500/10" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
      {stats.map((stat, i) => (
        <div 
          key={i} 
          className="group relative overflow-hidden rounded-xl border border-border/50 bg-card p-5 shadow-sm cursor-pointer hover:border-primary/30 hover:shadow-md dark:hover:bg-white/2 transition-all h-full flex flex-col justify-between"
        >
          <div className={`absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-transparent via-${stat.color.replace("text-", "")} to-transparent opacity-0 group-hover:opacity-100 transition-opacity`} />
          <div className="absolute -right-6 -top-6 w-32 h-32 bg-primary/5 blur-3xl rounded-full group-hover:bg-primary/10 transition-colors" />
          
          <div className="flex items-center gap-4 mb-4">
            <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color} shadow-sm group-hover:scale-105 transition-transform`}>
              <stat.icon stroke={1.5} size={20} />
            </div>
            <p className="text-[13px] font-medium text-foreground/60 tracking-wide">
              {stat.label}
            </p>
          </div>
          
          <div className="mt-auto">
            <h3 className="text-3xl font-medium tracking-wide">
              <span className="font-mono">{stat.value}</span>
            </h3>
          </div>
        </div>
      ))}
    </div>
  );
}
