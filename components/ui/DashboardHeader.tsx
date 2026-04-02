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
        <div className="flex items-center gap-4 min-w-0 w-full">
          {!isHome && (
            <button
              onClick={() => router.back()}
              className="group relative flex items-center justify-center w-8 h-8 lg:w-9 lg:h-9 rounded-xl bg-card/40 backdrop-blur-3xl border border-border/60 hover:border-primary/40 transition-all duration-300 cursor-pointer shadow-lg active:scale-95 overflow-hidden shrink-0"
              title="Go Back"
            >
              {/* Internal Glow Effect */}
              <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/5 transition-colors duration-500" />
              
              {/* Back Icon with Slide Animation */}
              <IconArrowLeft className="w-5 h-5 text-foreground/40 group-hover:text-primary transition-all duration-300 group-hover:-translate-x-0.5 relative z-10" stroke={2} />
              
              {/* Subtle Border Glow */}
              <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-primary/0 via-primary/40 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity" />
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
