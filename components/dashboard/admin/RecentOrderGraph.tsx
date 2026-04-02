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

export default function RecentOrderGraph() {
  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-xl font-medium tracking-wide">Recent Orders</h3>
      </div>
      <div className="bg-card/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-sm min-h-[480px] flex flex-col group hover:border-white/20 dark:hover:bg-white/2 transition-colors cursor-pointer">
        <div className="h-[280px] w-full mt-4 grow">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={recentOrdersTimeline}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="orderGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="rgba(100,116,139,0.15)"
              />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "rgba(100,116,139,0.6)",
                  fontSize: 12,
                  fontFamily: "monospace",
                }}
                dy={10}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "rgba(100,116,139,0.6)",
                  fontSize: 12,
                  fontFamily: "monospace",
                }}
              />
              <Tooltip
                cursor={{
                  stroke: "rgba(100,116,139,0.2)",
                  strokeWidth: 1,
                  strokeDasharray: "4 4",
                }}
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid rgba(100,116,139,0.2)",
                  borderRadius: "12px",
                }}
                itemStyle={{
                  color: "#8b5cf6",
                  fontWeight: 500,
                  fontFamily: "monospace",
                }}
                labelStyle={{
                  color: "rgba(100,116,139,0.8)",
                  fontFamily: "monospace",
                  paddingBottom: "4px",
                }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#8b5cf6"
                fillOpacity={1}
                fill="url(#orderGradient)"
                strokeWidth={3}
                animationDuration={1500}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
