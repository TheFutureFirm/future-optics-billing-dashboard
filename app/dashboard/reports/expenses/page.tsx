"use client";

import React, { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import {
  IconReceipt,
  IconCurrencyDollar,
  IconPlus,
  IconDownload,
} from "@tabler/icons-react";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { Button } from "@/components/ui/button";
import { ExpenseModal } from "@/components/reports/ExpenseModal";
import { toast } from "sonner";
import {
  useCreateDashboardItem,
  useDashboardCollection,
} from "@/lib/hooks/useApi";

type ExpenseRecord = {
  _id?: string;
  id?: string | number;
  title?: string;
  amount?: number | string;
  date?: string;
  createdAt?: string;
  description?: string;
  desc?: string;
  recurring?: boolean;
};

type ExpenseForm = {
  title: string;
  amount: number | string;
  date: string;
  description?: string;
};

export default function ExpensesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { data: entries = [], isLoading } = useDashboardCollection<ExpenseRecord>(
    "expense-items",
    { limit: 500 },
  );
  const createMutation = useCreateDashboardItem<ExpenseRecord, ExpenseRecord>("expense-items");

  const filteredEntries = useMemo(() => {
    return entries.filter((item) => {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        !query ||
        String(item.title || "")
          .toLowerCase()
          .includes(query) ||
        String(item.amount || "")
          .toLowerCase()
          .includes(query);
      if (activeTab === "recent") return matchesSearch;
      if (activeTab === "recurring")
        return matchesSearch && Boolean(item.recurring);
      return matchesSearch;
    });
  }, [activeTab, entries, searchQuery]);

  const totalAmount = filteredEntries.reduce(
    (sum: number, item: ExpenseRecord) => sum + Number(item.amount || 0),
    0,
  );

  const handleCreateExpense = async (data: ExpenseForm) => {
    try {
      await createMutation.mutateAsync({
        title: data.title,
        amount: Number(data.amount || 0),
        date: data.date,
        description: data.description,
      });
      setIsModalOpen(false);
      toast.success("Expense Created", {
        description: `Successfully added expense: ${data.title}.`,
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create expense",
      );
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader
          title="Expenses"
          subtitle="Track outgoing spend and operating costs across the workspace."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl p-6 shadow-sm flex flex-col justify-between h-[110px] relative overflow-hidden group">
            <div className="absolute top-4 right-4 p-2.5 rounded-xl bg-primary/10 text-primary border border-primary/20">
              <IconReceipt size={22} />
            </div>
            <p className="text-[13px] font-normal text-foreground/60 tracking-[0.12em] uppercase">
              Total Expenses
            </p>
            <h3 className="text-3xl font-mono font-normal tracking-[0.06em] text-foreground">
              {filteredEntries.length}
            </h3>
          </div>
          <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl p-6 shadow-sm flex flex-col justify-between h-[110px] relative overflow-hidden group">
            <div className="absolute top-4 right-4 p-2.5 rounded-xl bg-green-500/10 text-green-500 border border-green-500/20">
              <IconCurrencyDollar size={22} />
            </div>
            <p className="text-[13px] font-normal text-foreground/60 tracking-[0.12em] uppercase">
              Total Amount
            </p>
            <h3 className="text-3xl font-mono font-normal tracking-[0.06em] text-foreground">
              {totalAmount.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </h3>
          </div>
        </div>
        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={[
            { id: "all", label: "All Expenses" },
            { id: "recent", label: "Recent" },
            { id: "recurring", label: "Recurring" },
          ]}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          placeholder="Search expenses by title or amount..."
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
                className="h-10 bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-normal uppercase tracking-[0.18em] py-2 gap-2 px-5 shadow-lg shadow-primary/20 transition-all cursor-pointer"
              >
                <IconPlus size={18} /> Create Expense
              </Button>
            </div>
          }
        />
        <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl overflow-hidden shadow-default">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 dark:border-border/60">
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Title
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Date
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Amount
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Description
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-10 text-center text-foreground/50 text-sm"
                    >
                      Loading expenses...
                    </td>
                  </tr>
                ) : filteredEntries.length ? (
                  filteredEntries.map((item: ExpenseRecord) => (
                    <tr
                      key={item._id || item.id}
                      className="group hover:bg-primary/5 transition-all duration-300 cursor-pointer"
                    >
                      <td className="px-6 py-4 text-[13px] md:text-sm font-normal text-foreground group-hover:text-primary transition-colors">
                        {item.title}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-sm font-mono text-foreground/70">
                        {item.date || item.createdAt || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-sm font-mono text-foreground">
                        {Number(item.amount || 0).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td className="px-6 py-4 text-[13px] md:text-sm font-normal text-foreground/60">
                        {item.description || item.desc || "-"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-10 text-center text-foreground/50 text-sm"
                    >
                      No expenses matched this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        <ExpenseModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleCreateExpense}
          isLoading={createMutation.isPending}
        />
      </div>
    </DashboardLayout>
  );
}
