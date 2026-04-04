"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";
import { IconUpload } from "@tabler/icons-react";

interface TicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

export function TicketModal({ isOpen, onClose, onSubmit, isLoading }: TicketModalProps) {
  const [formData, setFormData] = useState({
    customer: "",
    technician: "",
    dueDate: "",
    dueTime: "",
    subject: "",
    description: "",
    notes: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Ticket" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Customer <span className="text-red-500">*</span></label>
            <select 
              name="customer"
              required
              value={formData.customer}
              onChange={handleChange}
              className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all cursor-pointer appearance-none"
            >
              <option value="" disabled>Select a customer</option>
              <option value="Owen faoult">Owen faoult</option>
              <option value="John Doe">John Doe</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Assign Technician <span className="text-red-500">*</span></label>
            <select 
              name="technician"
              required
              value={formData.technician}
              onChange={handleChange}
              className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all cursor-pointer appearance-none"
            >
              <option value="" disabled>Select a tech</option>
              <option value="FUTURE OPTICS">FUTURE OPTICS</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Due Date</label>
            <input 
              type="date" 
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all font-mono"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Due Time <span className="text-red-500">*</span></label>
            <input 
              type="time" 
              name="dueTime"
              required
              value={formData.dueTime}
              onChange={handleChange}
              className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all font-mono"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Ticket Subject <span className="text-red-500">*</span></label>
          <input 
            type="text" 
            name="subject"
            required
            value={formData.subject}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Ticket Description</label>
          <textarea 
            name="description"
            rows={2}
            value={formData.description}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Ticket Notes</label>
          <textarea 
            name="notes"
            rows={2}
            value={formData.notes}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all resize-none"
          />
        </div>

        <div className="space-y-1.5 pb-2">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Attachments</label>
          <div className="w-full border border-dashed border-white/20 bg-background/30 rounded-xl px-4 py-6 flex flex-col items-center justify-center cursor-pointer hover:bg-background/50 transition-colors">
            <div className="p-2 bg-primary/10 text-primary rounded-lg mb-2">
              <IconUpload size={20} />
            </div>
            <p className="text-xs font-semibold">Click to upload <span className="font-medium opacity-60">your file here</span></p>
          </div>
        </div>

        <div className="pt-2 flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose} className="px-6 rounded-xl border-white/10 hover:bg-white/5 as-child">
            <span className="text-sm font-semibold">Close</span>
          </Button>
          <Button type="submit" disabled={isLoading} className="px-6 rounded-xl bg-primary hover:bg-primary-hover text-white">
            {isLoading ? "Creating..." : "Create Ticket"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
