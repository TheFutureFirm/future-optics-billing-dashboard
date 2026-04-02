"use client";

import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { Button } from "@/components/ui/button";
import { IconArrowLeft, IconEdit } from "@tabler/icons-react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { IconLoader2 } from "@tabler/icons-react";

export default function TicketDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [ticket, setTicket] = useState<any>(null);
  const [updateStatus, setUpdateStatus] = useState("");
  const [updateNotes, setUpdateNotes] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/v1/tickets/${params.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setTicket(data.data);
          setUpdateStatus(data.data.status || "Assigned");
        } else {
          toast.error("Ticket not found");
        }
        setIsLoading(false);
      })
      .catch(() => {
        toast.error("Failed to load ticket");
        setIsLoading(false);
      });
  }, [params.id]);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex bg-card rounded-2xl border border-border/60 items-center justify-center min-h-[500px] text-foreground/50">
          <IconLoader2 className="animate-spin mr-2" /> Loading ticket
          details...
        </div>
      </DashboardLayout>
    );
  }

  if (!ticket) return null;

  const handleUpdate = () => {
    setIsUpdating(true);
    setTimeout(() => {
      setTicket({ ...ticket, status: updateStatus });
      setUpdateNotes("");
      setIsUpdating(false);
      toast.success("Ticket Status Updated", {
        description: `Ticket #${ticket.id} status changed to ${updateStatus}.`,
      });
    }, 1000);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header line with title on the left and actions on the right */}
        <div className="flex items-center justify-between bg-card border border-white/10 dark:border-border/60 rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-medium tracking-wide text-foreground">
            Installation Ticket Details
          </h2>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => router.push("/dashboard/crm/tickets")}
              className="h-9 px-4 rounded-xl border-white/10 hover:bg-white/5 text-xs uppercase tracking-wider gap-2 flex"
            >
              <IconArrowLeft size={16} /> Back to List
            </Button>
            <Button className="h-9 px-4 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs uppercase tracking-wider gap-2 flex">
              <IconEdit size={16} /> Edit
            </Button>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Ticket Information */}
          <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
            <h3 className="text-[12px] font-medium text-foreground/40 uppercase tracking-[0.2em] border-b border-border/60 pb-3">
              Ticket Information
            </h3>
            <div className="space-y-3 pt-1">
              <p className="text-sm">
                <span className="font-medium text-foreground/80">Subject:</span>{" "}
                {ticket.subject}
              </p>
              <p className="text-sm flex items-center gap-2">
                <span className="font-medium text-foreground/80">Status:</span>
                <span
                  className={cn(
                    "px-2 py-0.5 rounded text-[12px] font-medium uppercase tracking-wider",
                    ticket.status === "Assigned"
                      ? "bg-teal-500/10 text-teal-500"
                      : ticket.status === "In Progress"
                        ? "bg-amber-500/10 text-amber-500"
                        : "bg-green-500/10 text-green-500",
                  )}
                >
                  {ticket.status}
                </span>
              </p>
              <p className="text-sm">
                <span className="font-medium text-foreground/80">Created:</span>{" "}
                <span className="font-mono text-foreground/70">
                  {ticket.createdOn}
                </span>
              </p>
              <p className="text-sm">
                <span className="font-medium text-foreground/80">
                  Installation Date:
                </span>{" "}
                <span className="font-mono text-foreground/70">
                  {ticket.dueDate}
                </span>
              </p>
              <div>
                <span className="font-medium text-foreground/80 text-sm">
                  Description:
                </span>
                <div className="mt-2 bg-background/50 border border-border/60 rounded-xl p-4 text-sm text-foreground/70 min-h-[80px]">
                  {ticket.description}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            {/* Lead / Customer Info */}
            <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
              <h3 className="text-[12px] font-medium text-foreground/40 uppercase tracking-[0.2em] border-b border-border/60 pb-3">
                Lead Information
              </h3>
              <div className="space-y-3 pt-1">
                <p className="text-sm">
                  <span className="font-medium text-foreground/80">Name:</span>{" "}
                  {ticket.customer}
                </p>
                <p className="text-sm">
                  <span className="font-medium text-foreground/80">Email:</span>{" "}
                  <span className="font-mono text-foreground/70">
                    {ticket.email}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-medium text-foreground/80">Phone:</span>{" "}
                  <span className="font-mono text-foreground/70">
                    {ticket.phone}
                  </span>
                </p>
              </div>
            </div>

            {/* Assignment Details */}
            <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
              <h3 className="text-[12px] font-medium text-foreground/40 uppercase tracking-[0.2em] border-b border-border/60 pb-3">
                Assignment Details
              </h3>
              <div className="space-y-3 pt-1">
                <p className="text-sm">
                  <span className="font-medium text-foreground/80">
                    Assigned To:
                  </span>{" "}
                  {ticket.technician}
                </p>
                <p className="text-sm">
                  <span className="font-medium text-foreground/80">
                    Created By:
                  </span>{" "}
                  {ticket.createdBy}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Update Status Panel */}
        <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl p-6 shadow-sm">
          <h3 className="text-[12px] font-medium text-foreground/40 uppercase tracking-[0.2em] border-b border-border/60 pb-4 mb-4">
            Update Ticket Status
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
            <div className="space-y-2 grow">
              <label className="text-[11px] font-medium text-foreground/60 uppercase tracking-wider">
                Status
              </label>
              <select
                value={updateStatus}
                onChange={(e) => setUpdateStatus(e.target.value)}
                className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer"
              >
                <option value="Assigned">Assigned</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
            <div className="space-y-2 grow">
              <label className="text-[11px] font-medium text-foreground/60 uppercase tracking-wider">
                Add Notes (Optional)
              </label>
              <input
                type="text"
                value={updateNotes}
                onChange={(e) => setUpdateNotes(e.target.value)}
                className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all font-mono"
              />
            </div>
          </div>
          <div className="pt-6">
            <Button
              onClick={handleUpdate}
              disabled={isUpdating}
              className="h-10 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-medium uppercase tracking-wider px-6 shadow-lg shadow-primary/20 transition-all"
            >
              {isUpdating ? "Updating..." : "Update Status"}
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
