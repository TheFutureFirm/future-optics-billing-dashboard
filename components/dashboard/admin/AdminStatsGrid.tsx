"use client";

import React from "react";
import {
  IconUsers,
  IconShoppingCart,
  IconLayoutDashboard,
  IconClock,
} from "@tabler/icons-react";
import { adminStats } from "@/lib/mock-data/admin-dashboard";
import { cn } from "@/lib/utils";

export default function AdminStatsGrid() {
  const stats = [
    {
      label: "Total Companies",
      value: adminStats.totalCompanies,
      icon: IconUsers,
      color: "indigo-500",
      accent: "text-indigo-500",
      borderColor: "group-hover:border-indigo-500/20",
    },
    {
      label: "Total Orders",
      value: adminStats.totalOrders,
      icon: IconShoppingCart,
      color: "orange-500",
      accent: "text-orange-500",
      borderColor: "group-hover:border-orange-500/20",
    },
    {
      label: "Total Plans",
      value: adminStats.totalPlans,
      icon: IconLayoutDashboard,
      color: "rose-500",
      accent: "text-rose-500",
      borderColor: "group-hover:border-rose-500/20",
    },
    {
      label: "Total Amount",
      value: `KES ${adminStats.totalAmount.toLocaleString()}`,
      icon: IconClock,
      color: "cyan-500",
      accent: "text-cyan-500",
      borderColor: "group-hover:border-cyan-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
      {stats.map((stat, i) => (
        <div
          key={i}
          className={cn(
            "group relative bg-card/40 backdrop-blur-3xl border border-border/60 rounded-2xl p-4 flex items-center gap-4 overflow-hidden transition-all duration-300",
            "hover:-translate-y-0.5 hover:shadow-lg hover:bg-card/60 cursor-pointer",
            stat.borderColor,
          )}
        >
          {/* Top Gradient Line */}
          <div
            className={cn(
              "absolute inset-x-0 top-0 h-px bg-linear-to-r opacity-0 group-hover:opacity-100 transition-opacity",
              `from-${stat.color}/0 via-${stat.color}/40 to-${stat.color}/0`,
            )}
          />

          {/* Icon Container */}
          <div
            className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border transition-all duration-300 group-hover:scale-110",
              `bg-${stat.color}/10 border-${stat.color}/20`,
            )}
          >
            <stat.icon size={20} className={stat.accent} stroke={1.5} />
          </div>

          {/* Content */}
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wide text-foreground/40 font-medium mb-0.5 truncate">
              {stat.label}
            </p>
            <h3 className="text-xl lg:text-2xl font-mono font-medium text-foreground truncate transition-colors">
              {stat.value}
            </h3>
          </div>
        </div>
      ))}
    </div>
  );
}
