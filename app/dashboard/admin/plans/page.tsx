"use client";

import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { Button } from "@/components/ui/button";
import {
  IconCheck,
  IconPlus,
  IconEdit,
  IconTrash,
  IconPackage,
  IconInfinity,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { adminPlans } from "@/lib/mock-data/admin-dashboard";
import { Modal } from "@/components/ui/Modal";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { toast } from "sonner";
import { Switch } from "@headlessui/react";

export default function AdminPlansPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [planToDelete, setPlanToDelete] = useState<any>(null);

  // Form states
  const [planName, setPlanName] = useState("");
  const [planPrice, setPlanPrice] = useState("");
  const [planDuration, setPlanDuration] = useState("Lifetime");
  const [maxCustomers, setMaxCustomers] = useState("");
  const [description, setDescription] = useState("");
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const filteredPlans = adminPlans.filter((plan) => {
    if (
      searchQuery &&
      !plan.name.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleDeleteTrigger = (plan: any) => {
    setPlanToDelete(plan);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!planToDelete) return;
    toast.success(`Plan ${planToDelete.name} deleted successfully`);
    setPlanToDelete(null);
    setIsDeleteModalOpen(false);
  };

  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Pricing plan created successfully");
    setIsCreateModalOpen(false);

    // Reset form
    setPlanName("");
    setPlanPrice("");
    setMaxCustomers("");
    setDescription("");
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6 animate-pulse opacity-60">
          <DashboardHeader
            title="Subscription Plans"
            subtitle="Loading plans catalog..."
          />
          <div className="h-16 bg-card/40 rounded-2xl w-full" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array(4)
              .fill(0)
              .map((_, i) => (
                <div key={i} className="h-[340px] bg-card/40 rounded-3xl" />
              ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 mt-10 lg:mt-0">
        <DashboardHeader
          title="Subscription Plans"
          subtitle="Manage pricing tiers, billing cycles, and feature limits for client workspaces."
        />

        {/* Visual Separator */}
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
              onClick={() => setIsCreateModalOpen(true)}
              className="h-10 bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-medium uppercase tracking-wider gap-2 px-4 shadow-lg shadow-primary/20 transition-all cursor-pointer"
            >
              <IconPlus size={18} /> Create New Plan
            </Button>
          }
        />

        {filteredPlans.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
            {filteredPlans.map((plan) => (
              <div
                key={plan.id}
                className={cn(
                  "group relative flex flex-col rounded-3xl border border-border/60 bg-card/60 backdrop-blur-3xl p-7 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl h-full overflow-hidden",
                  // Hover border color mapping
                  plan.bg.replace("bg-", "hover:border-").replace("/20", "/50"),
                )}
              >
                {/* Background Glow Effect */}
                <div
                  className={cn(
                    "absolute -z-10 inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-700 blur-2xl",
                    plan.bg.replace("/20", ""),
                  )}
                />

                {/* Header Row */}
                <div className="flex items-start justify-between mb-8 relative z-10">
                  <span
                    className={cn(
                      "text-[10px] font-medium uppercase tracking-wide px-3 py-1.5 rounded-lg border backdrop-blur-md shadow-sm",
                      plan.bg,
                      plan.color,
                      plan.bg.replace("bg-", "border-").replace("/20", "/30"),
                    )}
                  >
                    {plan.name}
                  </span>

                  <div className="text-right">
                    <div className="flex items-end justify-end gap-1 mb-1">
                      <span className="text-xs font-medium tracking-wide text-primary/70 mb-1">
                        KES
                      </span>
                      <span className="text-[28px] leading-none font-medium tracking-wide font-mono text-white">
                        {plan.price.toLocaleString()}
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-foreground/40 uppercase tracking-wide">
                      /{plan.duration}
                    </span>
                  </div>
                </div>

                {/* Features List */}
                <div className="flex-1 space-y-4 mb-8 relative z-10">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "shrink-0 p-1 rounded-full",
                        plan.bg,
                        plan.color,
                      )}
                    >
                      <IconCheck size={14} stroke={3} />
                    </div>
                    <span className="text-[13px] font-medium text-foreground/80 tracking-wide">
                      Both PPPoE & Hotspot
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "shrink-0 p-1 rounded-full",
                        plan.bg,
                        plan.color,
                      )}
                    >
                      {plan.customers === -1 ? (
                        <IconInfinity size={14} stroke={3} />
                      ) : (
                        <IconCheck size={14} stroke={3} />
                      )}
                    </div>
                    <span
                      className={cn(
                        "text-[13px] font-medium tracking-wide",
                        plan.customers === -1
                          ? "text-white"
                          : "text-foreground/80",
                      )}
                    >
                      {plan.customers === -1
                        ? "Unlimited Customers"
                        : `${plan.customers.toLocaleString()} Customers Limits`}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "shrink-0 p-1 rounded-full",
                        plan.bg,
                        plan.color,
                      )}
                    >
                      <IconCheck size={14} stroke={3} />
                    </div>
                    <span className="text-[13px] font-medium text-foreground/80 tracking-wide">
                      Hotspot Mpesa Stk Push
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "shrink-0 p-1 rounded-full",
                        plan.bg,
                        plan.color,
                      )}
                    >
                      <IconCheck size={14} stroke={3} />
                    </div>
                    <span className="text-[13px] font-medium text-foreground/80 tracking-wide">
                      PPPoE Mpesa Stk Push
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "shrink-0 p-1 rounded-full",
                        plan.bg,
                        plan.color,
                      )}
                    >
                      <IconCheck size={14} stroke={3} />
                    </div>
                    <span className="text-[13px] font-medium text-foreground/80 tracking-wide">
                      Multiple Payment Gateways
                    </span>
                  </div>
                </div>

                {/* Actions Reveal */}
                <div className="relative z-10 pt-6 mt-auto">
                  <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/10 to-transparent" />
                  <div className="flex items-center justify-between gap-3 opacity-60 group-hover:opacity-100 transition-opacity duration-300">
                    <button className="flex-1 h-11 flex items-center justify-center gap-2 rounded-xl bg-white/5 border border-border/60 text-foreground hover:bg-white/10 hover:text-white transition-all cursor-pointer font-medium text-xs uppercase tracking-wider">
                      <IconEdit size={16} /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteTrigger(plan)}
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
            <IconPackage
              size={48}
              stroke={1.5}
              className="text-primary/40 mb-4"
            />
            <p className="text-sm font-medium tracking-wide text-foreground/60">
              No plans found matching your query.
            </p>
          </div>
        )}

        {/* Create Plan Modal */}
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Create New Plan"
          size="md"
        >
          <form onSubmit={handleCreatePlan} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-wide text-foreground/60">
                  Name <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  type="text"
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  placeholder="Enter Plan Name"
                  className="w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-wide text-foreground/60">
                  Price <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <span className="text-xs text-foreground/40">KES</span>
                  </div>
                  <input
                    required
                    type="number"
                    value={planPrice}
                    onChange={(e) => setPlanPrice(e.target.value)}
                    placeholder="Enter Plan Price"
                    className="w-full h-11 pl-12 bg-background/50 border border-white/10 rounded-xl pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all font-mono"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-wide text-foreground/60">
                  Duration <span className="text-rose-500">*</span>
                </label>
                <select
                  value={planDuration}
                  onChange={(e) => setPlanDuration(e.target.value)}
                  className="w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all appearance-none outline-none cursor-pointer"
                >
                  <option value="Lifetime">Lifetime</option>
                  <option value="Per Month">Per Month</option>
                  <option value="Per Year">Per Year</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-wide text-foreground/60 flex items-center justify-between">
                  <span>
                    Maximum Customers <span className="text-rose-500">*</span>
                  </span>
                </label>
                <input
                  required
                  type="number"
                  value={maxCustomers}
                  onChange={(e) => setMaxCustomers(e.target.value)}
                  placeholder="Enter Maximum Customers"
                  className="w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all font-mono"
                />
                <p className="text-[10px] text-foreground/40 mt-1">
                  Use -1 for unlimited customers
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wide text-foreground/60">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter Description"
                className="w-full bg-background/50 border border-white/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all resize-none"
              />
            </div>

            <div className="flex items-center justify-between border-t border-border/60 pt-6 pb-2">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium uppercase tracking-wide text-foreground/60">
                  Plan Visibility (on/off)
                </span>
                <Switch
                  checked={isVisible}
                  onChange={setIsVisible}
                  className={cn(
                    isVisible ? "bg-primary" : "bg-white/10",
                    "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none",
                  )}
                >
                  <span
                    className={cn(
                      isVisible
                        ? "translate-x-6 bg-white"
                        : "translate-x-1 bg-foreground/40",
                      "inline-block h-4 w-4 transform rounded-full transition-transform",
                    )}
                  />
                </Switch>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/60">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreateModalOpen(false)}
                className="h-10 rounded-xl border-white/10 bg-transparent text-xs uppercase tracking-wider cursor-pointer font-medium hover:bg-white/5 text-foreground/80"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-10 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs uppercase tracking-wider cursor-pointer px-6 shadow-lg shadow-primary/20 font-medium"
              >
                Create Plan
              </Button>
            </div>
          </form>
        </Modal>

        {/* Delete Plan Modal */}
        <ConfirmationModal
          isOpen={isDeleteModalOpen}
          title="Delete Subscription Plan"
          message={`Are you completely sure you want to delete the ${planToDelete?.name} plan? Existing customers on this plan will retain their limits until forcefully migrated.`}
          confirmLabel="Delete Plan"
          variant="danger"
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={confirmDelete}
        />
      </div>
    </DashboardLayout>
  );
}
