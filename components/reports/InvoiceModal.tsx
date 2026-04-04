"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

export function InvoiceModal({ isOpen, onClose, onSubmit, isLoading }: InvoiceModalProps) {
  const [formData, setFormData] = useState({
    customer: "",
    issueDate: "",
    dueDate: "",
    amount: "",
    status: "Unpaid"
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Invoice" size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        
        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Customer <span className="text-red-500">*</span></label>
          <select 
            name="customer"
            required
            value={formData.customer}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer"
          >
            <option value="" disabled>Select Customer</option>
            <option value="John Doe">John Doe</option>
            <option value="Jane Smith">Jane Smith</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Issue Date <span className="text-red-500">*</span></label>
            <input 
              name="issueDate"
              type="date"
              required
              value={formData.issueDate}
              onChange={handleChange}
              className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 font-mono"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Due Date <span className="text-red-500">*</span></label>
            <input 
              name="dueDate"
              type="date"
              required
              value={formData.dueDate}
              onChange={handleChange}
              className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 font-mono"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Amount (Ksh) <span className="text-red-500">*</span></label>
          <input 
            name="amount"
            type="number"
            required
            min="0"
            step="0.01"
            value={formData.amount}
            onChange={handleChange}
            placeholder="0.00"
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 font-mono"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80">Status</label>
          <select 
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer"
          >
            <option value="Unpaid">Unpaid</option>
            <option value="Paid">Paid</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>

        <div className="pt-4 flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose} className="px-6 rounded-xl border-white/10 hover:bg-white/5 cursor-pointer">
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading} className="px-6 rounded-xl bg-primary hover:bg-primary-hover text-white cursor-pointer">
            {isLoading ? "Saving..." : "Create Invoice"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
