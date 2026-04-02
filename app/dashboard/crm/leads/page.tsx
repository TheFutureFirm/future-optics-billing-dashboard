"use client";

import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import {
  IconUsers,
  IconUserPlus,
  IconUserCheck,
  IconUserSearch,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { LeadModal } from "@/components/crm/LeadModal";
import { toast } from "sonner";
import { useLeads, useCreateLead, useDeleteLead } from "@/lib/hooks/useApi";
import { IconRefresh } from "@tabler/icons-react";

export default function LeadsPage() {
  const { data: apiLeads, isLoading } = useLeads();
  const leads = apiLeads || [];

  const createMutation = useCreateLead();
  const deleteMutation = useDeleteLead();

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<any>(null);

  const openDeleteModal = (e: React.MouseEvent, lead: any) => {
    e.stopPropagation();
    setSelectedLead(lead);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(selectedLead._id);
      setIsDeleteModalOpen(false);
      toast.success("Lead Deleted Successfully", {
        description: `${selectedLead?.name} has been removed.`,
      });
      setSelectedLead(null);
    } catch {
      toast.error("Failed to delete lead");
    }
  };

  const handleCreateLead = async (data: any) => {
    try {
      await createMutation.mutateAsync(data);
      setIsLeadModalOpen(false);
      toast.success("Lead Created Successfully");
    } catch {
      toast.error("Failed to create lead");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader subtitle="Manage your sales pipeline and potential customers" />

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Total Leads",
              val: leads.length.toString(),
              icon: IconUsers,
              color: "text-primary",
              bg: "bg-primary/10",
              border: "border-primary/20",
            },
            {
              label: "Pending Leads",
              val: leads
                .filter((l) => l.status === "Pending")
                .length.toString(),
              icon: IconUserPlus,
              color: "text-red-500",
              bg: "bg-red-500/10",
              border: "border-red-500/20",
            },
            {
              label: "Converted Leads",
              val: leads
                .filter((l) => l.status === "Converted")
                .length.toString(),
              icon: IconUserCheck,
              color: "text-green-500",
              bg: "bg-green-500/10",
              border: "border-green-500/20",
            },
            {
              label: "Lost Leads",
              val: leads.filter((l) => l.status === "Lost").length.toString(),
              icon: IconUserSearch,
              color: "text-amber-500",
              bg: "bg-amber-100 dark:bg-amber-500/10",
              border: "border-amber-500/20",
            },
          ].map((stat, i) => (
            <div
              key={i}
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

        {/* Table Container */}
        <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl overflow-hidden shadow-sm">
          {/* Header */}
          <div className="flex items-center justify-end p-6 border-b border-white/10 dark:border-border/60 bg-background/30">
            <Button
              onClick={() => setIsLeadModalOpen(true)}
              className="h-10 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-medium uppercase tracking-wider gap-2 px-5 shadow-lg shadow-primary/20 transition-all"
            >
              <IconPlus size={18} /> Create New Lead
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 dark:border-border/60">
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                    Name
                  </th>
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                    Email
                  </th>
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                    Phone
                  </th>
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                    Location
                  </th>
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                    Status
                  </th>
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                    Created By
                  </th>
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                    Created On
                  </th>
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em] text-center">
                    Action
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
                        <IconRefresh className="animate-spin w-4 h-4" /> Loading
                        leads...
                      </div>
                    </td>
                  </tr>
                ) : leads.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-6 py-8 text-center text-foreground/50 text-sm"
                    >
                      No leads found. Create one to get started.
                    </td>
                  </tr>
                ) : (
                  leads.map((lead, i) => (
                    <tr
                      key={lead.id || i}
                      className="group hover:bg-primary/2 transition-all duration-300"
                    >
                      <td className="px-6 py-4">
                        <span className="text-[13px] font-normal text-foreground group-hover:text-primary transition-colors">
                          {lead.name}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[13px] font-mono text-foreground/60">
                          {lead.email}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[13px] font-mono text-foreground/60">
                        {lead.phone}
                      </td>
                      <td className="px-6 py-4 text-[13px] text-foreground/60">
                        {lead.location}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "flex items-center justify-center w-fit px-2.5 py-1 rounded-sm text-[12px] font-medium uppercase tracking-wider",
                            lead.status === "Converted"
                              ? "bg-green-500 text-white"
                              : lead.status === "Lost"
                                ? "bg-amber-500 text-white"
                                : "bg-red-500/10 text-red-500 border border-red-500/20", // Pending styling or fallback
                          )}
                        >
                          {lead.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[13px] text-foreground/60">
                        {lead.createdBy}
                      </td>
                      <td className="px-6 py-4 text-[13px] font-mono text-foreground/60">
                        {lead.createdOn}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={(e) => openDeleteModal(e, lead)}
                            className="p-1.5 rounded-lg text-red-500/70 hover:text-red-500 hover:bg-red-500/10 transition-all cursor-pointer"
                          >
                            <IconTrash size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <LeadModal
        isOpen={isLeadModalOpen}
        onClose={() => setIsLeadModalOpen(false)}
        onSubmit={handleCreateLead}
        isLoading={createMutation.isPending}
      />

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
        title="Delete Lead"
        message={`Are you sure you want to remove ${selectedLead?.name}? This action cannot be undone.`}
        confirmLabel="Delete Lead"
      />
    </DashboardLayout>
  );
}
