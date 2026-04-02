"use client";

import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import {
  IconCheck,
  IconEye,
  IconFileExport,
  IconReceipt2,
  IconChevronLeft,
  IconChevronRight,
  IconRefresh,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { adminOrders } from "@/lib/mock-data/admin-dashboard";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Menu, Transition } from "@headlessui/react";
import { Fragment } from "react";
import { IconDotsVertical, IconX } from "@tabler/icons-react";
import { toast } from "sonner";

export default function AdminOrdersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const tabs = [
    { id: "all", label: "All Orders" },
    { id: "success", label: "Success" },
    { id: "pending", label: "Pending" },
    { id: "failed", label: "Failed" },
  ];

  const filteredOrders = adminOrders.filter((order) => {
    if (activeTab !== "all" && order.status.toLowerCase() !== activeTab)
      return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (
        !order.companyName.toLowerCase().includes(q) &&
        !order.id.toLowerCase().includes(q) &&
        !order.planName.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  const totalPages = Math.ceil(filteredOrders.length / entriesPerPage) || 1;
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * entriesPerPage,
    currentPage * entriesPerPage,
  );

  const handleAction = (orderId: string, action: string) => {
    toast.success(`Order ${orderId} marked as ${action}`, {
      description: "Transaction status has been synced globally.",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "success":
        return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
      case "pending":
        return "bg-amber-500/10 text-amber-400 border border-amber-500/20";
      case "failed":
        return "bg-rose-500/10 text-rose-400 border border-rose-500/20";
      default:
        return "bg-white/10 text-foreground/70 border border-white/10";
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6 animate-pulse opacity-60">
          <DashboardHeader
            title="Orders Management"
            subtitle="Loading transaction history..."
          />
          <div className="h-16 bg-card/40 rounded-2xl w-full" />
          <div className="h-[600px] bg-card/40 rounded-3xl w-full" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-[1600px] mx-auto mt-10 lg:mt-0">
        <DashboardHeader
          title="Orders Management"
          subtitle="Track workspace subscriptions, invoice processing, and financial transactions globally."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="group relative bg-card/40 backdrop-blur-3xl border border-border/60 rounded-2xl p-4 flex items-center gap-4 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-500/20 hover:shadow-lg">
            <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-emerald-500/0 via-emerald-500/40 to-emerald-500/0 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <IconCheck size={20} className="text-emerald-500" stroke={1.5} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-foreground/40 font-medium mb-0.5">
                Total Success
              </p>
              <p className="text-2xl font-mono font-medium text-foreground tracking-wide">
                {adminOrders.filter((o) => o.status === "Success").length}
              </p>
            </div>
          </div>

          <div className="group relative bg-card/40 backdrop-blur-3xl border border-border/60 rounded-2xl p-4 flex items-center gap-4 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-500/20 hover:shadow-lg">
            <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-amber-500/0 via-amber-500/40 to-amber-500/0 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <IconRefresh size={20} className="text-amber-500" stroke={1.5} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-foreground/40 font-medium mb-0.5">
                Pending Sync
              </p>
              <p className="text-2xl font-mono font-medium text-foreground tracking-wide">
                {adminOrders.filter((o) => o.status === "Pending").length}
              </p>
            </div>
          </div>

          <div className="group relative bg-card/40 backdrop-blur-3xl border border-border/60 rounded-2xl p-4 flex items-center gap-4 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-lg">
            <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-primary/0 via-primary/40 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <IconReceipt2 size={20} className="text-primary" stroke={1.5} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-foreground/40 font-medium mb-0.5">
                Total Orders
              </p>
              <p className="text-2xl font-mono font-medium text-foreground tracking-wide">
                {adminOrders.length}
              </p>
            </div>
          </div>
        </div>

        {/* Visual Separator */}
        <div className="w-full border-t border-border/60 pt-12" />

        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          placeholder="Search by Order ID, Company, or Plan..."
          rightElement={
            <Button className="h-10 bg-white/5 hover:bg-white/10 text-foreground border border-white/10 rounded-xl text-xs font-medium uppercase tracking-wider gap-2 px-4 transition-all cursor-pointer">
              <IconFileExport size={18} className="text-foreground/60" /> Export
              CSV
            </Button>
          }
        />

        <div className="bg-card/40 backdrop-blur-xl border border-border/60 rounded-3xl shadow-lg overflow-hidden flex flex-col hover:border-white/10 transition-colors duration-300">
          <div className="px-6 py-4 border-b border-border/60 flex items-center justify-between bg-white/5">
            <div className="flex items-center gap-3">
              <span className="text-sm text-foreground/60">Show</span>
              <select
                value={entriesPerPage}
                onChange={(e) => {
                  setEntriesPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="h-8 bg-background border border-white/10 rounded-lg px-2 text-sm focus:outline-none cursor-pointer"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
              <span className="text-sm text-foreground/60">entries</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr className="border-b border-border/60 bg-background/20">
                  <th className="px-6 py-4 text-[10px] font-medium text-foreground/40 uppercase tracking-wide">
                    Order ID
                  </th>
                  <th className="px-6 py-4 text-[10px] font-medium text-foreground/40 uppercase tracking-wide">
                    Name
                  </th>
                  <th className="px-6 py-4 text-[10px] font-medium text-foreground/40 uppercase tracking-wide">
                    Plan Name
                  </th>
                  <th className="px-6 py-4 text-[10px] font-medium text-foreground/40 uppercase tracking-wide">
                    Price
                  </th>
                  <th className="px-6 py-4 text-[10px] font-medium text-foreground/40 uppercase tracking-wide">
                    Status
                  </th>
                  <th className="px-6 py-4 text-[10px] font-medium text-foreground/40 uppercase tracking-wide">
                    Payment Type
                  </th>
                  <th className="px-6 py-4 text-[10px] font-medium text-foreground/40 uppercase tracking-wide">
                    Date
                  </th>
                  <th className="px-6 py-4 text-[10px] font-medium text-foreground/40 uppercase tracking-wide">
                    Coupon
                  </th>
                  <th className="px-6 py-4 text-[10px] font-medium text-foreground/40 uppercase tracking-wide">
                    Invoice
                  </th>
                  <th className="px-6 py-4 text-[10px] font-medium text-foreground/40 uppercase tracking-wide text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {paginatedOrders.length ? (
                  paginatedOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="hover:bg-white/5 transition-colors group"
                    >
                      <td className="px-6 py-4">
                        <Link
                          href={`/dashboard/admin/orders/${order.id}`}
                          className="font-mono text-[13px] text-primary hover:underline"
                        >
                          {order.id}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-[13px] font-medium text-foreground tracking-wide">
                        {order.companyName}
                      </td>
                      <td className="px-6 py-4 text-[13px] text-foreground/70">
                        {order.planName}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-primary/60 font-medium">
                            KES
                          </span>
                          <span className="font-mono text-[13px] tracking-wide text-foreground/90">
                            {order.price.toLocaleString()}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "text-[10px] font-medium uppercase tracking-wide px-2.5 py-1 rounded-md",
                            getStatusBadge(order.status),
                          )}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[13px] text-foreground/70">
                        {order.paymentType}
                      </td>
                      <td className="px-6 py-4 font-mono text-[12px] text-foreground/60 tracking-wider flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-white/10" />
                        {order.date}
                      </td>
                      <td className="px-6 py-4 text-[13px] text-foreground/70">
                        {order.coupon}
                      </td>
                      <td className="px-6 py-4 text-[13px] text-foreground/70 truncate max-w-[150px]">
                        {order.invoice}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Menu
                          as="div"
                          className="relative inline-block text-left"
                        >
                          <Menu.Button className="h-8 w-8 rounded-full hover:bg-white/10 flex items-center justify-center text-foreground/50 transition-colors cursor-pointer outline-none ml-auto">
                            <IconDotsVertical size={18} />
                          </Menu.Button>
                          <Transition
                            as={Fragment}
                            enter="transition ease-out duration-100"
                            enterFrom="transform opacity-0 scale-95"
                            enterTo="transform opacity-100 scale-100"
                            leave="transition ease-in duration-75"
                            leaveFrom="transform opacity-100 scale-100"
                            leaveTo="transform opacity-0 scale-95"
                          >
                            <Menu.Items className="absolute right-0 mt-2 w-48 origin-top-right rounded-2xl bg-card border border-white/10 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50 overflow-hidden divide-y divide-white/5">
                              <div className="py-1">
                                <Menu.Item>
                                  {({ active }) => (
                                    <Link
                                      href={`/dashboard/admin/orders/${order.id}`}
                                      className={cn(
                                        active ? "bg-white/5" : "",
                                        "group flex w-full items-center gap-3 px-4 py-2 text-sm text-foreground/80 transition-colors cursor-pointer",
                                      )}
                                    >
                                      <IconEye
                                        size={16}
                                        className="text-primary"
                                      />
                                      <span className="font-medium tracking-wide">
                                        View Order
                                      </span>
                                    </Link>
                                  )}
                                </Menu.Item>
                              </div>
                              <div className="py-1">
                                <Menu.Item>
                                  {({ active }) => (
                                    <button
                                      onClick={() =>
                                        handleAction(order.id, "Success")
                                      }
                                      className={cn(
                                        active
                                          ? "bg-emerald-500/10 text-emerald-500"
                                          : "text-emerald-500",
                                        "group flex w-full items-center gap-3 px-4 py-2 text-sm transition-colors cursor-pointer",
                                      )}
                                    >
                                      <IconCheck size={16} />
                                      <span className="font-medium tracking-wide">
                                        Mark Success
                                      </span>
                                    </button>
                                  )}
                                </Menu.Item>
                                <Menu.Item>
                                  {({ active }) => (
                                    <button
                                      onClick={() =>
                                        handleAction(order.id, "Failed")
                                      }
                                      className={cn(
                                        active
                                          ? "bg-rose-500/10 text-rose-500"
                                          : "text-rose-500",
                                        "group flex w-full items-center gap-3 px-4 py-2 text-sm transition-colors cursor-pointer",
                                      )}
                                    >
                                      <IconX size={16} />
                                      <span className="font-medium tracking-wide">
                                        Mark Failed
                                      </span>
                                    </button>
                                  )}
                                </Menu.Item>
                              </div>
                            </Menu.Items>
                          </Transition>
                        </Menu>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-6 py-12 text-center text-foreground/50 text-sm tracking-wide"
                    >
                      No orders found matching the filter criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-4 border-t border-border/60 flex items-center justify-between bg-white/5 mt-auto">
            <span className="text-sm text-foreground/60 tracking-wide">
              Showing{" "}
              {filteredOrders.length === 0
                ? 0
                : (currentPage - 1) * entriesPerPage + 1}{" "}
              to {Math.min(currentPage * entriesPerPage, filteredOrders.length)}{" "}
              of {filteredOrders.length} entries
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/10 text-foreground/60 hover:text-foreground hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <IconChevronLeft size={16} />
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i + 1)}
                    className={cn(
                      "w-8 h-8 flex items-center justify-center rounded-lg text-xs font-mono transition-all cursor-pointer",
                      currentPage === i + 1
                        ? "bg-primary text-white font-medium shadow-sm shadow-primary/20"
                        : "text-foreground/60 hover:text-foreground hover:bg-white/5 border border-transparent hover:border-white/10",
                    )}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/10 text-foreground/60 hover:text-foreground hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <IconChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
