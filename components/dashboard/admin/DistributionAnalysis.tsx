"use client";

import React from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import { revenueByPlan } from "@/lib/mock-data/admin-dashboard";
import { motion } from "framer-motion";

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-[#1e1e2e]/95 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl">
        <p className="text-[10px] font-semibold text-foreground/40 uppercase tracking-widest mb-1">{data.name}</p>
        <p className="text-lg font-mono font-medium text-foreground">
          KES {Number(data.value).toLocaleString()}
        </p>
      </div>
    );
  }
  return null;
};

export interface DistributionData {
  name: string;
  value: number;
  color: string;
}

export default function DistributionAnalysis({ data }: { data?: DistributionData[] }) {
  const chartData = data || revenueByPlan;
  const totalRevenue = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="w-full h-full"
    >
      <div className="rounded-3xl border border-white/10 bg-linear-to-br from-card/80 via-card/40 to-card/20 backdrop-blur-xl shadow-lg overflow-hidden flex flex-col h-full">
        {/* Header */}
        <div className="px-6 md:px-8 pt-6 md:pt-8 pb-4 border-b border-white/5">
          <h3 className="text-xl md:text-2xl font-medium text-foreground">Revenue Distribution</h3>
          <p className="text-xs md:text-[13px] text-foreground/50 font-medium mt-1">Income allocation by pricing tier</p>
        </div>

        {/* Chart Container */}
        <div className="relative flex-1 min-h-64 flex items-center justify-center p-4">
          <div className="w-full h-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius="65%"
                  outerRadius="85%"
                  paddingAngle={8}
                  dataKey="value"
                  animationDuration={1500}
                >
                  {chartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.color} 
                      stroke="rgba(255,255,255,0.05)"
                      strokeWidth={2}
                      className="hover:opacity-80 transition-opacity cursor-pointer outline-hidden"
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Center Info */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <p className="text-[10px] md:text-[11px] font-semibold text-foreground/30 uppercase tracking-widest">Total Income</p>
            <p className="text-xl md:text-2xl font-mono font-medium text-foreground mt-1">
              KES {totalRevenue.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Legend / Stats */}
        <div className="px-6 md:px-8 py-6 border-t border-white/5 bg-white/2">
          <div className="grid grid-cols-1 gap-4">
            {chartData.map((item, index) => (
              <div key={index} className="flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full shadow-lg" style={{ backgroundColor: item.color }} />
                  <span className="text-[13px] font-medium text-foreground/70 group-hover:text-foreground transition-colors">{item.name}</span>
                </div>
                <div className="text-right">
                  <span className="text-[13px] font-mono font-medium text-foreground">
                    {totalRevenue > 0 ? ((item.value / totalRevenue) * 100).toFixed(1) : "0"}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
