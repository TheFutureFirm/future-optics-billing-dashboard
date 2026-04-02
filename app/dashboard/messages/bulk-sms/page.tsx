"use client";

import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { IconSend, IconClock, IconPlus } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { SendBulkSMSModal } from "@/components/messages/SendBulkSMSModal";
import { toast } from "sonner";
import { useCreateDashboardItem, useDashboardCollection } from "@/lib/hooks/useApi";

export default function BulkSMSPage() {
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const { data: entries = [], isLoading } = useDashboardCollection<any>("bulk-sms-campaigns", { limit: 200 });
  const createMutation = useCreateDashboardItem<any>("bulk-sms-campaigns");

  const handleSend = async (data: any) => {
    try {
      await createMutation.mutateAsync({ name: data.name || "Bulk Campaign", template: data.messageType || "Custom", status: "Sent", createdAt: new Date().toISOString() });
      setIsSendModalOpen(false);
      toast.success("Bulk SMS queued successfully");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to queue bulk SMS");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader subtitle="Send and track bulk SMS campaigns from live API data" />
        <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl overflow-hidden shadow-sm"><div className="flex flex-col sm:flex-row items-center justify-end gap-3 p-4 border-b border-white/10 dark:border-border/60 bg-background/30"><Button onClick={() => setIsSendModalOpen(true)} className="h-10 bg-primary hover:bg-primary-hover text-white rounded-[4px] text-xs font-medium gap-2 px-5 transition-all shadow-lg shadow-primary/20"><IconSend size={16} /> Send Bulk SMS</Button><Button className="h-10 bg-primary hover:bg-primary-hover text-white rounded-[4px] text-xs font-medium gap-2 px-5 transition-all shadow-lg shadow-primary/20"><IconClock size={16} /> Delivery Reports</Button><Button className="h-10 bg-primary hover:bg-primary-hover text-white rounded-[4px] text-xs font-medium gap-2 px-5 transition-all shadow-lg shadow-primary/20"><IconPlus size={16} /> Create SMS Template</Button></div><div className="overflow-x-auto"><table className="w-full text-left border-collapse min-w-[700px]"><thead><tr className="bg-white/5 border-b border-white/10 dark:border-border/60"><th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">Name</th><th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">Template</th><th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">Status</th></tr></thead><tbody className="divide-y divide-white/5">{isLoading ? <tr><td colSpan={3} className="px-6 py-8 text-center text-foreground/60 text-sm">Loading campaigns from the API...</td></tr> : entries.length ? entries.map((item: any) => <tr key={item._id || item.id} className="group hover:bg-primary/2 transition-all duration-300"><td className="px-6 py-4 text-[13px] font-medium text-foreground">{item.name}</td><td className="px-6 py-4 text-[13px] text-foreground/60">{item.template}</td><td className="px-6 py-4"><span className="inline-flex items-center justify-center px-2 py-0.5 rounded text-[11px] font-medium bg-green-500/10 text-green-500">{item.status}</span></td></tr>) : <tr><td colSpan={3} className="px-6 py-8 text-center text-foreground/60 text-sm">No campaigns found</td></tr>}</tbody></table></div></div>
      </div>
      <SendBulkSMSModal isOpen={isSendModalOpen} onClose={() => setIsSendModalOpen(false)} onSubmit={handleSend} isLoading={createMutation.isPending} />
    </DashboardLayout>
  );
}
