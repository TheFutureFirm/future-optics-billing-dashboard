"use client";

import React from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import {
  IconArrowUpRight,
  IconArrowDownRight,
  IconBuildingSkyscraper,
} from "@tabler/icons-react";
import { topCompanies, revenueByPlan } from "@/lib/mock-data/admin-dashboard";

export function TopCompaniesList() {
  return (
    <div className="w-full space-y-4 h-full flex flex-col">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-xl font-medium tracking-wide">
          Top Ecosystem Earners
        </h3>
      </div>
      <div className="bg-card/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-sm grow group hover:border-white/20 dark:hover:bg-white/2 transition-colors cursor-pointer">
        <div className="space-y-4">
          {topCompanies.map((company, i) => (
            <div
              key={company.id}
              className="flex items-center justify-between p-3 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <IconBuildingSkyscraper size={18} stroke={1.5} />
                </div>
                <div>
                  <p className="text-[14px] font-medium tracking-wide">
                    {company.name}
                  </p>
                  <p className="text-[12px] text-foreground/50 font-mono mt-0.5">
                    {company.users} Active Users
                  </p>
                </div>
              </div>
              <div className="text-right flex flex-col items-end">
                <p className="text-[14px] font-medium tracking-wide font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                  KES {company.mrr.toLocaleString()}
                </p>
                <div
                  className={`flex items-center gap-1 mt-1 text-[11px] font-mono tracking-wide ${company.growth.startsWith("+") ? "text-emerald-500" : "text-rose-500"}`}
                >
                  {company.growth.startsWith("+") ? (
                    <IconArrowUpRight size={12} />
                  ) : (
                    <IconArrowDownRight size={12} />
                  )}
                  {company.growth}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function RevenueByPlanDonut() {
  const totalRevenue = revenueByPlan.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="w-full space-y-4 h-full flex flex-col">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-xl font-medium tracking-wide">
          Revenue Distribution
        </h3>
      </div>
      <div className="bg-card/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-sm grow flex flex-col items-center justify-center group hover:border-white/20 dark:hover:bg-white/2 transition-colors relative overflow-hidden cursor-pointer">
        <div className="h-[220px] w-[220px] relative mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={revenueByPlan}
                innerRadius={65}
                outerRadius={90}
                paddingAngle={2}
                dataKey="value"
                stroke="none"
              >
                {revenueByPlan.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid rgba(100,116,139,0.2)",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
                itemStyle={{
                  fontWeight: 500,
                  fontFamily: "monospace",
                  color: "hsl(var(--foreground))",
                }}
                formatter={(value: any) => [
                  `KES ${Number(value).toLocaleString()}`,
                  "Revenue",
                ]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-[10px] font-medium text-foreground/40 uppercase tracking-wide mb-1">
              Total MRR
            </span>
            <span className="text-xl font-mono tracking-wide text-foreground">
              {Math.round(totalRevenue / 1000)}k
            </span>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-center gap-6 w-full px-4">
          {revenueByPlan.map((plan, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <div className="flex items-center gap-1.5">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: plan.color }}
                />
                <span className="text-[12px] font-medium tracking-wide">
                  {plan.name}
                </span>
              </div>
              <span className="text-[11px] font-mono tracking-wide text-foreground/50 border border-border/50 px-1.5 py-px rounded bg-card">
                {Math.round((plan.value / totalRevenue) * 100)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
