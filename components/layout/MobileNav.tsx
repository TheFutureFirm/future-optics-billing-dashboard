"use client";

import { useState } from "react";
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
  IconChevronDown,
  IconChevronUp,
  IconMenu2,
  IconX,
  IconLogout,
  IconCircle,
  IconCircleFilled,
  IconHeadset,
  IconTicket,
  IconShieldLock,
  IconArrowLeft,
} from "@tabler/icons-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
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

export function MobileNav() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const proxyCompany = searchParams?.get("proxyCompany");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const { data: currentUser } = useCurrentUser();

  const isSuperAdmin = currentUser?.role === "superadmin";
  const isAdmin = isSuperAdmin && !proxyCompany;
  const navItems = isAdmin ? adminNavItems : companyNavItems;

  // Preserve proxyCompany param in all nav links when in proxy mode
  const proxyUrl = (url: string) => {
    if (!proxyCompany) return url;
    const separator = url.includes("?") ? "&" : "?";
    return `${url}${separator}proxyCompany=${encodeURIComponent(proxyCompany)}`;
  };

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (response.ok) router.push("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const toggleExpand = (title: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setExpandedItems((prev) =>
      prev.includes(title)
        ? prev.filter((item) => item !== title)
        : [...prev, title],
    );
  };

  const quickAccessItems = navItems
    .filter((i) => i.type !== "heading")
    .slice(0, 4);

  return (
    <>
      <nav className="lg:hidden fixed bottom-6 left-4 right-4 z-50">
        <div className="bg-card/80 backdrop-blur-xl border border-border rounded-2xl shadow-md p-2 px-4 shadow-black/20">
          <ul className="flex justify-between items-center h-12">
            {quickAccessItems.map((item) => {
              const isActive =
                pathname === item.url ||
                item.children?.some((child) => pathname === child.url);

              const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
                if (item.children && item.children.length > 0) {
                  e.preventDefault();
                  setIsMenuOpen(true);
                  if (!expandedItems.includes(item.title)) {
                    setExpandedItems((prev) => [...prev, item.title]);
                  }
                } else {
                  setIsMenuOpen(false);
                }
              };

              return (
                <li key={item.title}>
                  <Link
                    href={proxyUrl(item.url || "#")}
                    onClick={handleClick}
                    className={cn(
                      "flex cursor-pointer items-center justify-center p-2.5 rounded-xl transition-all duration-300",
                      isActive
                        ? "text-primary bg-primary/10 shadow-lg shadow-primary/5"
                        : "text-foreground/40 hover:text-foreground/60",
                    )}
                  >
                    {item.icon ? (
                      <item.icon size={22} />
                    ) : (
                      <div className="w-[22px] h-[22px] bg-foreground/10 rounded-sm" />
                    )}
                  </Link>
                </li>
              );
            })}

            <li>
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className={cn(
                  "flex cursor-pointer items-center justify-center p-2.5 rounded-xl transition-all duration-300",
                  isMenuOpen
                    ? "text-primary bg-primary/10"
                    : "text-foreground/40 hover:text-foreground/60",
                )}
              >
                {isMenuOpen ? <IconX size={22} /> : <IconMenu2 size={22} />}
              </button>
            </li>
          </ul>
        </div>
      </nav>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="lg:hidden fixed inset-0 z-40 bg-background/95 backdrop-blur-2xl pt-20 px-6 pb-32 overflow-y-auto no-scrollbar"
          >
            <div className="flex flex-col items-center mb-10">
              <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 mb-4">
                <IconCircleFilled className="text-white" size={24} />
              </div>
              <h2 className="text-2xl font-medium text-foreground ">
                {proxyCompany || "THE FUTURE"}
              </h2>
              <p className="text-foreground/40 text-[12px] uppercase mt-1">
                {proxyCompany ? "Company Workspace" : "Billing & Management"}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-[12px] font-medium text-foreground/20 uppercase mb-4 px-2">
                NAVIGATION
              </h3>

              {navItems.map((item, idx) => {
                if (item.type === "heading") {
                  return (
                    <div
                      key={`heading-${idx}`}
                      className="pt-6 pb-2 px-3 text-[12px] font-medium text-foreground/40 uppercase mt-2"
                    >
                      {item.title}
                    </div>
                  );
                }

                const isActive =
                  pathname === item.url ||
                  item.children?.some((c) => pathname === c.url);
                const isExpanded = expandedItems.includes(item.title);
                const hasChildren = item.children && item.children.length > 0;

                return (
                  <div key={item.title} className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <Link
                        href={proxyUrl(item.url || "#")}
                        onClick={(e) => {
                          if (hasChildren) {
                            toggleExpand(item.title, e);
                          } else {
                            setIsMenuOpen(false);
                          }
                        }}
                        className={cn(
                          "flex-1 flex cursor-pointer items-center gap-4 p-3.5 rounded-2xl transition-all border",
                          isActive
                            ? "bg-primary/10 border-primary/20 text-primary"
                            : "hover:bg-card border-transparent hover:border-border text-foreground/70",
                        )}
                      >
                        <div
                          className={cn(
                            "h-9 w-9 rounded-xl flex items-center justify-center transition-colors shadow-sm",
                            isActive
                              ? "bg-primary text-white shadow-primary/30"
                              : "bg-card border border-border/60 text-foreground/50",
                          )}
                        >
                          {item.icon ? (
                            <item.icon size={20} />
                          ) : (
                            <div className="w-[20px] h-[20px] bg-foreground/10 rounded-sm" />
                          )}
                        </div>
                        <span className="font-medium  text-[15px]">
                          {item.title}
                        </span>
                      </Link>

                      {hasChildren && (
                        <button
                          onClick={(e) => toggleExpand(item.title, e)}
                          className={cn(
                            "p-3.5 rounded-2xl border border-transparent transition-all cursor-pointer",
                            isExpanded
                              ? "bg-card border-border text-primary"
                              : "text-foreground/40 hover:bg-card hover:border-border",
                          )}
                        >
                          {isExpanded ? (
                            <IconChevronUp size={20} />
                          ) : (
                            <IconChevronDown size={20} />
                          )}
                        </button>
                      )}
                    </div>

                    <AnimatePresence>
                      {hasChildren && isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="pl-14 pr-4 pb-3 mt-2 space-y-1.5 border-l ml-6 border-border/50">
                            {item.children?.map((child) => (
                              <Link
                                key={child.url}
                                href={proxyUrl(child.url)}
                                onClick={() => setIsMenuOpen(false)}
                                className={cn(
                                  "block cursor-pointer p-2.5 rounded-xl text-[14px] font-medium transition-colors",
                                  pathname === child.url
                                    ? "text-primary"
                                    : "text-foreground/60 hover:text-primary hover:bg-primary/5",
                                )}
                              >
                                <div className="flex items-center gap-3">
                                  <IconCircle
                                    size={8}
                                    className={cn(
                                      pathname === child.url
                                        ? "text-primary"
                                        : "text-foreground/20",
                                    )}
                                  />
                                  {child.title}
                                </div>
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}

              {/* Exit Company Session (proxy mode only) */}
              {proxyCompany && (
                <Link
                  href="/dashboard/admin/companies"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full flex items-center gap-4 p-3.5 rounded-2xl hover:bg-amber-500/10 transition-all mt-4 text-amber-500 group border border-transparent hover:border-amber-500/20"
                >
                  <div className="h-9 w-9 rounded-xl border border-amber-500/20 bg-amber-500/10 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-white transition-all text-amber-500 shadow-sm">
                    <IconArrowLeft size={20} />
                  </div>
                  <div>
                    <span className="font-medium  text-[15px] block">
                      Exit Company
                    </span>
                    <span className="text-[11px] text-foreground/40 ">
                      Return to Super Admin
                    </span>
                  </div>
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="w-full flex cursor-pointer items-center gap-4 p-3.5 rounded-2xl hover:bg-red-500/10 transition-all mt-3 text-red-500 group border border-transparent hover:border-red-500/20"
              >
                <div className="h-9 w-9 rounded-xl border border-red-500/20 bg-red-500/10 flex items-center justify-center group-hover:bg-red-500 group-hover:text-white transition-all text-red-500 shadow-sm">
                  <IconLogout size={20} />
                </div>
                <span className="font-medium  text-[15px]">Log out</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
