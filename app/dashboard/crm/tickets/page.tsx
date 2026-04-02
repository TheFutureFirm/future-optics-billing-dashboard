"use client";

import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import {
  IconTicket,
  IconClockHour4,
  IconTool,
  IconCheckbox,
  IconPlus,
  IconTrash,
  IconEye,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { TicketModal } from "@/components/crm/TicketModal";
import { toast } from "sonner";
import {
  useTickets,
  useCreateTicket,
  useDeleteTicket,
} from "@/lib/hooks/useApi";
import { useRouter } from "next/navigation";
import { IconRefresh } from "@tabler/icons-react";

export default function TicketsPage() {
  const router = useRouter();
  const { data: apiTickets, isLoading } = useTickets();
  const tickets = apiTickets || [];

  const createMutation = useCreateTicket();
  const deleteMutation = useDeleteTicket();

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);

  const openDeleteModal = (e: React.MouseEvent, ticket: any) => {
    e.stopPropagation();
    setSelectedTicket(ticket);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(selectedTicket._id);
      setIsDeleteModalOpen(false);
      toast.success("Ticket Deleted Successfully", {
        description: `Ticket ${selectedTicket?.id} has been removed.`,
      });
      setSelectedTicket(null);
    } catch {
      toast.error("Failed to delete ticket");
    }
  };

  const handleCreateTicket = async (data: any) => {
    try {
      await createMutation.mutateAsync(data);
      setIsTicketModalOpen(false);
      toast.success("Ticket Created Successfully");
    } catch {
      toast.error("Failed to create ticket");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader subtitle="Track and manage customer support requests" />

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Resolved Tickets",
              val: tickets
                .filter((t) => t.status === "Resolved")
                .length.toString(),
              icon: IconTicket,
              color: "text-primary",
              bg: "bg-primary/10",
              border: "border-primary/20",
            },
            {
              label: "Tickets In progress",
              val: tickets
                .filter((t) => t.status === "In Progress")
                .length.toString(),
              icon: IconClockHour4,
              color: "text-amber-500",
              bg: "bg-amber-500/10",
              border: "border-amber-500/20",
            },
            {
              label: "Tickets Due",
              val: tickets
                .filter((t) => t.status === "Assigned")
                .length.toString(),
              icon: IconTool,
              color: "text-teal-500",
              bg: "bg-teal-500/10",
              border: "border-teal-500/20",
            },
            {
              label: "Converted Tickets",
              val: "0",
              icon: IconCheckbox,
              color: "text-green-500",
              bg: "bg-green-500/10",
              border: "border-green-500/20",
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
          <div className="p-6 border-b border-white/10 dark:border-border/60 bg-background/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <select className="bg-background/50 border border-white/10 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer">
                <option>10</option>
                <option>25</option>
                <option>50</option>
              </select>
              <span className="text-sm text-foreground/60">
                entries per page
              </span>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <input
                type="text"
                placeholder="Search..."
                className="w-full sm:w-64 bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all font-mono"
              />
              <Button
                onClick={() => setIsTicketModalOpen(true)}
                className="h-10 shrink-0 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-medium uppercase tracking-wider gap-2 px-5 shadow-lg shadow-primary/20 transition-all"
              >
                <IconPlus size={18} /> Create New Ticket
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 dark:border-border/60">
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                    Ticket #
                  </th>
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                    Subject
                  </th>
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                    Customer
                  </th>
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                    Technician
                  </th>
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                    Due Date
                  </th>
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em] text-center">
                    Status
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
                      colSpan={7}
                      className="px-6 py-8 text-center text-foreground/50 text-sm"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <IconRefresh className="animate-spin w-4 h-4" /> Loading
                        tickets...
                      </div>
                    </td>
                  </tr>
                ) : tickets.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-8 text-center text-foreground/50 text-sm"
                    >
                      No tickets found. Create one to get started.
                    </td>
                  </tr>
                ) : (
                  tickets.map((ticket, i) => (
                    <tr
                      key={ticket.id}
                      onClick={() =>
                        router.push(`/dashboard/crm/tickets/${ticket.id}`)
                      }
                      className="group hover:bg-primary/2 transition-all duration-300 cursor-pointer"
                    >
                      <td className="px-6 py-4">
                        <span className="text-[13px] font-mono text-primary group-hover:underline transition-all">
                          #{ticket.id}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[13px] font-normal text-foreground">
                          {ticket.subject}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[13px] text-foreground/60">
                        {ticket.customer}
                      </td>
                      <td className="px-6 py-4 text-[13px] uppercase text-foreground/60">
                        {ticket.technician}
                      </td>
                      <td className="px-6 py-4 text-[13px] font-mono text-foreground/60">
                        {ticket.dueDate}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={cn(
                            "inline-flex flex-col items-center justify-center w-fit px-2.5 py-1 rounded-sm text-[12px] font-medium uppercase tracking-wider mx-auto",
                            ticket.status === "Assigned"
                              ? "bg-teal-500/10 text-teal-500"
                              : ticket.status === "In Progress"
                                ? "bg-amber-500/10 text-amber-500"
                                : "bg-green-500/10 text-green-500", // Resolved
                          )}
                        >
                          {ticket.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(
                                `/dashboard/crm/tickets/${ticket.id}`,
                              );
                            }}
                            className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-foreground/50 hover:text-foreground hover:bg-white/5 transition-all text-[11px] uppercase tracking-wider cursor-pointer font-medium"
                          >
                            <IconEye size={14} /> View
                          </button>
                          <button
                            onClick={(e) => openDeleteModal(e, ticket)}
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

            {/* Pagination Footer */}
            <div className="px-6 py-4 border-t border-white/10 dark:border-border/60 bg-background/30 text-xs text-foreground/50">
              Showing 1 to {tickets.length} of {tickets.length} entries
            </div>
          </div>
        </div>
      </div>

      <TicketModal
        isOpen={isTicketModalOpen}
        onClose={() => setIsTicketModalOpen(false)}
        onSubmit={handleCreateTicket}
        isLoading={createMutation.isPending}
      />

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
        title="Delete Ticket"
        message={`Are you sure you want to remove ticket #${selectedTicket?.id}? This action cannot be undone.`}
        confirmLabel="Delete Ticket"
      />
    </DashboardLayout>
  );
}
