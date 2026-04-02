"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  IconUsers,
  IconUserCheck,
  IconUserX,
  IconWifi,
  IconRouter,
  IconAccessPoint,
} from "@tabler/icons-react";
import { motion } from "framer-motion";

type CustomerLike = {
  isOnline?: boolean;
  service?: "PPPOE" | "DHCP" | "STATIC" | "HOTSPOT" | string;
  status?: "on" | "off" | "suspended" | string;
};

type AnalyticsLike = {
  totalCustomers?: number;
  activeCustomers?: number;
  expiredCustomers?: number;
  onlineCustomers?: number;
};

type SiteLike = {
  status?: string;
};

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export function ClientsStatistics({
  customers = [],
  analytics,
}: {
  customers?: CustomerLike[];
  analytics?: AnalyticsLike;
}) {
  const onlinePPPoE = customers.filter((c) => c.isOnline && c.service === "PPPOE").length;
  const onlineDHCP = customers.filter((c) => c.isOnline && c.service === "DHCP").length;
  const onlineStatic = customers.filter((c) => c.isOnline && c.service === "STATIC").length;
  const onlineHotspot = customers.filter((c) => c.isOnline && c.service === "HOTSPOT").length;

  const stats = [
    {
      label: "Total Users",
      value: analytics?.totalCustomers ?? customers.length ?? 0,
      icon: <IconUsers size={20} className="text-primary" />,
      bg: "bg-primary/10",
    },
    {
      label: "Active Users",
      value: analytics?.activeCustomers ?? customers.filter((c) => c.status === "on").length ?? 0,
      icon: <IconUserCheck size={20} className="text-cyan-500" />,
      bg: "bg-cyan-500/10",
    },
    {
      label: "Expired Users",
      value: analytics?.expiredCustomers ?? customers.filter((c) => c.status === "off" || c.status === "suspended").length ?? 0,
      icon: <IconUserX size={20} className="text-red-500" />,
      bg: "bg-red-500/10",
    },
    {
      label: "Total Online",
      value: analytics?.onlineCustomers ?? customers.filter((c) => c.isOnline).length ?? 0,
      icon: <IconWifi size={20} className="text-green-500" />,
      bg: "bg-green-500/10",
    },
    {
      label: "Online PPPoE",
      value: onlinePPPoE,
      icon: <IconRouter size={20} className="text-green-500" />,
      bg: "bg-green-500/10",
    },
    {
      label: "Online DHCP",
      value: onlineDHCP,
      icon: <IconAccessPoint size={20} className="text-green-500" />,
      bg: "bg-green-500/10",
    },
    {
      label: "Online Static",
      value: onlineStatic,
      icon: <IconAccessPoint size={20} className="text-green-500" />,
      bg: "bg-green-500/10",
    },
    {
      label: "Online Hotspot",
      value: onlineHotspot,
      icon: <IconAccessPoint size={20} className="text-green-500" />,
      bg: "bg-green-500/10",
    },
  ];

  return (
    <Card className="h-full">
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-normal tracking-[0.12em]">Client Statistics</CardTitle>
        <span className="text-[12px] uppercase tracking-[0.18em] opacity-40">Live Data</span>
      </CardHeader>
      <CardContent className="pt-4">
        <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 md:grid-cols-4 gap-4 gap-y-7">
          {stats.map((stat, idx) => (
            <motion.div key={idx} variants={item} className="flex items-center gap-3 group cursor-pointer">
              <div className={`w-10 h-10 shrink-0 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110 ${stat.bg}`}>
                {stat.icon}
              </div>
              <div>
                <div className="text-lg font-normal font-mono">{stat.value}</div>
                <div className="text-xs opacity-50">{stat.label}</div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </CardContent>
    </Card>
  );
}

export function SiteStatistics({ sites = [] }: { sites?: SiteLike[] }) {
  const normalizedSites = sites.map((site) => String(site.status || "").toLowerCase());
  const onlineCount = normalizedSites.filter((status) => status.includes("on") || status.includes("active")).length;
  const offlineCount = Math.max(sites.length - onlineCount, 0);

  const stats = [
    {
      value: sites.length,
      status: "Total",
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      value: offlineCount,
      status: "Inactive",
      color: "text-orange-500",
      bg: "bg-orange-500/10",
    },
    {
      value: onlineCount,
      status: "Online",
      color: "text-green-500",
      bg: "bg-green-500/10",
    },
    {
      value: offlineCount,
      status: "Offline",
      color: "text-red-500",
      bg: "bg-red-500/10",
    },
  ];

  return (
    <Card className="h-full flex flex-col justify-between">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-normal tracking-[0.12em]">Site Statistics</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2 pt-4">
        {stats.map((stat, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${stat.bg}`}>
              <div className={`w-3 h-3 rounded-full border-2 border-current ${stat.color} bg-transparent`} />
            </div>
            <div>
              <div className="text-base font-normal font-mono leading-none">{stat.value}</div>
              <div className="text-[12px] opacity-50 uppercase tracking-[0.18em]">{stat.status}</div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
