"use client";

import React from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  AreaChart,
  Area,
  Tooltip,
} from "recharts";
import { motion } from "framer-motion";

export function DailyEntries({
  data = [],
}: {
  data?: { day: string; value: number }[];
}) {
  const totalEntries = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card/40 backdrop-blur-xl border border-white/10 rounded-4xl p-6 h-full flex flex-col justify-between shadow-xl"
    >
      <div className="space-y-1">
        <p className="text-[11px] font-normal text-foreground/40 uppercase tracking-[0.2em]">
          Daily Entries
        </p>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-mono tracking-[0.08em]">
            {totalEntries}
          </span>
          <span className="text-xs font-mono text-foreground/40">Current</span>
        </div>
      </div>

      <div className="h-[140px] w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data.length > 0 ? data : [{ day: "N/A", value: 0 }]}>
            <Tooltip
              cursor={{
                stroke: "rgba(255,255,255,0.1)",
                strokeWidth: 1,
                strokeDasharray: "4 4",
              }}
              contentStyle={{
                backgroundColor: "#1e1e2d",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "12px",
              }}
              itemStyle={{
                color: "#06b6d4",
                fontWeight: 400,
                fontFamily: "monospace",
              }}
            />
            <defs>
              <linearGradient id="colorCyan" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="value"
              stroke="#06b6d4"
              fillOpacity={1}
              fill="url(#colorCyan)"
              strokeWidth={3}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

export function DailyIncome({
  data = [],
  total = 0,
}: {
  data?: { name: string; value: number }[];
  total?: string | number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-card/40 backdrop-blur-xl border border-white/10 rounded-4xl p-6 h-full flex flex-col justify-between shadow-xl"
    >
      <div className="space-y-1">
        <p className="text-[11px] font-normal text-foreground/40 uppercase tracking-[0.2em]">
          Daily Income
        </p>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-mono tracking-[0.08em]">
            Ksh {Number(total).toLocaleString()}
          </span>
          <span className="text-xs font-mono text-foreground/40">Current</span>
        </div>
      </div>

      <div className="h-[140px] w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.length > 0 ? data : [{ name: "N/A", value: 0 }]}>
            <Tooltip
              cursor={{ fill: "rgba(255,255,255,0.05)" }}
              contentStyle={{
                backgroundColor: "#1e1e2d",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "12px",
                fontSize: "13px",
              }}
              itemStyle={{
                color: "#6366f1",
                fontWeight: 400,
                fontFamily: "monospace",
              }}
            />
            <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 6, 6]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

export function EarningsDonut({
  earnings = 0,
  total = 0,
}: {
  earnings?: number;
  total?: number;
}) {
  const percentage = total > 0 ? Math.round((earnings / total) * 100) : 0;
  const customEarningsData = [
    { name: "Earnings", value: percentage, color: "#6366f1" },
    {
      name: "Remaining",
      value: 100 - percentage,
      color: "rgba(255, 255, 255, 0.05)",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-card/40 backdrop-blur-xl border border-white/10 rounded-4xl p-6 h-full flex flex-col items-center justify-center shadow-xl relative overflow-hidden"
    >
      <div className="absolute top-6 left-6 text-left">
        <p className="text-[11px] font-normal text-foreground/40 uppercase tracking-[0.2em]">
          Earnings
        </p>
        <p className="text-lg font-mono tracking-[0.08em] mt-1">
          Ksh {earnings.toLocaleString()}
        </p>
      </div>

      <div className="h-[160px] w-[160px] relative mt-8">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={customEarningsData}
              innerRadius={55}
              outerRadius={75}
              paddingAngle={0}
              dataKey="value"
              stroke="none"
              startAngle={90}
              endAngle={450}
            >
              {customEarningsData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "#1e1e2d",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "12px",
              }}
              itemStyle={{ color: "#fff" }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-mono tracking-[0.08em]">
            {percentage}%
          </span>
          <span className="text-[9px] font-normal text-foreground/30 uppercase tracking-wide">
            Growth
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center gap-1">
        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-lg shadow-indigo-500/20" />
        <span className="text-[12px] font-normal text-foreground/40 uppercase tracking-wide">
          Overall Profitability
        </span>
      </div>
    </motion.div>
  );
}
