"use client";

import React, { useMemo, useState } from "react";
import {
  IconCheck,
  IconEdit,
  IconInfinity,
  IconPackage,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import { Switch } from "@headlessui/react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/Modal";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { cn } from "@/lib/utils";
import {
  useAdminPlans,
  useCreateAdminPlan,
  useDeleteAdminPlan,
  useUpdateAdminPlan,
} from "@/lib/hooks/useApi";
import { toast } from "sonner";

type AdminPlan = {
  id: string;
  name: string;
  price?: number | string;
  duration?: number;
  maxCustomers?: number;
  description?: string;
  isVisible?: boolean;
  companyCount?: number;
};

type PlanEditor = {
  id?: string;
  name: string;
  price: string;
  duration: string;
  maxCustomers: string;
  description: string;
  isVisible: boolean;
};

const inputClass =
  "w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all";

function toEditor(plan?: AdminPlan): PlanEditor {
  if (!plan) {
    return {
      name: "",
      price: "",
      duration: "1",
      maxCustomers: "",
      description: "",
      isVisible: true,
    };
  }

  return {
    id: plan.id,
    name: plan.name,
    price: String(plan.price ?? ""),
    duration: String(plan.duration ?? "1"),
    maxCustomers: String(plan.maxCustomers ?? ""),
    description: plan.description || "",
    isVisible: Boolean(plan.isVisible),
  };
}

export default function AdminPlansPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [editor, setEditor] = useState<PlanEditor | null>(null);
  const [planToDelete, setPlanToDelete] = useState<AdminPlan | null>(null);
  const [activeTab, setActiveTab] = useState("all");

  const { data: plans = [], isLoading } = useAdminPlans();
  const createPlan = useCreateAdminPlan();
  const updatePlan = useUpdateAdminPlan();
  const deletePlan = useDeleteAdminPlan();

  const filteredPlans = useMemo(() => {
    return plans.filter((plan: AdminPlan) =>
      plan.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [plans, searchQuery]);

  async function handleSavePlan(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editor) {
      return;
    }

    const payload = {
      name: editor.name,
      price: Number(editor.price || 0),
      duration: Number(editor.duration || 1),
      maxCustomers: Number(editor.maxCustomers || 0),
      description: editor.description,
      isVisible: editor.isVisible,
    };

    try {
      if (editor.id) {
        await updatePlan.mutateAsync({ id: editor.id, payload });
        toast.success("Plan updated");
      } else {
        await createPlan.mutateAsync(payload);
        toast.success("Pricing plan created");
      }

      setEditor(null);
    } catch (error) {
      toast.error("Unable to save plan", {
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      });
    }
  }

  async function handleDeletePlan() {
    if (!planToDelete) {
      return;
    }

    try {
      await deletePlan.mutateAsync(planToDelete.id);
      toast.success(`Deleted ${planToDelete.name}`);
      setPlanToDelete(null);
    } catch (error) {
      toast.error("Unable to delete plan", {
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      });
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 mt-10 lg:mt-0">
        <DashboardHeader
          title="Subscription Plans"
          subtitle="Manage live super-admin billing plans, pricing, and visibility from Ekinpay."
        />

        <div className="w-full border-t border-border/60 pt-12" />

        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={[{ id: "all", label: "All Plans" }]}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          placeholder="Search by plan name..."
          rightElement={
            <Button
              onClick={() => setEditor(toEditor())}
              className="h-10 bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-medium uppercase tracking-wider gap-2 px-4 shadow-lg shadow-primary/20 transition-all cursor-pointer"
            >
              <IconPlus size={18} /> Create New Plan
            </Button>
          }
        />

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-[340px] bg-card/40 rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : filteredPlans.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
            {filteredPlans.map((plan: AdminPlan) => (
              <div
                key={plan.id}
                className="group relative flex flex-col rounded-3xl border border-border/60 bg-card/60 backdrop-blur-3xl p-7 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl h-full overflow-hidden"
              >
                <div className="absolute -z-10 inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-700 blur-2xl bg-primary" />

                <div className="flex items-start justify-between mb-8 relative z-10">
                  <span className="text-[10px] font-medium uppercase tracking-wide px-3 py-1.5 rounded-lg border backdrop-blur-md shadow-sm bg-primary/10 text-primary border-primary/20">
                    {plan.name}
                  </span>

                  <div className="text-right">
                    <div className="flex items-end justify-end gap-1 mb-1">
                      <span className="text-xs font-medium tracking-wide text-primary/70 mb-1">KES</span>
                      <span className="text-[28px] leading-none font-medium tracking-wide font-mono text-white">
                        {Number(plan.price || 0).toLocaleString()}
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-foreground/40 uppercase tracking-wide">
                      /{plan.duration || 1} month
                    </span>
                  </div>
                </div>

                <div className="flex-1 space-y-4 mb-8 relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="shrink-0 p-1 rounded-full bg-primary/10 text-primary">
                      <IconCheck size={14} stroke={3} />
                    </div>
                    <span className="text-[13px] font-medium text-foreground/80 tracking-wide">
                      Visible: {plan.isVisible ? "Yes" : "No"}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="shrink-0 p-1 rounded-full bg-primary/10 text-primary">
                      {Number(plan.maxCustomers || 0) < 0 ? (
                        <IconInfinity size={14} stroke={3} />
                      ) : (
                        <IconCheck size={14} stroke={3} />
                      )}
                    </div>
                    <span className="text-[13px] font-medium tracking-wide text-foreground/80">
                      {Number(plan.maxCustomers || 0) < 0
                        ? "Unlimited customers"
                        : `${Number(plan.maxCustomers || 0).toLocaleString()} customer limit`}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="shrink-0 p-1 rounded-full bg-primary/10 text-primary">
                      <IconCheck size={14} stroke={3} />
                    </div>
                    <span className="text-[13px] font-medium text-foreground/80 tracking-wide">
                      {Number(plan.companyCount || 0).toLocaleString()} companies assigned
                    </span>
                  </div>
                  <p className="text-[12px] text-foreground/55 leading-relaxed">
                    {plan.description || "No description has been configured for this plan yet."}
                  </p>
                </div>

                <div className="relative z-10 pt-6 mt-auto">
                  <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/10 to-transparent" />
                  <div className="flex items-center justify-between gap-3 opacity-60 group-hover:opacity-100 transition-opacity duration-300">
                    <button
                      onClick={() => setEditor(toEditor(plan))}
                      className="flex-1 h-11 flex items-center justify-center gap-2 rounded-xl bg-white/5 border border-border/60 text-foreground hover:bg-white/10 hover:text-white transition-all cursor-pointer font-medium text-xs uppercase tracking-wider"
                    >
                      <IconEdit size={16} /> Edit
                    </button>
                    <button
                      onClick={() => setPlanToDelete(plan)}
                      className="h-11 w-11 flex items-center justify-center shrink-0 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 hover:bg-rose-500 hover:text-white transition-all cursor-pointer shadow-lg shadow-rose-500/0 hover:shadow-rose-500/20"
                    >
                      <IconTrash size={18} stroke={2} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 rounded-3xl border border-dashed border-white/10 bg-card/20 backdrop-blur-sm">
            <IconPackage size={48} stroke={1.5} className="text-primary/40 mb-4" />
            <p className="text-sm font-medium tracking-wide text-foreground/60">
              No plans found matching your query.
            </p>
          </div>
        )}

        <Modal
          isOpen={Boolean(editor)}
          onClose={() => setEditor(null)}
          title={editor?.id ? "Edit Plan" : "Create New Plan"}
          size="md"
        >
          {editor ? (
            <form onSubmit={handleSavePlan} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase tracking-wide text-foreground/60">Name</label>
                  <input required type="text" value={editor.name} onChange={(event) => setEditor({ ...editor, name: event.target.value })} className={inputClass} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase tracking-wide text-foreground/60">Price</label>
                  <input required type="number" value={editor.price} onChange={(event) => setEditor({ ...editor, price: event.target.value })} className={cn(inputClass, "font-mono")} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase tracking-wide text-foreground/60">Duration (months)</label>
                  <input required type="number" value={editor.duration} onChange={(event) => setEditor({ ...editor, duration: event.target.value })} className={cn(inputClass, "font-mono")} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase tracking-wide text-foreground/60">Maximum Customers</label>
                  <input required type="number" value={editor.maxCustomers} onChange={(event) => setEditor({ ...editor, maxCustomers: event.target.value })} className={cn(inputClass, "font-mono")} />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-wide text-foreground/60">Description</label>
                <textarea rows={3} value={editor.description} onChange={(event) => setEditor({ ...editor, description: event.target.value })} className="w-full bg-background/50 border border-white/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all resize-none" />
              </div>

              <div className="flex items-center justify-between border-t border-border/60 pt-6 pb-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium uppercase tracking-wide text-foreground/60">Plan Visibility</span>
                  <Switch
                    checked={editor.isVisible}
                    onChange={(value) => setEditor({ ...editor, isVisible: value })}
                    className={cn(editor.isVisible ? "bg-primary" : "bg-white/10", "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none")}
                  >
                    <span className={cn(editor.isVisible ? "translate-x-6 bg-white" : "translate-x-1 bg-foreground/40", "inline-block h-4 w-4 transform rounded-full transition-transform")} />
                  </Switch>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/60">
                <Button type="button" variant="outline" onClick={() => setEditor(null)} className="h-10 rounded-xl border-white/10 bg-transparent text-xs uppercase tracking-wider cursor-pointer font-medium hover:bg-white/5 text-foreground/80">
                  Cancel
                </Button>
                <Button type="submit" className="h-10 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs uppercase tracking-wider cursor-pointer px-6 shadow-lg shadow-primary/20 font-medium">
                  {editor.id ? "Save Plan" : "Create Plan"}
                </Button>
              </div>
            </form>
          ) : null}
        </Modal>

        <ConfirmationModal
          isOpen={Boolean(planToDelete)}
          title="Delete Subscription Plan"
          message={`Delete ${planToDelete?.name}? Existing assignments in Ekinpay may need manual reassignment after removal.`}
          confirmLabel="Delete Plan"
          variant="danger"
          onClose={() => setPlanToDelete(null)}
          onConfirm={handleDeletePlan}
        />
      </div>
    </DashboardLayout>
  );
}
