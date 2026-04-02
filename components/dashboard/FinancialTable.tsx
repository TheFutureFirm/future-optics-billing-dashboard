"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export function PackageTable({
  data = [],
}: {
  data?: Array<{
    package: string;
    serviceType: string;
    subscription: number;
    revenue: number;
  }>;
}) {
  const router = useRouter();

  return (
    <Card className="h-full overflow-hidden">
      <CardHeader>
        <CardTitle className="text-lg font-normal uppercase opacity-40 tracking-wide">
          Packages & Subscriptions
        </CardTitle>
      </CardHeader>
      <CardContent className="px-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border text-[12px] font-normal uppercase tracking-wide opacity-40">
                <th className="px-6 py-3">Package</th>
                <th className="px-6 py-3">Service Type</th>
                <th className="px-6 py-3">Subscription</th>
                <th className="px-6 py-3 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {data.length ? (
                data.map((row, idx) => (
                  <motion.tr
                    key={`${row.package}-${idx}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    onClick={() => router.push("/dashboard/network/packages")}
                    className="hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-4 text-sm font-normal">
                      {row.package}
                    </td>
                    <td className="px-6 py-4 text-sm opacity-70">
                      {row.serviceType}
                    </td>
                    <td className="px-6 py-4 text-sm font-mono">
                      {row.subscription}
                    </td>
                    <td className="px-6 py-4 text-sm text-right font-mono font-normal">
                      Ksh {row.revenue.toLocaleString()}
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-8 text-sm text-center opacity-50"
                  >
                    No package activity available yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

export function AccountUsage({
  data = [],
}: {
  data?: Array<{ account: string; usage: string }>;
}) {
  const router = useRouter();

  return (
    <Card className="h-full flex flex-col justify-between">
      <CardHeader>
        <CardTitle className="text-sm font-normal uppercase opacity-40 tracking-wide">
          Account Usage
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {data.length ? (
            data.map((row, idx) => (
              <motion.div
                key={`${row.account}-${idx}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                onClick={() => router.push("/dashboard/crm/customers")}
                className="flex justify-between items-center py-1 group cursor-pointer"
              >
                <span className="text-sm font-normal opacity-80 group-hover:text-primary transition-colors">
                  {row.account}
                </span>
                <span className="text-sm font-mono opacity-60">
                  {row.usage}
                </span>
              </motion.div>
            ))
          ) : (
            <div className="text-sm opacity-50">
              No usage data available yet.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
