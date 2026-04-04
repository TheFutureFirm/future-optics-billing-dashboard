"use client";

import React, { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import {
  IconDownload,
  IconPlus,
  IconSearch,
  IconRotate,
} from "@tabler/icons-react";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { Button } from "@/components/ui/button";
import { InvoiceModal } from "@/components/reports/InvoiceModal";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  useCreateDashboardItem,
  useDashboardCollection,
} from "@/lib/hooks/useApi";

type InvoiceRecord = {
  _id?: string;
  id?: string | number;
  customer?: string;
  issueDate?: string;
  dueDate?: string;
  amount?: number | string;
  status?: string;
};

type InvoiceForm = {
  customer: string;
  issueDate: string;
  dueDate: string;
  amount: number | string;
  status: string;
};

export default function InvoiceReportPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { data: invoices = [], isLoading } = useDashboardCollection<InvoiceRecord>(
    "invoice-items",
    { limit: 500 },
  );
  const createMutation = useCreateDashboardItem<InvoiceRecord, InvoiceRecord>("invoice-items");

  const filteredInvoices = useMemo(() => {
    return invoices.filter((invoice) => {
      const query = searchQuery.toLowerCase();
      const status = String(invoice.status || "").toLowerCase();
      const matchesTab = activeTab === "all" || status === activeTab;
      const matchesSearch =
        !query || JSON.stringify(invoice).toLowerCase().includes(query);
      return matchesTab && matchesSearch;
    });
  }, [activeTab, invoices, searchQuery]);

  const handleCreateInvoice = async (data: InvoiceForm) => {
    try {
      await createMutation.mutateAsync({
        id: `INV-${Date.now()}`,
        customer: data.customer,
        issueDate: data.issueDate,
        dueDate: data.dueDate,
        amount: Number(data.amount || 0),
        status: data.status.toLowerCase(),
      });
      setIsModalOpen(false);
      toast.success("Invoice Created", {
        description: `Successfully created invoice for ${data.customer}.`,
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create invoice",
      );
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader
          title="Invoices"
          subtitle="Manage billing records and invoice follow-up across the workspace."
        />
        <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl p-5 flex flex-wrap lg:flex-nowrap items-end gap-4 shadow-sm">
          <div className="flex-1 min-w-[200px] space-y-1.5">
            <label className="text-xs md:text-[13px] font-normal text-foreground/70 tracking-[0.12em] uppercase">
              Issue Date
            </label>
            <input
              type="date"
              className="w-full bg-background/50 border border-white/10 hover:border-white/20 rounded-xl px-4 py-2 text-[13px] md:text-sm text-foreground/90 focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all font-mono"
            />
          </div>
          <div className="flex-1 min-w-[200px] space-y-1.5">
            <label className="text-xs md:text-[13px] font-normal text-foreground/70 tracking-[0.12em] uppercase">
              Customer
            </label>
            <input
              type="text"
              placeholder="Filter customers below"
              className="w-full bg-background/50 border border-white/10 hover:border-white/20 rounded-xl px-4 py-2 text-[13px] md:text-sm text-foreground/90 focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
            />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              disabled
              className="w-[42px] h-[42px] flex items-center justify-center rounded-xl bg-primary text-white transition-all shadow-sm shadow-primary/20"
            >
              <IconSearch size={18} stroke={2.5} />
            </button>
            <button
              disabled
              className="w-[42px] h-[42px] flex items-center justify-center rounded-xl bg-red-500 hover:bg-red-600 text-white transition-all shadow-sm shadow-red-500/20"
            >
              <IconRotate size={18} stroke={2.5} />
            </button>
          </div>
        </div>
        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={[
            { id: "all", label: "All Invoices" },
            { id: "paid", label: "Paid" },
            { id: "unpaid", label: "Unpaid" },
            { id: "overdue", label: "Overdue" },
          ]}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          placeholder="Search invoices by ID or customer..."
          rightElement={
            <div className="flex items-center gap-2">
              <Button
                disabled
                variant="outline"
                className="h-10 border-white/10 bg-card/60 rounded-xl text-xs font-normal uppercase tracking-[0.18em] gap-2 px-4 transition-all"
              >
                <IconDownload size={18} /> Export
              </Button>
              <Button
                onClick={() => setIsModalOpen(true)}
                className="h-10 bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-normal uppercase tracking-[0.18em] gap-2 px-5 shadow-lg shadow-primary/20 transition-all cursor-pointer"
              >
                <IconPlus size={18} /> Create
              </Button>
            </div>
          }
        />
        <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-background/40 border-b border-white/10 dark:border-border/60">
                  <th className="px-6 py-4 text-[11px] md:text-xs font-normal text-foreground/50 uppercase tracking-[0.2em]">
                    Invoice
                  </th>
                  <th className="px-6 py-4 text-[11px] md:text-xs font-normal text-foreground/50 uppercase tracking-[0.2em]">
                    Customer
                  </th>
                  <th className="px-6 py-4 text-[11px] md:text-xs font-normal text-foreground/50 uppercase tracking-[0.2em]">
                    Issue Date
                  </th>
                  <th className="px-6 py-4 text-[11px] md:text-xs font-normal text-foreground/50 uppercase tracking-[0.2em]">
                    Due Date
                  </th>
                  <th className="px-6 py-4 text-[11px] md:text-xs font-normal text-foreground/50 uppercase tracking-[0.2em]">
                    Due Amount
                  </th>
                  <th className="px-6 py-4 text-[11px] md:text-xs font-normal text-foreground/50 uppercase tracking-[0.2em]">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-10 text-center text-foreground/40 text-sm md:text-base"
                    >
                      Loading invoices...
                    </td>
                  </tr>
                ) : filteredInvoices.length ? (
                  filteredInvoices.map((inv: InvoiceRecord, i: number) => (
                    <tr
                      key={inv._id || inv.id || i}
                      className="group hover:bg-primary/5 transition-all duration-300 cursor-pointer"
                    >
                      <td className="px-6 py-4 text-[13px] md:text-sm font-mono text-primary group-hover:underline">
                        {inv.id || inv._id}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-sm font-normal text-foreground">
                        {inv.customer}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-sm font-mono text-foreground/60">
                        {inv.issueDate}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-sm font-mono text-foreground/60">
                        {inv.dueDate}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-sm font-mono text-foreground">
                        Ksh {Number(inv.amount || 0).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center justify-center px-2 py-1 rounded text-[11px] md:text-xs font-normal",
                            String(inv.status || "").toLowerCase() === "paid"
                              ? "bg-green-500/10 text-green-500"
                              : String(inv.status || "").toLowerCase() ===
                                  "overdue"
                                ? "bg-red-500/10 text-red-500"
                                : "bg-amber-500/10 text-amber-500",
                          )}
                        >
                          {inv.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-10 text-center text-foreground/40 text-sm md:text-base"
                    >
                      No invoices matched this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        <InvoiceModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleCreateInvoice}
          isLoading={createMutation.isPending}
        />
      </div>
    </DashboardLayout>
  );
}
