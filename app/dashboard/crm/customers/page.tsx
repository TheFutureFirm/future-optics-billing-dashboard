"use client";

import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import {
  IconUsers,
  IconUserPlus,
  IconUserCheck,
  IconUserSearch,
  IconPlus,
  IconRefresh,
  IconWifi,
  IconPackage,
  IconChevronDown,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { toast } from "sonner";
import { useCustomers } from "@/lib/hooks/useApi";
import { useRouter } from "next/navigation";
import { CreateCustomerModal } from "@/components/crm/CreateCustomerModal";

export default function CustomersPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: apiCustomers, isLoading } = useCustomers({
    search: searchQuery,
  });
  const customers = apiCustomers || [];
  const normalizedActiveTab = activeTab.toLowerCase();
  const visibleCustomers = customers.filter((customer) => {
    if (normalizedActiveTab === "all") {
      return true;
    }

    const normalizedService = String(customer.service || "").toLowerCase();
    if (normalizedActiveTab === "pppoe") {
      return normalizedService === "pppoe";
    }

    return normalizedService === normalizedActiveTab;
  });
  const stats = [
    {
      label: "Total Users",
      val: visibleCustomers.length.toString(),
      icon: IconUsers,
      color: "text-primary",
      bg: "bg-primary/10",
      border: "border-primary/20",
    },
    {
      label: "Active Users",
      val: visibleCustomers
        .filter((customer) => customer.status === "on")
        .length.toString(),
      icon: IconUserPlus,
      color: "text-green-500",
      bg: "bg-green-500/10",
      border: "border-green-500/20",
    },
    {
      label: "Suspended",
      val: visibleCustomers
        .filter((customer) => customer.status === "suspended")
        .length.toString(),
      icon: IconUserCheck,
      color: "text-red-500",
      bg: "bg-red-500/10",
      border: "border-red-500/20",
    },
    {
      label: "Expired",
      val: visibleCustomers
        .filter((customer) => customer.status === "off")
        .length.toString(),
      icon: IconUserSearch,
      color: "text-amber-500",
      bg: "bg-amber-100 dark:bg-amber-500/10",
      border: "border-amber-500/20",
    },
  ];

  const openDeleteModal = (e: React.MouseEvent, customer: any) => {
    e.stopPropagation();
    setSelectedCustomer(customer);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = () => {
    setIsDeleting(true);
    setTimeout(() => {
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
      toast.success("Customer Deleted Successfully", {
        description: `${selectedCustomer?.fullname} (${selectedCustomer?.account}) has been removed.`,
      });
      setSelectedCustomer(null);
    }, 1500);
  };

  const tabs = [
    { id: "pppoe", label: "PPPoE" },
    { id: "hotspot", label: "Hotspot" },
    { id: "static", label: "Static IP" },
    { id: "dhcp", label: "DHCP" },
  ];

  const filterOptions = {
    sites: ["All Sites", "CBD", "futur941"],
    status: ["All Status", "Active", "Expired", "Disabled", "Paused"],
    connection: ["All Connections", "Online", "Offline"],
    packages: [
      "All Packages",
      "7Mbps",
      "10MBPS",
      "15MBPS",
      "Koboleh",
      "1HR",
      "3hrs",
      "6HRS",
      "12HRS",
      "24HRS",
      "1 week",
      "2 Weeks",
      "1month",
      "50mbps",
      "20MBPS",
      "100MBPS",
      "60Mbps",
      "25Mbps",
      "150Mbps",
      "200Mbps",
    ],
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader subtitle="Manage and monitor all broadband subscribers" />

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-card backdrop-blur-md border border-white/10 dark:border-border/60 rounded-2xl p-6 flex items-center justify-between group hover:border-primary/20 transition-all shadow-sm"
            >
              <div>
                <p className="text-[11px] font-normal text-foreground/50 uppercase tracking-wider mb-1.5">
                  {stat.label}
                </p>
                <h3 className="text-3xl font-mono font-medium tracking-wide">
                  {stat.val}
                </h3>
              </div>
              <div
                className={cn(
                  "p-3 rounded-xl border transition-colors",
                  stat.bg,
                  stat.color,
                  stat.border,
                )}
              >
                <stat.icon size={24} stroke={1.5} />
              </div>
            </div>
          ))}
        </div>

        {/* Filters Grid */}
        <div className="bg-card/40 backdrop-blur-md border border-white/10 dark:border-border/60 rounded-2xl p-6 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: "Site", options: filterOptions.sites, icon: IconUsers },
              {
                label: "Status",
                options: filterOptions.status,
                icon: IconUserCheck,
              },
              {
                label: "Connection",
                options: filterOptions.connection,
                icon: IconWifi,
              },
              {
                label: "Package",
                options: filterOptions.packages,
                icon: IconPackage,
              },
            ].map((filter) => (
              <div key={filter.label} className="space-y-4">
                <div className="flex items-center gap-2 ml-1">
                  <filter.icon size={12} className="text-foreground/30" />
                  <label className="text-[11px] font-medium text-foreground/45 uppercase tracking-[0.2em]">
                    {filter.label}
                  </label>
                </div>
                <div className="relative group">
                  <select className="w-full bg-background/50 hover:bg-background/80 focus:bg-background border border-white/10 rounded-xl px-4 py-2 text-[14px] font-normal appearance-none focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all cursor-pointer">
                    {filter.options.map((opt) => (
                      <option key={opt}>{opt}</option>
                    ))}
                  </select>
                  <IconChevronDown
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-foreground/30 group-hover:text-foreground/60 transition-colors pointer-events-none"
                    size={16}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          placeholder="Search by name, account or phone..."
          rightElement={
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="h-10 border-white/10 bg-card/60 rounded-xl text-xs font-medium uppercase tracking-wider gap-2 px-4 transition-all"
              >
                <IconRefresh size={18} /> Sync Radius
              </Button>
              <Button
                onClick={() => setIsCreateModalOpen(true)}
                className="h-10 bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-medium uppercase tracking-wider gap-2 px-5 shadow-lg shadow-primary/20 transition-all cursor-pointer"
              >
                <IconPlus size={18} /> Create
              </Button>
            </div>
          }
        />

        <div className="bg-card border my-18 border-white/10 dark:border-border/60 rounded-2xl overflow-x-auto shadow-sm no-scrollbar">
          <table className="w-full text-left border-collapse min-w-250">
            <thead>
              <tr className="bg-white/5 border-b border-white/10 dark:border-border/60">
                <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                  Full Name
                </th>
                <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                  Account
                </th>
                <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                  Phone
                </th>
                <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                  Plan
                </th>
                <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                  Status
                </th>
                <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                  Online
                </th>
                <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                  Expiry
                </th>
                <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em] text-right">
                  Uptime
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-8 text-center text-foreground/50 text-sm"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <IconRefresh className="animate-spin w-4 h-4" />
                      Loading customers...
                    </div>
                  </td>
                </tr>
              ) : visibleCustomers.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-8 text-center text-foreground/50 text-sm"
                  >
                    No customers found matching your criteria.
                  </td>
                </tr>
              ) : (
                visibleCustomers.map((customer, i) => (
                  <tr
                    key={customer.id || i}
                    onClick={() =>
                      router.push(
                        `/dashboard/crm/customers/${customer.id || i + 1}`,
                      )
                    }
                    className="group hover:bg-primary/2 cursor-pointer transition-all duration-300"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          name={customer.fullName || "User"}
                          size="sm"
                        />
                        <span className="text-[14px] font-normal text-foreground group-hover:text-primary transition-colors">
                          {customer.fullName}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[13px] font-medium text-indigo-500 bg-indigo-500/5 px-2 py-1 rounded-lg border border-indigo-500/10">
                        {customer.username}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[13px] font-mono text-foreground/60">
                      {customer.phone}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-lg bg-background border border-white/10 text-[10.5px] font-medium uppercase tracking-wider text-foreground/60">
                        {customer.service}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={cn(
                          "flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-full text-[12px] font-medium uppercase tracking-wider border",
                          customer.status === "on"
                            ? "bg-green-500/10 text-green-500 border-green-500/20"
                            : customer.status === "suspended"
                              ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                              : "bg-red-500/10 text-red-500 border-red-500/20",
                        )}
                      >
                        <div
                          className={cn(
                            "w-1.5 h-1.5 rounded-full",
                            customer.status === "on"
                              ? "bg-green-500"
                              : customer.status === "suspended"
                                ? "bg-amber-500"
                                : "bg-red-500",
                          )}
                        />
                        {customer.status === "on"
                          ? "Active"
                          : customer.status === "suspended"
                            ? "Paused"
                            : "Disabled"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={cn(
                          "text-xs font-medium",
                          customer.isOnline
                            ? "text-green-500"
                            : "text-foreground/30",
                        )}
                      >
                        {customer.isOnline ? "Online" : "Offline"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-foreground/60">
                      {customer.expiry || "N/A"}
                    </td>
                    <td className="px-6 py-4 text-right text-[12px] font-mono text-foreground/60">
                      {customer.status === "on" ? "Active" : "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        isLoading={isDeleting}
        title="Delete Customer"
        message={`Are you sure you want to remove ${selectedCustomer?.fullname}? This action cannot be undone.`}
        confirmLabel="Delete Account"
      />

      <CreateCustomerModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => {
          setIsCreateModalOpen(false);
        }}
      />
    </DashboardLayout>
  );
}
