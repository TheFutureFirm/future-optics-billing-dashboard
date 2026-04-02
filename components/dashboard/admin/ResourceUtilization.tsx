"use client";

import React from "react";
import { resourceUtilization } from "@/lib/mock-data/admin-dashboard";

function ResourceGauge({
  label,
  percentage,
  subtext,
  colorClass,
  colorValue,
}: {
  label: string;
  percentage: number;
  subtext: string;
  colorClass: string;
  colorValue: string;
}) {
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  // Make it an arch by using dasharray and offset. Let's say 75% of a circle.
  // Actually, full circle is better to match "Active Clients" ring in company dashboard.
  const strokeDashoffset = circumference - (circumference * percentage) / 100;

  return (
    <div className="relative group overflow-hidden bg-card/40 backdrop-blur-xl border border-white/10 rounded-3xl p-8 flex flex-col justify-center items-center text-center shadow-sm cursor-pointer hover:border-white/20 dark:hover:bg-white/2 transition-colors h-full min-h-[340px]">
      <div
        className={`absolute top-0 right-0 w-32 h-32 ${colorClass.replace("text-", "bg-")}/10 blur-3xl -mr-16 -mt-16 group-hover:opacity-100 opacity-50 transition-opacity`}
      />

      <p className="text-[12px] font-medium text-foreground/50 tracking-wide w-full text-center mb-6">
        {label}
      </p>

      <div
        className="relative flex flex-col items-center justify-center group-hover:scale-[1.02] transition-transform"
        style={{ width: 180, height: 180 }}
      >
        <svg
          viewBox="0 0 180 180"
          className="w-full h-full transform -rotate-90 overflow-visible"
        >
          <circle
            cx="90"
            cy="90"
            r={radius}
            stroke="currentColor"
            strokeWidth="10"
            fill="transparent"
            className="text-foreground/5 dark:text-white/5"
          />
          <circle
            cx="90"
            cy="90"
            r={radius}
            stroke={colorValue}
            strokeWidth="10"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-3xl font-mono tracking-wide ${colorClass}`}>
            {percentage.toFixed(2)}%
          </span>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-2">
        <div
          className={`w-2 h-2 rounded-full shadow-lg ${colorClass.replace("text-", "bg-")}`}
        />
        <span className="text-[13px] font-medium text-foreground/40 tracking-wide font-mono">
          {subtext}
        </span>
      </div>
    </div>
  );
}

export default function ResourceUtilization() {
  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-medium tracking-wide">
          Server Resource Utilization
        </h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        <ResourceGauge
          label="CPU Usage"
          percentage={resourceUtilization.cpu.percentage}
          subtext={`Core Load: ${resourceUtilization.cpu.coreLoad}`}
          colorClass="text-indigo-500"
          colorValue="#6366f1"
        />
        <ResourceGauge
          label="Memory Usage"
          percentage={resourceUtilization.memory.percentage}
          subtext={`${resourceUtilization.memory.used} / ${resourceUtilization.memory.total}`}
          colorClass="text-emerald-500"
          colorValue="#10b981"
        />
        <ResourceGauge
          label="Disk Usage"
          percentage={resourceUtilization.disk.percentage}
          subtext={`${resourceUtilization.disk.used} / ${resourceUtilization.disk.total}`}
          colorClass="text-cyan-500"
          colorValue="#06b6d4"
        />
      </div>
    </div>
  );
}
