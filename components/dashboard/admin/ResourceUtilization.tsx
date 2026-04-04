"use client";

import React from "react";
import { resourceUtilization } from "@/lib/mock-data/admin-dashboard";
import { motion } from "framer-motion";

function ResourceGauge({
  label,
  percentage,
  subtext,
  colorClass,
  colorValue,
  icon,
  trend,
}: {
  label: string;
  percentage: number;
  subtext: string;
  colorClass: string;
  colorValue: string;
  icon: React.ReactNode;
  trend?: number;
}) {
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (circumference * percentage) / 100;

  const getStatusColor = (percent: number) => {
    if (percent < 30) return "text-emerald-500";
    if (percent < 70) return "text-amber-500";
    return "text-rose-500";
  };

  const statusColor = getStatusColor(percentage);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative group overflow-hidden bg-linear-to-br from-card/80 via-card/40 to-card/20 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 flex flex-col justify-start h-full shadow-lg hover:shadow-xl hover:border-white/20 transition-all duration-300 w-full"
    >
      {/* Background Gradient Glow */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <div className={`absolute top-0 right-0 w-96 h-96 ${colorClass.replace("text-", "bg-")}/5 blur-3xl -mr-48 -mt-48`} />
      </div>

      {/* Header */}
      <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6 pb-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-2xl ${colorClass.replace("text-", "bg-")}/10`}>
            {icon}
          </div>
          <div>
            <p className="text-[10px] md:text-[11px] font-medium text-foreground/40 uppercase">
              {label}
            </p>
            <p className="text-xs md:text-[13px] font-semibold text-foreground/70 mt-0.5">Server Metrics</p>
          </div>
        </div>
        {trend !== undefined && (
          <div className={`text-xs font-semibold ${trend >= 0 ? 'text-rose-500' : 'text-emerald-500'} md:ml-auto`}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </div>
        )}
      </div>

      {/* Gauge Circle */}
      <div className="flex-1 flex items-center justify-center">
        <div
          className="relative flex flex-col items-center justify-center group-hover:scale-[1.05] transition-transform duration-300"
          style={{ width: 160, height: 160 }}
        >
          <svg
            viewBox="0 0 180 180"
            className="w-full h-full transform -rotate-90 overflow-visible"
          >
            {/* Background Circle */}
            <circle
              cx="90"
              cy="90"
              r={radius}
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              className="text-white/5"
            />
            {/* Progress Circle */}
            <circle
              cx="90"
              cy="90"
              r={radius}
              stroke={colorValue}
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out filter drop-shadow-lg"
              style={{
                filter: `drop-shadow(0 0 8px ${colorValue}20)`,
              }}
            />
          </svg>
          {/* Center Content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className={`text-2xl md:text-3xl font-mono font-medium ${colorClass}`}
            >
              {percentage.toFixed(1)}%
            </motion.span>
            <span className={`text-[9px] md:text-[10px] font-semibold uppercase ${statusColor} mt-1`}>
              {percentage < 30 ? 'Optimal' : percentage < 70 ? 'Normal' : 'Warning'}
            </span>
          </div>
        </div>
      </div>

      {/* Footer Stats */}
      <div className="relative flex items-center justify-between gap-2 pt-6 border-t border-white/5">
        <div>
          <p className="text-[10px] md:text-[11px] text-foreground/40 font-medium uppercase truncate">{subtext}</p>
        </div>
        <div className={`w-2 h-2 rounded-full ${colorClass.replace("text-", "bg-")} shadow-lg shrink-0`} />
      </div>
    </motion.div>
  );
}

export default function ResourceUtilization() {
  return (
    <div className="w-full space-y-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-3 md:gap-0">
        <div>
          <h2 className="text-xl md:text-2xl font-medium text-foreground">Server Status</h2>
          <p className="text-xs md:text-[13px] text-foreground/50 font-medium mt-1">Real-time infrastructure monitoring</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 whitespace-nowrap">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs md:text-[12px] font-semibold text-emerald-500">All Systems Healthy</span>
        </div>
      </div>

      {/* Gauge Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 w-full">
        <ResourceGauge
          label="CPU Usage"
          percentage={resourceUtilization.cpu.percentage}
          subtext={`Core Load: ${resourceUtilization.cpu.coreLoad}`}
          colorClass="text-indigo-500"
          colorValue="#6366f1"
          icon={(
            <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2m-6 0V3m6 0v2m0 0h.01M15 19h-6" />
            </svg>
          )}
          trend={2}
        />
        <ResourceGauge
          label="Memory Usage"
          percentage={resourceUtilization.memory.percentage}
          subtext={`${resourceUtilization.memory.used} / ${resourceUtilization.memory.total}`}
          colorClass="text-emerald-500"
          colorValue="#10b981"
          icon={(
            <svg className="w-5 h-5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          )}
          trend={-1}
        />
        <ResourceGauge
          label="Disk Usage"
          percentage={resourceUtilization.disk.percentage}
          subtext={`${resourceUtilization.disk.used} / ${resourceUtilization.disk.total}`}
          colorClass="text-cyan-500"
          colorValue="#06b6d4"
          icon={(
            <svg className="w-5 h-5 text-cyan-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9-3h4m0 0h3m-3 0a3 3 0 110-6" />
            </svg>
          )}
          trend={0}
        />
      </div>
    </div>
  );
}
