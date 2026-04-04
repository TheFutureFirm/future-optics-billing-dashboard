"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";

interface SendBulkSMSModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

export function SendBulkSMSModal({ isOpen, onClose, onSubmit, isLoading }: SendBulkSMSModalProps) {
  const [formData, setFormData] = useState({
    sendVia: "SMS",
    customerService: "All Customers",
    selectSite: "All Sites",
    customerType: "All Customers",
    messageType: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Send Bulk SMS" size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        
        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Send Via <span className="text-red-500">*</span></label>
          <select 
            name="sendVia"
            required
            value={formData.sendVia}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer"
          >
            <option value="SMS">SMS</option>
            <option value="WhatsApp">WhatsApp</option>
            <option value="Email">Email</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Customer Service <span className="text-red-500">*</span></label>
          <select 
            name="customerService"
            required
            value={formData.customerService}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer"
          >
            <option value="All Customers">All Customers</option>
            <option value="Active Subscriptions">Active Subscriptions</option>
            <option value="Expired Subscriptions">Expired Subscriptions</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Select Site <span className="text-red-500">*</span></label>
          <select 
            name="selectSite"
            required
            value={formData.selectSite}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer"
          >
            <option value="All Sites">All Sites</option>
            <option value="Site A">Site A</option>
            <option value="Site B">Site B</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Customer Type <span className="text-red-500">*</span></label>
          <select 
            name="customerType"
            required
            value={formData.customerType}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer"
          >
            <option value="All Customers">All Customers</option>
            <option value="Residential">Residential</option>
            <option value="Commercial">Commercial</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Message Type</label>
          <select 
            name="messageType"
            value={formData.messageType}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer"
          >
            <option value="" disabled>Select message type</option>
            <option value="Promotional">Promotional</option>
            <option value="Alert">Alert / Outage</option>
            <option value="Billing">Billing Reminder</option>
          </select>
        </div>

        <div className="pt-4 flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose} className="px-6 rounded-xl border-white/10 hover:bg-white/5">
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading} className="px-6 rounded-xl bg-primary hover:bg-primary-hover text-white">
            {isLoading ? "Sending..." : "Send"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
