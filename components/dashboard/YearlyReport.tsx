"use client";

import React from "react";
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
} from "recharts";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const smallAreaData = [
  { v: 10 },
  { v: 40 },
  { v: 20 },
  { v: 30 },
  { v: 25 },
  { v: 50 },
  { v: 10 },
  { v: 35 },
  { v: 45 },
];

export function YearlyReport({
  data = [],
}: {
  data?: { month: string; earning: number; expense: number }[];
}) {
  const totalEarnings = data.reduce((sum, item) => sum + item.earning, 0);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="grid grid-cols-1 lg:grid-cols-3 gap-6"
    >
      <div className="lg:col-span-2 bg-card/40 backdrop-blur-xl border border-white/10 rounded-4xl p-8 shadow-xl">
        <div className="flex flex-row items-center justify-between mb-8">
          <div>
            <h3 className="text-sm font-medium text-foreground/40 uppercase tracking-[0.2em]">
              Yearly Report
            </h3>
            <p className="text-xl font-medium tracking-tight mt-1">
              Revenue Overview
            </p>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-wide text-foreground/40">
              <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-lg shadow-indigo-500/20" />
              <span>Earning</span>
            </div>
            <div className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-wide text-foreground/40">
              <div className="w-2.5 h-2.5 rounded-full bg-orange-500 shadow-lg shadow-orange-500/20" />
              <span>Expense</span>
            </div>
          </div>
        </div>

        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={
                data.length ? data : [{ month: "N/A", earning: 0, expense: 0 }]
              }
              margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
            >
              <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.03)" />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#888888", fontSize: 10, fontWeight: 600 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#888888", fontSize: 10, fontWeight: 600 }}
              />
              <Tooltip
                cursor={{ fill: "rgba(255,255,255,0.02)" }}
                contentStyle={{
                  backgroundColor: "rgba(23, 23, 23, 0.9)",
                  borderColor: "rgba(255, 255, 255, 0.05)",
                  borderRadius: "20px",
                  backdropFilter: "blur(10px)",
                }}
              />
              <Bar
                dataKey="earning"
                fill="#6366f1"
                radius={[6, 6, 0, 0]}
                barSize={24}
              />
              <Bar
                dataKey="expense"
                fill="#f97316"
                radius={[6, 6, 0, 0]}
                barSize={24}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-linear-to-br from-indigo-500/20 to-purple-500/20 backdrop-blur-xl border border-white/10 rounded-4xl p-8 text-center flex flex-col items-center justify-center relative overflow-hidden shadow-xl">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={smallAreaData}>
              <Area
                type="monotone"
                dataKey="v"
                stroke="#6366f1"
                fill="transparent"
                strokeWidth={4}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="bg-white/5 border border-white/10 px-4 py-1.5 rounded-full text-[12px] font-medium text-white/50 tracking-[0.2em] uppercase inline-block">
            Fiscal Year Live
          </div>
          <div className="space-y-1">
            <p className="text-[11px] font-medium text-foreground/40 uppercase tracking-[0.2em]">
              Total Earnings
            </p>
            <h3 className="text-4xl font-mono tracking-tighter">
              Ksh {totalEarnings.toLocaleString()}
            </h3>
          </div>
          <div className="pt-4">
            <Button className="bg-indigo-500 hover:bg-indigo-600 text-white font-medium rounded-2xl px-10 py-2 text-sm cursor-pointer shadow-xl shadow-indigo-500/20 transition-all active:scale-95 group">
              View Detailed Reports
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
