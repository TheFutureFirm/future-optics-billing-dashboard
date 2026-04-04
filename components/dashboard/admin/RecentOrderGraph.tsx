"use client";

import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { recentOrdersTimeline } from "@/lib/mock-data/admin-dashboard";
import { motion } from "framer-motion";

export interface TimelineData {
  day: string;
  value: number;
}

export default function RecentOrderGraph({ data }: { data?: TimelineData[] }) {
  const chartData = data || recentOrdersTimeline;
  const maxValue = Math.max(...(chartData || []).map((d: any) => d.value || 0));
  const avgValue = (
    (chartData || []).reduce((sum: number, d: any) => sum + (d.value || 0), 0) /
    (chartData?.length || 1)
  ).toFixed(0);
  const lastValue = (chartData && chartData[chartData.length - 1]?.value) || 0;
  const previousValue = (chartData && chartData[chartData.length - 2]?.value) || lastValue;
  const trend = lastValue >= previousValue ? "up" : "down";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full space-y-6 h-full"
    >
      {/* Card Container */}
      <div className="rounded-3xl border border-white/10 bg-linear-to-br from-card/80 via-card/40 to-card/20 backdrop-blur-xl shadow-lg overflow-hidden flex flex-col h-full">
        {/* Header */}
        <div className="px-6 md:px-8 pt-6 md:pt-8 pb-4 md:pb-6 border-b border-white/5">
          <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-3 md:gap-0">
            <div>
              <h3 className="text-xl md:text-2xl font-medium text-foreground">Order Activity</h3>
              <p className="text-xs md:text-[13px] text-foreground/50 font-medium mt-1">7-day transaction timeline</p>
            </div>
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full w-fit ${trend === 'up' ? 'bg-rose-500/10 border border-rose-500/20' : 'bg-emerald-500/10 border border-emerald-500/20'}`}>
              <span className={`text-xs md:text-sm font-medium ${trend === 'up' ? 'text-rose-500' : 'text-emerald-500'}`}>
                {trend === 'up' ? '↑' : '↓'} {Math.abs(Number(lastValue) - Number(previousValue))}
              </span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="px-6 md:px-8 py-4 md:py-5 border-b border-white/5 grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-4">
          <div className="space-y-1">
            <p className="text-[10px] md:text-[11px] font-semibold text-foreground/40 uppercase ">Peak Orders</p>
            <p className="text-2xl md:text-2xl font-mono font-medium text-indigo-500">{maxValue}</p>
            <p className="text-[10px] md:text-[11px] text-foreground/40 mt-1">Highest activity</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] md:text-[11px] font-semibold text-foreground/40 uppercase ">Average</p>
            <p className="text-2xl md:text-2xl font-mono font-medium text-purple-500">{avgValue}</p>
            <p className="text-[10px] md:text-[11px] text-foreground/40 mt-1">Daily average</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] md:text-[11px] font-semibold text-foreground/40 uppercase ">Current</p>
            <p className="text-2xl md:text-2xl font-mono font-medium text-cyan-500">{lastValue}</p>
            <p className="text-[10px] md:text-[11px] text-foreground/40 mt-1">Latest reading</p>
          </div>
        </div>

        {/* Chart */}
        <div className="p-4 md:p-8 flex-1 min-h-60 md:min-h-75">
          <div className="h-full w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="orderGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.5} />
                    <stop offset="45%" stopColor="#8b5cf6" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.01} />
                  </linearGradient>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                    <feMerge>
                      <feMergeNode in="coloredBlur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="rgba(100,116,139,0.1)"
                />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "rgba(100,116,139,0.5)",
                    fontSize: 12,
                    fontFamily: "monospace",
                    fontWeight: 500,
                  }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "rgba(100,116,139,0.5)",
                    fontSize: 12,
                    fontFamily: "monospace",
                    fontWeight: 500,
                  }}
                />
                <Tooltip
                  cursor={{
                    stroke: "rgba(139,92,246,0.3)",
                    strokeWidth: 2,
                    fill: "rgba(139,92,246,0.05)",
                  }}
                  contentStyle={{
                    backgroundColor: "rgba(30, 30, 46, 0.95)",
                    border: "1px solid rgba(139,92,246,0.3)",
                    borderRadius: "14px",
                    backdropFilter: "blur(10px)",
                    boxShadow: "0 8px 32px rgba(139,92,246,0.1)",
                  }}
                  itemStyle={{
                    color: "#a78bfa",
                    fontWeight: 600,
                    fontFamily: "monospace",
                    fontSize: 14,
                  }}
                  labelStyle={{
                    color: "rgba(168,139,250,0.7)",
                    fontFamily: "monospace",
                    fontSize: 12,
                    paddingBottom: "6px",
                  }}
                />
                <Area
                  type="natural"
                  dataKey="value"
                  stroke="#8b5cf6"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#orderGradient)"
                  animationDuration={1200}
                  isAnimationActive={true}
                  filter="url(#glow)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Footer Legend */}
        <div className="px-6 md:px-8 py-4 md:py-5 border-t border-white/5 flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-linear-to-br from-purple-500 to-indigo-600" />
              <span className="text-xs font-medium text-foreground/60">Order Volume</span>
            </div>
          </div>
          <p className="text-[10px] md:text-[11px] text-foreground/40">Live data • Updated in real-time</p>
        </div>
      </div>
    </motion.div>
  );
}
