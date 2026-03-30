"use client";

import React from "react";
import { IconArrowLeft } from "@tabler/icons-react";
import { usePathname, useRouter } from "next/navigation";

interface DashboardHeaderProps {
  title?: string;
  subtitle?: string;
}

export function DashboardHeader({
  title,
  subtitle,
}: DashboardHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();

  const isHome = pathname === "/dashboard";
  const derivedTitle = pathname?.split("/").pop()?.replace(/-/g, " ") || "Dashboard";
  const displayTitle = title || derivedTitle;

  return (
    <div className="relative mb-6 pt-2">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between w-full gap-4">
        {/* Left: Navigation & Context */}
        <div className="flex items-center gap-4">
          {!isHome && (
            <button
              onClick={() => router.back()}
              className="flex items-center justify-center w-10 h-10 rounded-xl bg-card border border-white/10 hover:bg-white/5 transition-all cursor-pointer group shadow-sm"
              title="Go Back"
            >
              <IconArrowLeft className="w-5 h-5 text-foreground/60 group-hover:text-primary transition-colors" />
            </button>
          )}
          
          <div className="space-y-0.5">
            <h1 className="text-2xl font-medium tracking-normal text-foreground capitalize leading-tight">
              {displayTitle}
            </h1>
            {subtitle && (
              <p className="text-[11px] font-normal text-foreground/40 uppercase tracking-widest mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
