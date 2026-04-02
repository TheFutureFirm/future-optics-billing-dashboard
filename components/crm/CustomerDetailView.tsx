"use client";

import React, { useState } from "react";
import {
  IconClock,
  IconHistory,
  IconReceipt,
  IconActivity,
  IconPackage,
  IconCalendar,
  IconChevronLeft,
  IconChevronRight,
  IconChartBar,
  IconListDetails,
  IconDownload,
  IconFileDescription,
  IconLoader2,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { UseBalanceModal } from "./UseBalanceModal";
import { ExtendExpiryModal } from "./ExtendExpiryModal";
import { ActionModal } from "./ActionModals";
import { UserAvatar } from "../ui/UserAvatar";
import { Modal } from "../ui/Modal";
import { ConfirmationModal } from "../ui/ConfirmationModal";
import { toast } from "sonner";

interface CustomerDetailViewProps {
  customer: any;
}

const SortArrows = () => (
  <div className="inline-flex flex-col ml-2 opacity-30">
    <span className="text-[8px] leading-[4px]">▲</span>
    <span className="text-[8px] leading-[4px]">▼</span>
  </div>
);

const inputClass =
  "w-full bg-background/60 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground placeholder:text-foreground/25 transition-all";

export function CustomerDetailView({ customer }: CustomerDetailViewProps) {
  const [activeTab, setActiveTab] = useState("logs");
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const customerName = customer.fullName || customer.fullname || "User";
  const customerAccount = customer.username || customer.account || "N/A";
  const customerPlan = customer.plan || customer.service || "Unavailable";
  const customerEmail =
    customer.email || `${String(customerAccount).toLowerCase()}@gmail.com`;
  const customerBalance = customer.balance ?? customer.accountBalance ?? 0;
  const chartData = Array.isArray(customer.trafficHistory)
    ? customer.trafficHistory
    : [];
  const uptimeValue =
    customer.uptime || (customer.isOnline ? "Online" : "Unavailable");
  const dataUsedValue =
    customer.dataUsed || customer.monthlyUsage || "Unavailable";
  const daysLeftValue = customer.daysLeft || customer.expiry || "Unavailable";
  const usageScale =
    Array.isArray(customer.monthlyUsageScale) &&
    customer.monthlyUsageScale.length === 4
      ? customer.monthlyUsageScale
      : ["0.00 MB", "0.00 MB", "0.00 MB", "0.00 MB"];

  // Form states for multi-step modals
  const [depositAmount, setDepositAmount] = useState("");
  const [selectedPlan, setSelectedPlan] = useState(customerPlan);
  const [overridePackage, setOverridePackage] = useState(customerPlan);
  const [childAccountName, setChildAccountName] = useState("");
  const [invoiceNote, setInvoiceNote] = useState("");
  const [resolveAmount, setResolveAmount] = useState("");
  const [editForm, setEditForm] = useState({
    fullName: customerName,
    account: customerAccount,
    oldUsername: customerAccount,
    secret: "",
    phone: customer.phone,
    email: customerEmail,
    houseNumber: "B9",
    apartment: "Kiriani",
    location: customer.location || "Kamukunji",
    service: "PPPoE",
    plan: customerPlan,
  });

  const closeModal = () => {
    if (!isActionLoading) setActiveModal(null);
  };

  const handleAction = (
    actionId: string,
    successMsg: string,
    description?: string,
  ) => {
    setIsActionLoading(true);
    setTimeout(() => {
      setIsActionLoading(false);
      closeModal();
      toast.success(successMsg, { description });
    }, 1500);
  };

  const PACKAGES = [
    "7Mbps",
    "10MBPS",
    "15MBPS",
    "20MBPS",
    "25Mbps",
    "50mbps",
    "60Mbps",
    "100MBPS",
    "150Mbps",
    "200Mbps",
  ];

  const actions = [
    {
      id: "refresh",
      label: "Refresh",
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      id: "extend",
      label: "Extend",
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      id: "deposit",
      label: "Deposit",
      color: "text-indigo-400",
      bg: "bg-indigo-500/10",
    },
    {
      id: "plan",
      label: "Change Plan",
      color: "text-indigo-400",
      bg: "bg-indigo-500/10",
    },
    {
      id: "mac",
      label: "Clear Mac",
      color: "text-cyan-500",
      bg: "bg-cyan-500/10",
    },
    {
      id: "sms",
      label: "Send SMS",
      color: "text-orange-400",
      bg: "bg-orange-500/10",
    },
    {
      id: "pause",
      label: "Pause",
      color: "text-rose-500",
      bg: "bg-rose-500/10",
    },
    {
      id: "edit",
      label: "Edit Expiry",
      color: "text-rose-500",
      bg: "bg-rose-500/10",
    },
    {
      id: "edit_client",
      label: "Edit Client",
      color: "text-rose-500",
      bg: "bg-rose-500/10",
    },
  ];

  return (
    <div className="space-y-12 max-w-[1600px] mx-auto text-foreground font-normal">
      {/* Top Section: Header & Actions Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Profile Card & Info Table */}
        <div className="xl:col-span-8">
          <div className="bg-card/40 backdrop-blur-xl border border-white/10 rounded-xl p-6 shadow-md h-full flex flex-col">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-6 w-full">
              <div className="flex items-center gap-4">
                <UserAvatar name={customerName} size="md" />
                <div className="space-y-0.5">
                  <h2
                    className="text-xl font-normal text-foreground tracking-wide cursor-pointer hover:text-primary transition-colors"
                    onClick={() => setActiveModal("edit_client")}
                  >
                    {customerName}
                  </h2>
                  <p className="text-md font-normal text-foreground/40">
                    {customerEmail}
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end text-[11px] font-normal text-foreground/40 space-y-1">
                <p>
                  MAC: <span className="text-foreground/80 ml-1">N/A</span>
                </p>
                <p>
                  IP: <span className="text-foreground/80 ml-1">N/A</span>
                </p>
                <p>
                  Device: <span className="text-foreground/80 ml-1">N/A</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 mb-8 text-md font-normal w-full">
              <span
                className="text-emerald-500 text-base cursor-pointer hover:underline"
                onClick={() => setActiveModal("edit_client")}
              >
                {customerAccount}
              </span>

              <div className="px-4 py-2 flex flex-col items-center justify-center leading-none">
                <span className="text-base font-mono">{customerBalance}</span>
                <span className="text-[12px] text-foreground/40">Balance</span>
              </div>

              <button
                onClick={() => setActiveModal("balance")}
                className="px-5 py-2 rounded-md bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-400 transition-all cursor-pointer"
              >
                Use Balance
              </button>
              <button
                onClick={() => setActiveModal("deactivate")}
                className="px-5 py-2 rounded-md bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 transition-all cursor-pointer"
              >
                Deactivate
              </button>
              <div className="px-5 py-2 rounded-md bg-orange-500/10 text-orange-400">
                Corporate
              </div>
              <button
                onClick={() => setActiveModal("override_package")}
                className="px-5 py-2 rounded-md bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-500 transition-all cursor-pointer"
              >
                Override Package
              </button>
              <button
                onClick={() => setActiveModal("add_child")}
                className="px-5 py-2 rounded-md bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-500 transition-all cursor-pointer"
              >
                Add Child Account
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-auto">
              <div className="bg-background/40 border border-border/60 rounded-md overflow-hidden w-full">
                <table className="w-full text-left text-[13px]">
                  <tbody className="divide-y divide-white/5">
                    {[
                      { label: "OLD USERNAME", value: customerAccount },
                      {
                        label: "STATUS",
                        value: customer.status,
                        color: "text-emerald-500",
                      },
                      { label: "PHONE NO", value: customer.phone },
                      { label: "EXPIRY", value: customer.expiry },
                    ].map((row) => (
                      <tr
                        key={row.label}
                        className="hover:bg-white/5 transition-colors"
                      >
                        <td className="px-4 py-3 text-md font-normal text-foreground/60 w-1/3">
                          {row.label}
                        </td>
                        <td
                          className={cn(
                            "px-4 py-3 text-md font-normal",
                            row.color || "text-foreground/80",
                          )}
                        >
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col">
                <h3 className="text-sm font-normal text-foreground mb-3">
                  Child Accounts
                </h3>
                <div className="h-full min-h-[140px] rounded-md border border-border/60 flex items-center justify-center p-6 text-foreground/40 text-sm font-normal">
                  No child accounts found
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions Grid */}
        <div className="xl:col-span-4 flex flex-col gap-6">
          <div className="bg-card/40 backdrop-blur-xl border border-white/10 rounded-xl p-5 shadow-xl h-full">
            <div className="grid grid-cols-2 gap-3">
              {actions.map((action) => (
                <button
                  key={action.id}
                  onClick={() => setActiveModal(action.id)}
                  className={cn(
                    "py-3 px-2 rounded-md transition-all text-center cursor-pointer text-md font-normal w-full",
                    action.bg,
                    action.color,
                    "hover:brightness-110 active:scale-95",
                    action.id === "edit_client" && "col-span-2",
                  )}
                >
                  {action.label}
                </button>
              ))}
              <button
                onClick={() => setActiveModal("resolve_payment")}
                className="col-span-2 py-2 rounded-md bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-500 text-md font-normal transition-all cursor-pointer mt-1"
              >
                Resolve Payment
              </button>
              <button
                onClick={() => setActiveModal("create_invoice")}
                className="col-span-2 py-2 rounded-md bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 text-md font-normal transition-all cursor-pointer"
              >
                Create Invoice
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            label: "Uptime",
            val: uptimeValue,
            icon: IconClock,
            color: "text-foreground",
            bg: "bg-indigo-500",
            iconColor: "text-white",
          },
          {
            label: "Data Used",
            val: dataUsedValue,
            icon: IconDownload,
            color: "text-foreground",
            bg: "bg-rose-500",
            iconColor: "text-white",
          },
          {
            label: "Package",
            val: customerPlan,
            icon: IconPackage,
            color: "text-foreground",
            bg: "bg-emerald-500",
            iconColor: "text-white",
          },
          {
            label: "Days Left",
            val: daysLeftValue,
            icon: IconCalendar,
            color: "text-foreground",
            bg: "bg-orange-500",
            iconColor: "text-white",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-card/40 backdrop-blur-xl border border-white/10 rounded-xl p-5 flex items-center justify-between shadow-lg"
          >
            <div className="space-y-1">
              <p className="text-md font-normal text-foreground/50">
                {stat.label}
              </p>
              <p className={cn("text-sm font-normal", stat.color)}>
                {stat.val}
              </p>
            </div>
            <div className={cn("p-2.5 rounded-lg", stat.bg, stat.iconColor)}>
              <stat.icon size={20} stroke={2} />
            </div>
          </div>
        ))}
      </div>

      {/* Tabs & Content */}
      <div className="space-y-4">
        <div className="flex items-center gap-3 w-full border-b border-border/60 pb-2">
          {[
            { id: "traffic", label: "Traffic", icon: IconChartBar },
            { id: "transactions", label: "Transactions", icon: IconReceipt },
            { id: "invoices", label: "Invoices", icon: IconFileDescription },
            { id: "logs", label: "Customer Logs", icon: IconListDetails },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 px-4 sm:px-6 py-2 rounded-lg text-sm font-normal transition-all",
                activeTab === tab.id
                  ? "bg-[#6366f1] text-white shadow-lg"
                  : "text-foreground/50 hover:text-foreground hover:bg-white/5",
              )}
            >
              <tab.icon size={16} stroke={2.5} />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content Area */}
        <div className="bg-card/40 backdrop-blur-xl border border-white/10 rounded-xl p-6 shadow-md">
          {activeTab === "traffic" ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-18">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-normal text-foreground/60">
                    Realtime Traffic
                  </h4>
                  <div className="flex items-center gap-4 text-[12px] font-normal">
                    <div className="flex items-center gap-1.5 text-indigo-400">
                      <div className="w-2 h-2 rounded-full bg-indigo-500" />
                      <span>Downloads</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-orange-400">
                      <div className="w-2 h-2 rounded-full bg-orange-500" />
                      <span>Uploads</span>
                    </div>
                  </div>
                </div>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={
                        chartData.length
                          ? chartData
                          : [{ time: "N/A", down: 0, up: 0 }]
                      }
                    >
                      <defs>
                        <linearGradient
                          id="colorDown"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#6366f1"
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="95%"
                            stopColor="#6366f1"
                            stopOpacity={0}
                          />
                        </linearGradient>
                        <linearGradient
                          id="colorUp"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#f97316"
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="95%"
                            stopColor="#f97316"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="rgba(255,255,255,0.05)"
                      />
                      <XAxis dataKey="time" hide />
                      <YAxis
                        tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }}
                        tickFormatter={(val) => `${val.toFixed(2)} Mbps`}
                        width={60}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(30, 30, 45, 0.9)",
                          borderColor: "rgba(255, 255, 255, 0.1)",
                          borderRadius: "8px",
                        }}
                        itemStyle={{ fontSize: "12px", fontWeight: "bold" }}
                      />
                      <Area
                        type="monotone"
                        dataKey="down"
                        stroke="#6366f1"
                        fillOpacity={1}
                        fill="url(#colorDown)"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="up"
                        stroke="#f97316"
                        fillOpacity={1}
                        fill="url(#colorUp)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="flex flex-col min-h-[300px]">
                <h4 className="text-sm font-normal text-foreground/60 w-full text-left mb-6">
                  Monthly Data Usage
                </h4>
                <div className="flex-1 border-l border-b border-border/60 relative mt-4">
                  <div className="absolute -left-12 bottom-[0%] text-[12px] text-foreground/40 font-mono">
                    {usageScale[0]}
                  </div>
                  <div className="absolute -left-12 bottom-[33%] text-[12px] text-foreground/40 font-mono">
                    {usageScale[1]}
                  </div>
                  <div className="absolute -left-12 bottom-[66%] text-[12px] text-foreground/40 font-mono">
                    {usageScale[2]}
                  </div>
                  <div className="absolute -left-12 bottom-full text-[12px] text-foreground/40 font-mono">
                    {usageScale[3]}
                  </div>
                  <div className="absolute w-full border-t border-border/60 bottom-[33%]"></div>
                  <div className="absolute w-full border-t border-border/60 bottom-[66%]"></div>
                  <div className="absolute w-full border-t border-border/60 bottom-full"></div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Table Controls */}
              <div className="flex items-center justify-between text-md font-normal text-foreground/60 px-1">
                <div className="flex items-center gap-2">
                  <span>Show</span>
                  <select className="bg-background/40 border border-white/10 rounded px-2 py-1 outline-none cursor-pointer">
                    <option className="font-mono">10</option>
                    <option className="font-mono">25</option>
                    <option className="font-mono">50</option>
                  </select>
                  <span>entries</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>Search:</span>
                  <input
                    type="text"
                    className="bg-background/40 border border-white/10 rounded px-3 py-1 outline-none focus:border-indigo-500 w-48"
                  />
                </div>
              </div>

              {/* Data Table */}
              <div className="overflow-x-auto border border-border/60 rounded-md mt-4">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white/5 border-b border-border/60">
                      {activeTab === "transactions" &&
                        [
                          "TRANS ID",
                          "MPESA CODE",
                          "AMOUNT",
                          "PHONE NUMBER",
                          "PACKAGE ID",
                          "DATE",
                          "METHOD",
                          "STATUS",
                        ].map((h) => (
                          <th
                            key={h}
                            className="px-4 py-3 text-[12px] font-normal text-foreground/60"
                          >
                            {h} <SortArrows />
                          </th>
                        ))}
                      {activeTab === "invoices" &&
                        [
                          "INVOICE #",
                          "PLAN",
                          "AMOUNT",
                          "ISSUE DATE",
                          "DUE DATE",
                          "STATUS",
                          "ACTION",
                        ].map((h) => (
                          <th
                            key={h}
                            className="px-4 py-3 text-[12px] font-normal text-foreground/60"
                          >
                            {h} <SortArrows />
                          </th>
                        ))}
                      {activeTab === "logs" &&
                        [
                          "USERNAME",
                          "PASSWORD",
                          "SITE",
                          "MAC ADDRESS",
                          "LOG",
                          "DATE",
                        ].map((h) => (
                          <th
                            key={h}
                            className="px-4 py-3 text-[12px] font-normal text-foreground/60"
                          >
                            {h} <SortArrows />
                          </th>
                        ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td
                        colSpan={10}
                        className="px-6 py-8 text-center bg-background/20"
                      >
                        <p className="text-sm font-normal text-foreground/40">
                          No data available in table
                        </p>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Pagination Info */}
              <div className="flex items-center justify-between px-1 py-2">
                <p className="text-md font-normal text-foreground/50">
                  Showing <span className="font-mono">0</span> to{" "}
                  <span className="font-mono">0</span> of{" "}
                  <span className="font-mono">0</span> entries
                </p>
                <div className="flex items-center gap-1">
                  <button className="p-1 text-foreground/30 hover:text-foreground cursor-not-allowed transition-all">
                    <IconChevronLeft size={18} stroke={2.5} />
                  </button>
                  <button className="p-1 text-foreground/30 hover:text-foreground cursor-not-allowed transition-all">
                    <IconChevronRight size={18} stroke={2.5} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ===== MODALS ===== */}

      {/* Use Balance */}
      <UseBalanceModal
        isOpen={activeModal === "balance"}
        onClose={closeModal}
        customerName={customerName}
        balance={customerBalance}
      />

      {/* Extend / Edit Expiry */}
      <ExtendExpiryModal
        isOpen={activeModal === "extend" || activeModal === "edit"}
        onClose={closeModal}
        customerName={customerName}
      />

      {/* Refresh Connection */}
      <ConfirmationModal
        isOpen={activeModal === "refresh"}
        onClose={closeModal}
        onConfirm={() =>
          handleAction(
            "refresh",
            "Connection Refreshed",
            `${customerName}'s connection has been refreshed.`,
          )
        }
        isLoading={isActionLoading}
        title="Refresh Connection"
        message={`This will force a reconnection for ${customerName}. Are you sure you want to proceed?`}
        confirmLabel="Yes, Refresh"
        variant="default"
      />

      {/* Clear MAC */}
      <ConfirmationModal
        isOpen={activeModal === "mac"}
        onClose={closeModal}
        onConfirm={() =>
          handleAction(
            "mac",
            "MAC Address Cleared",
            "The customer can now log in from a new device.",
          )
        }
        isLoading={isActionLoading}
        title="Clear MAC Address"
        message={`This will clear the current MAC address binding for ${customerName}. The customer can log in from a new device.`}
        confirmLabel="Clear MAC"
        variant="warning"
      />

      {/* Deactivate */}
      <ConfirmationModal
        isOpen={activeModal === "deactivate"}
        onClose={closeModal}
        onConfirm={() =>
          handleAction(
            "deactivate",
            "Account Deactivated",
            `${customerName}'s account has been deactivated.`,
          )
        }
        isLoading={isActionLoading}
        title="Deactivate Account"
        message={`Are you sure you want to deactivate ${customerName}'s account? They will lose internet access immediately.`}
        confirmLabel="Deactivate"
        variant="danger"
      />

      {/* Pause */}
      <ConfirmationModal
        isOpen={activeModal === "pause"}
        onClose={closeModal}
        onConfirm={() =>
          handleAction(
            "pause",
            "Account Paused",
            `${customerName}'s account has been paused.`,
          )
        }
        isLoading={isActionLoading}
        title="Pause Account"
        message={`This will pause ${customerName}'s subscription. Their expiry timer will stop. Continue?`}
        confirmLabel="Pause Account"
        variant="warning"
      />

      {/* Send SMS */}
      <ActionModal
        isOpen={activeModal === "sms"}
        onClose={closeModal}
        title="Send Custom SMS"
        customerName={customerName}
      >
        <div className="space-y-4">
          <textarea
            className="w-full h-32 bg-background/50 border border-white/10 rounded-xl p-4 text-sm font-normal focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all placeholder:text-foreground/20"
            placeholder="Type your message here..."
          />
        </div>
      </ActionModal>

      {/* Deposit */}
      <Modal
        isOpen={activeModal === "deposit"}
        onClose={closeModal}
        title="Deposit Balance"
      >
        <div className="space-y-4 mt-2">
          <p className="text-sm text-foreground/60">
            Add balance to{" "}
            <span className="text-foreground font-medium">{customerName}</span>
            's account.
          </p>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground/60 uppercase tracking-wider">
              Amount (KES)
            </label>
            <input
              type="number"
              min="0"
              placeholder="Enter amount"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              className={inputClass + " font-mono"}
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => {
                if (!depositAmount) {
                  toast.error("Please enter an amount");
                  return;
                }
                handleAction(
                  "deposit",
                  "Balance Deposited",
                  `KES ${depositAmount} added to ${customerName}'s account.`,
                );
                setDepositAmount("");
              }}
              disabled={isActionLoading}
              className="flex-1 h-10 bg-primary hover:bg-primary/90 disabled:opacity-60 text-white rounded-xl text-xs font-medium uppercase tracking-wider shadow-primary/20 shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              {isActionLoading ? (
                <IconLoader2 size={16} className="animate-spin" />
              ) : (
                "Deposit"
              )}
            </button>
            <button
              onClick={closeModal}
              className="flex-1 h-10 bg-white/5 hover:bg-white/10 text-foreground/60 rounded-xl text-xs font-medium uppercase tracking-wider cursor-pointer transition-all border border-white/10"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Change Plan */}
      <Modal
        isOpen={activeModal === "plan"}
        onClose={closeModal}
        title="Change Plan"
      >
        <div className="space-y-4 mt-2">
          <p className="text-sm text-foreground/60">
            Select a new plan for{" "}
            <span className="text-foreground font-medium">{customerName}</span>.
          </p>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground/60 uppercase tracking-wider">
              Select Package
            </label>
            <select
              value={selectedPlan}
              onChange={(e) => setSelectedPlan(e.target.value)}
              className={inputClass + " appearance-none cursor-pointer"}
            >
              {PACKAGES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              onClick={() =>
                handleAction(
                  "plan",
                  "Plan Changed",
                  `${customerName} moved to ${selectedPlan}.`,
                )
              }
              disabled={isActionLoading}
              className="flex-1 h-10 bg-primary hover:bg-primary/90 disabled:opacity-60 text-white rounded-xl text-xs font-medium uppercase tracking-wider shadow-primary/20 shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              {isActionLoading ? (
                <IconLoader2 size={16} className="animate-spin" />
              ) : (
                "Change Plan"
              )}
            </button>
            <button
              onClick={closeModal}
              className="flex-1 h-10 bg-white/5 hover:bg-white/10 text-foreground/60 rounded-xl text-xs font-medium uppercase tracking-wider cursor-pointer transition-all border border-white/10"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Override Package */}
      <Modal
        isOpen={activeModal === "override_package"}
        onClose={closeModal}
        title="Override Package"
      >
        <div className="space-y-4 mt-2">
          <p className="text-sm text-foreground/60">
            Temporarily override the package for{" "}
            <span className="text-foreground font-medium">{customerName}</span>.
          </p>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground/60 uppercase tracking-wider">
              Override Package
            </label>
            <select
              value={overridePackage}
              onChange={(e) => setOverridePackage(e.target.value)}
              className={inputClass + " appearance-none cursor-pointer"}
            >
              {PACKAGES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              onClick={() =>
                handleAction(
                  "override_package",
                  "Package Overridden",
                  `${customerName} temporarily on ${overridePackage}.`,
                )
              }
              disabled={isActionLoading}
              className="flex-1 h-10 bg-cyan-500 hover:bg-cyan-600 disabled:opacity-60 text-white rounded-xl text-xs font-medium uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              {isActionLoading ? (
                <IconLoader2 size={16} className="animate-spin" />
              ) : (
                "Apply Override"
              )}
            </button>
            <button
              onClick={closeModal}
              className="flex-1 h-10 bg-white/5 hover:bg-white/10 text-foreground/60 rounded-xl text-xs font-medium uppercase tracking-wider cursor-pointer transition-all border border-white/10"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Add Child Account */}
      <Modal
        isOpen={activeModal === "add_child"}
        onClose={closeModal}
        title="Add Child Account"
      >
        <div className="space-y-4 mt-2">
          <p className="text-sm text-foreground/60">
            Create a child account linked to{" "}
            <span className="text-foreground font-medium">{customerName}</span>.
          </p>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground/60 uppercase tracking-wider">
              Child Account Name
            </label>
            <input
              type="text"
              placeholder="Enter account name"
              value={childAccountName}
              onChange={(e) => setChildAccountName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => {
                if (!childAccountName) {
                  toast.error("Please enter an account name");
                  return;
                }
                handleAction(
                  "add_child",
                  "Child Account Created",
                  `${childAccountName} linked to ${customerName}.`,
                );
                setChildAccountName("");
              }}
              disabled={isActionLoading}
              className="flex-1 h-10 bg-primary hover:bg-primary/90 disabled:opacity-60 text-white rounded-xl text-xs font-medium uppercase tracking-wider shadow-primary/20 shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              {isActionLoading ? (
                <IconLoader2 size={16} className="animate-spin" />
              ) : (
                "Create"
              )}
            </button>
            <button
              onClick={closeModal}
              className="flex-1 h-10 bg-white/5 hover:bg-white/10 text-foreground/60 rounded-xl text-xs font-medium uppercase tracking-wider cursor-pointer transition-all border border-white/10"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Resolve Payment */}
      <Modal
        isOpen={activeModal === "resolve_payment"}
        onClose={closeModal}
        title="Resolve Payment"
      >
        <div className="space-y-4 mt-2">
          <p className="text-sm text-foreground/60">
            Manually resolve a pending payment for{" "}
            <span className="text-foreground font-medium">{customerName}</span>.
          </p>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground/60 uppercase tracking-wider">
              Transaction / Mpesa Code
            </label>
            <input
              type="text"
              placeholder="e.g. RJKXXXXXXXN"
              className={inputClass + " font-mono"}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground/60 uppercase tracking-wider">
              Amount (KES)
            </label>
            <input
              type="number"
              min="0"
              placeholder="Enter amount"
              value={resolveAmount}
              onChange={(e) => setResolveAmount(e.target.value)}
              className={inputClass + " font-mono"}
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              onClick={() =>
                handleAction(
                  "resolve_payment",
                  "Payment Resolved",
                  `Payment of KES ${resolveAmount} resolved for ${customerName}.`,
                )
              }
              disabled={isActionLoading}
              className="flex-1 h-10 bg-cyan-500 hover:bg-cyan-600 disabled:opacity-60 text-white rounded-xl text-xs font-medium uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              {isActionLoading ? (
                <IconLoader2 size={16} className="animate-spin" />
              ) : (
                "Resolve"
              )}
            </button>
            <button
              onClick={closeModal}
              className="flex-1 h-10 bg-white/5 hover:bg-white/10 text-foreground/60 rounded-xl text-xs font-medium uppercase tracking-wider cursor-pointer transition-all border border-white/10"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Create Invoice */}
      <Modal
        isOpen={activeModal === "create_invoice"}
        onClose={closeModal}
        title="Create Invoice"
      >
        <div className="space-y-4 mt-2">
          <p className="text-sm text-foreground/60">
            Generate an invoice for{" "}
            <span className="text-foreground font-medium">{customerName}</span>.
          </p>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground/60 uppercase tracking-wider">
              Package / Service
            </label>
            <input
              type="text"
              defaultValue={customerPlan}
              className={inputClass}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground/60 uppercase tracking-wider">
              Notes (optional)
            </label>
            <textarea
              rows={3}
              placeholder="Add any invoice notes..."
              value={invoiceNote}
              onChange={(e) => setInvoiceNote(e.target.value)}
              className={inputClass + " resize-none"}
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              onClick={() =>
                handleAction(
                  "create_invoice",
                  "Invoice Created",
                  `Invoice generated for ${customerName}.`,
                )
              }
              disabled={isActionLoading}
              className="flex-1 h-10 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white rounded-xl text-xs font-medium uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              {isActionLoading ? (
                <IconLoader2 size={16} className="animate-spin" />
              ) : (
                "Create Invoice"
              )}
            </button>
            <button
              onClick={closeModal}
              className="flex-1 h-10 bg-white/5 hover:bg-white/10 text-foreground/60 rounded-xl text-xs font-medium uppercase tracking-wider cursor-pointer transition-all border border-white/10"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Edit Client Modal */}
      <Modal
        isOpen={activeModal === "edit_client"}
        onClose={closeModal}
        title="Edit Customer Details"
      >
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 mt-4 text-left text-foreground">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground/70">
              Full Name
            </label>
            <input
              value={editForm.fullName}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, fullName: e.target.value }))
              }
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground/70">
                Account
              </label>
              <input
                value={editForm.account}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, account: e.target.value }))
                }
                className={inputClass + " font-mono"}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground/70">
                Old Username
              </label>
              <input
                value={editForm.oldUsername}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, oldUsername: e.target.value }))
                }
                className={inputClass + " font-mono"}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground/70">
                Secret
              </label>
              <input
                type="password"
                defaultValue="Future21"
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, secret: e.target.value }))
                }
                className={inputClass + " font-mono"}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground/70">
                Phone Number
              </label>
              <input
                value={editForm.phone}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, phone: e.target.value }))
                }
                className={inputClass + " font-mono"}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground/70">
              Email
            </label>
            <input
              type="email"
              value={editForm.email}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, email: e.target.value }))
              }
              className={inputClass + " font-mono"}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground/70">
                House Number
              </label>
              <input
                value={editForm.houseNumber}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, houseNumber: e.target.value }))
                }
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground/70">
                Apartment
              </label>
              <input
                value={editForm.apartment}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, apartment: e.target.value }))
                }
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground/70">
              Location
            </label>
            <input
              value={editForm.location}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, location: e.target.value }))
              }
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground/70">
              Service Type
            </label>
            <select
              value={editForm.service}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, service: e.target.value }))
              }
              className={inputClass + " appearance-none cursor-pointer"}
            >
              <option>PPPoE</option>
              <option>Hotspot</option>
              <option>Static IP</option>
              <option>DHCP</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground/70">
              Package
            </label>
            <select
              value={editForm.plan}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, plan: e.target.value }))
              }
              className={inputClass + " appearance-none cursor-pointer"}
            >
              {PACKAGES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3 pt-4 pb-2">
            <button
              onClick={() =>
                handleAction(
                  "edit_client",
                  "Customer Updated",
                  `${editForm.fullName}'s details have been saved.`,
                )
              }
              disabled={isActionLoading}
              className="flex items-center gap-2 bg-[#7e71ff] hover:bg-[#6e61ef] disabled:opacity-60 text-white px-8 py-2 rounded-lg font-medium text-sm transition-colors shadow-sm cursor-pointer"
            >
              {isActionLoading ? (
                <IconLoader2 size={16} className="animate-spin" />
              ) : null}
              {isActionLoading ? "Saving..." : "Submit"}
            </button>
            <button
              onClick={closeModal}
              disabled={isActionLoading}
              className="bg-[#5f3c4c] hover:bg-[#4f2c3c] disabled:opacity-60 text-rose-300 px-8 py-2 rounded-lg font-medium text-sm transition-colors shadow-sm cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
