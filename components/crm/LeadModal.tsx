"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";

interface LeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

export function LeadModal({ isOpen, onClose, onSubmit, isLoading }: LeadModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    createdBy: "",
    createdOn: "",
    notes: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Lead" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Lead Name <span className="text-red-500">*</span></label>
          <input 
            type="text" 
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all font-mono"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Lead Email</label>
          <input 
            type="email" 
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all font-mono"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Lead Phone <span className="text-red-500">*</span></label>
          <input 
            type="tel" 
            name="phone"
            required
            value={formData.phone}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all font-mono"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Lead Location <span className="text-red-500">*</span></label>
          <input 
            type="text" 
            name="location"
            required
            value={formData.location}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all font-mono"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Created By <span className="text-red-500">*</span></label>
          <input 
            type="text" 
            name="createdBy"
            required
            value={formData.createdBy}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all font-mono"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Created On <span className="text-red-500">*</span></label>
          <input 
            type="date" 
            name="createdOn"
            required
            value={formData.createdOn}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all font-mono"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Notes</label>
          <textarea 
            name="notes"
            rows={3}
            value={formData.notes}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all font-mono resize-none"
          />
        </div>

        <div className="pt-4 flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose} className="px-6 rounded-xl border-white/10 hover:bg-white/5">
            Close
          </Button>
          <Button type="submit" disabled={isLoading} className="px-6 rounded-xl bg-primary hover:bg-primary-hover text-white">
            {isLoading ? "Creating..." : "Create Lead"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
