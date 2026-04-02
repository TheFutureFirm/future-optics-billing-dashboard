"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  IconLayoutDashboard,
  IconUsers,
  IconMessages,
  IconReportAnalytics,
  IconPackage,
  IconWorld,
  IconLicense,
  IconSettings,
  IconUserCode,
  IconChevronRight,
  IconChevronLeft,
  IconLogout,
  IconCircle,
  IconHeadset,
  IconTicket,
  IconShieldLock,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import React, { useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { motion } from "framer-motion";
import { useCurrentUser } from "@/lib/hooks/useApi";

type NavIcon = React.ComponentType<{
  size?: number;
  className?: string;
  stroke?: number;
}>;

interface NavItem {
  title: string;
  url?: string;
  icon: NavIcon;
  children?: { title: string; url: string }[];
  type?: "heading" | "link";
}

const companyNavItems: NavItem[] = [
  { title: "Dashboard", url: "/dashboard", icon: IconLayoutDashboard },
  {
    title: "CRM",
    icon: IconUsers,
    children: [
      { title: "Customers", url: "/dashboard/crm/customers" },
      { title: "Leads", url: "/dashboard/crm/leads" },
      { title: "Vouchers", url: "/dashboard/crm/vouchers" },
      { title: "Tickets", url: "/dashboard/crm/tickets" },
      { title: "Orders", url: "/dashboard/setup/orders" },
    ],
  },
  {
    title: "Messages",
    icon: IconMessages,
    children: [{ title: "Bulk SMS", url: "/dashboard/messages/bulk-sms" }],
  },
  {
    title: "Finance",
    icon: IconReportAnalytics,
    children: [
      { title: "Daily Transactions", url: "/dashboard/reports/daily" },
      { title: "Period Transactions", url: "/dashboard/reports/period" },
      { title: "Mpesa Transactions", url: "/dashboard/reports/mpesa" },
      { title: "Customer Balance", url: "/dashboard/reports/customer-balance" },
      { title: "Expenses", url: "/dashboard/reports/expenses" },
      { title: "Invoice", url: "/dashboard/reports/invoice" },
    ],
  },
  {
    title: "Network",
    icon: IconWorld,
    children: [
      { title: "Packages", url: "/dashboard/network/packages" },
      { title: "Sites", url: "/dashboard/network/sites" },
      { title: "Coverage Map", url: "/dashboard/network/coverage-map" },
      { title: "ACS Management", url: "/dashboard/network/acs" },
    ],
  },
  { title: "License", url: "/dashboard/setup/license", icon: IconLicense },
  {
    title: "Settings",
    icon: IconSettings,
    children: [
      {
        title: "Company Settings",
        url: "/dashboard/setup/system-settings?tab=company",
      },
      {
        title: "Payment Settings",
        url: "/dashboard/setup/system-settings?tab=payment",
      },
      {
        title: "SMS Settings",
        url: "/dashboard/setup/system-settings?tab=sms",
      },
      {
        title: "Whatsapp Settings",
        url: "/dashboard/setup/system-settings?tab=whatsapp",
      },
      {
        title: "System Settings",
        url: "/dashboard/setup/system-settings?tab=system",
      },
      { title: "Referral Program", url: "/dashboard/setup/referral" },
      { title: "Audit Logs", url: "/dashboard/setup/audit-logs" },
    ],
  },
  {
    title: "System Users",
    icon: IconUserCode,
    children: [
      { title: "User", url: "/dashboard/setup/users/user" },
      { title: "Role", url: "/dashboard/setup/users/role" },
    ],
  },

  {
    title: "Support",
    icon: IconHeadset,
    children: [
      { title: "What's New", url: "/dashboard/support/whats-new" },
      { title: "Future Family", url: "/dashboard/support/future-family" },
      { title: "Talk to Support", url: "/dashboard/support/talk-to-support" },
    ],
  },
];

const adminNavItems: NavItem[] = [
  { title: "Dashboard", url: "/dashboard/admin", icon: IconLayoutDashboard },
  { title: "MANAGEMENT", icon: IconLayoutDashboard, type: "heading" },
  { title: "Companies", url: "/dashboard/admin/companies", icon: IconWorld },
  {
    title: "Communities",
    url: "/dashboard/admin/communities",
    icon: IconMessages,
  },
  { title: "Plans", url: "/dashboard/admin/plans", icon: IconPackage },
  { title: "Orders", url: "/dashboard/admin/orders", icon: IconTicket },
  {
    title: "Support Tickets",
    url: "/dashboard/admin/support-tickets",
    icon: IconHeadset,
  },
  { title: "SYSTEM SETUP", icon: IconSettings, type: "heading" },
  {
    title: "Permissions",
    url: "/dashboard/admin/permissions",
    icon: IconShieldLock,
  },
  {
    title: "Referral Program",
    url: "/dashboard/admin/referral",
    icon: IconUsers,
  },
  { title: "Coupons", url: "/dashboard/admin/coupons", icon: IconTicket },
  {
    title: "Settings",
    icon: IconSettings,
    children: [
      { title: "Brand Settings", url: "/dashboard/admin/settings/brand" },
      { title: "Email Settings", url: "/dashboard/admin/settings/email" },
      { title: "Payment Settings", url: "/dashboard/admin/settings/payment" },
      { title: "Pusher Settings", url: "/dashboard/admin/settings/pusher" },
      {
        title: "ReCaptcha Settings",
        url: "/dashboard/admin/settings/recaptcha",
      },
      { title: "Cookie Settings", url: "/dashboard/admin/settings/cookie" },
      { title: "Cache Settings", url: "/dashboard/admin/settings/cache" },
    ],
  },
];

import { useCustomizer } from "./CustomizerContext";

export function Sidebar({ user }: { user?: { role?: string } | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const proxyCompany = searchParams?.get("proxyCompany");

  const { menuType, setMenuType, layoutTheme } = useCustomizer();
  const isCollapsed = menuType === "collapsed";
  const [expandedValue, setExpandedValue] = useState<string | undefined>(
    undefined,
  );
  const { data: currentUser } = useCurrentUser();

  const isSuperAdmin =
    currentUser?.role === "superadmin" || user?.role === "superadmin";
  const isAdmin = isSuperAdmin && !proxyCompany;
  const navItems = isAdmin ? adminNavItems : companyNavItems;

  // Appends proxyCompany param to any URL when in proxy/impersonation mode
  const proxyUrl = (url: string) => {
    if (!proxyCompany) return url;
    const separator = url.includes("?") ? "&" : "?";
    return `${url}${separator}proxyCompany=${encodeURIComponent(proxyCompany)}`;
  };

  const toggleSidebar = () => {
    setMenuType(isCollapsed ? "expanded" : "collapsed");
  };

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (response.ok) {
        router.push("/login");
      }
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const defaultValue = navItems.find((item) =>
    item.children?.some((child) => pathname === child.url),
  )?.title;

  const sidebarContent = (
    <div
      className={cn("flex h-full flex-col py-6", isCollapsed ? "px-2" : "px-4")}
    >
      {/* Logo/Brand */}
      <div
        className={cn(
          "flex items-center transition-all duration-300 h-10 pb-8 my-5 border-b border-border/50",
          isCollapsed ? "justify-center" : "px-2",
        )}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20 shrink-0">
            <IconCircle className="text-white fill-white" size={16} />
          </div>
          {!isCollapsed && (
            <span className="text-[14.5px] font-normal tracking-[0.14em] text-foreground truncate max-w-[160px]">
              {proxyCompany || "THE FUTURE"}
            </span>
          )}
        </div>
      </div>

      <Accordion
        type="single"
        collapsible
        value={expandedValue ?? defaultValue ?? ""}
        onValueChange={setExpandedValue}
        className="space-y-1.5 flex-1 overflow-y-auto no-scrollbar"
      >
        {navItems.map((item, idx) => {
          if (item.type === "heading") {
            return isCollapsed ? (
              <div key={idx} className="h-px bg-border/50 my-4 mx-2" />
            ) : (
              <div
                key={idx}
                className="pt-6 pb-2 px-3 text-[13px] font-normal text-foreground/70 uppercase tracking-[0.24em]"
              >
                {item.title}
              </div>
            );
          }

          const isActive =
            pathname === item.url ||
            item.children?.some((child) => pathname === child.url);
          const hasChildren =
            item.children && item.children.length > 0 && !isCollapsed;

          // If collapsed and has children, render as clickable link (simplified for this design)
          if (isCollapsed && item.children && item.children.length > 0) {
            return (
              <div key={item.title} className="relative group">
                <Link
                  href={proxyUrl(item.url || "#")}
                  className={cn(
                    "flex items-center justify-center rounded-xl transition-all duration-200 cursor-pointer w-10 h-10 mx-auto",
                    isActive
                      ? "bg-primary text-white shadow-lg shadow-primary/25"
                      : "text-foreground/60 hover:bg-primary hover:text-white hover:shadow-lg hover:shadow-primary/20 transition-all",
                  )}
                  title={item.title}
                >
                  <item.icon size={20} />
                </Link>
              </div>
            );
          }

          // If no children, render as regular link
          if (!hasChildren) {
            return (
              <div key={item.title}>
                <Link
                  href={proxyUrl(item.url || "#")}
                  className={cn(
                    "relative group flex items-center rounded-xl transition-all duration-200 cursor-pointer",
                    isActive
                      ? "bg-primary text-white shadow-lg shadow-primary/25"
                      : "text-foreground/60 hover:bg-primary hover:text-white hover:shadow-lg hover:shadow-primary/20 transition-all",
                    isCollapsed
                      ? "justify-center h-10 w-10 mx-auto"
                      : "py-2 px-3",
                  )}
                >
                  <item.icon size={20} className="shrink-0" />
                  {!isCollapsed && (
                    <span className="ml-3 text-[14.5px] lg:text-[15.5px] font-normal tracking-wide truncate">
                      {item.title}
                    </span>
                  )}
                </Link>
              </div>
            );
          }

          // Has children and not collapsed - render with accordion
          return (
            <AccordionItem
              key={item.title}
              value={item.title}
              className="border-none"
            >
              <AccordionTrigger
                className={cn(
                  "relative group flex items-center rounded-xl transition-all duration-200 hover:no-underline py-2 px-3 cursor-pointer",
                  isActive
                    ? "text-primary bg-primary/5 dark:text-white"
                    : "text-foreground/60 hover:bg-primary hover:text-white hover:shadow-lg hover:shadow-primary/20 transition-all",
                )}
              >
                <div className="flex items-center flex-1">
                  <item.icon size={20} className="shrink-0 mr-3" />
                  <span className="text-[14.5px] lg:text-[15.5px] font-normal tracking-wide truncate">
                    {item.title}
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-1 pt-1 ml-4 border-l border-border/50">
                <ul className="ml-6 space-y-1">
                  {item.children?.map((child) => {
                    const isChildActive = pathname === child.url;
                    return (
                      <li key={child.url}>
                        <Link
                          href={proxyUrl(child.url)}
                          className={cn(
                            "flex items-center gap-3 px-3 py-2 rounded-lg text-[13.5px] font-normal transition-colors duration-150 cursor-pointer",
                            isChildActive
                              ? "text-primary"
                              : "text-foreground/70 hover:text-primary",
                          )}
                        >
                          <IconCircle
                            size={8}
                            className={cn(
                              isChildActive
                                ? "text-primary"
                                : "text-foreground/20",
                            )}
                          />
                          {child.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>

      {/* Bottom Controls */}
      <div className="mt-auto pt-6 border-t border-border/50 space-y-2">
        {/* Exit proxy session if impersonating a company */}
        {proxyCompany && (
          <Link
            href="/dashboard/admin/companies"
            className={cn(
              "flex w-full cursor-pointer items-center rounded-xl px-3 py-2 text-amber-500 hover:bg-amber-500/10 transition-all duration-200 text-sm font-normal tracking-wide",
              isCollapsed ? "justify-center" : "justify-start",
            )}
            title="Exit company session"
          >
            <IconLogout size={20} className="shrink-0" />
            {!isCollapsed && <span className="ml-3">Exit Company</span>}
          </Link>
        )}
        <button
          onClick={handleLogout}
          className={cn(
            "flex w-full cursor-pointer items-center rounded-xl px-3 py-2 text-foreground/60 hover:bg-red-500/10 hover:text-red-500 transition-all duration-200",
            isCollapsed ? "justify-center" : "justify-start",
          )}
        >
          <IconLogout size={20} />
          {!isCollapsed && (
            <span className="ml-3 text-sm font-normal">Log out</span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <motion.aside
        initial={false}
        animate={{ width: isCollapsed ? 80 : 256 }}
        className={cn(
          "h-screen sticky top-0 transition-none z-30 lg:flex hidden flex-col border-r shadow-sm transition-all duration-300",
          layoutTheme === "semi-dark"
            ? "bg-[#1B1E2E] text-white border-border/60"
            : "bg-sidebar border-border",
          layoutTheme === "bordered" && "border-r-2",
        )}
      >
        <div className="flex-1 flex flex-col relative h-full">
          {sidebarContent}

          {/* Collapse Toggle Button (Desktop) */}
          <button
            onClick={toggleSidebar}
            className="absolute -right-3 top-13 z-50 hidden lg:flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground/60 shadow-md transition-all hover:bg-primary hover:text-white"
          >
            {isCollapsed ? (
              <IconChevronRight size={14} />
            ) : (
              <IconChevronLeft size={14} />
            )}
          </button>
        </div>
      </motion.aside>
    </>
  );
}
