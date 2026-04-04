"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";

interface VoucherModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

export function VoucherModal({ isOpen, onClose, onSubmit, isLoading }: VoucherModalProps) {
  const [formData, setFormData] = useState({
    codeType: "Auto Generate",
    numberOfVouchers: "",
    numberOfDevices: "1",
    package: "Koboleh",
    compensation: false
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const value = e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value;
    setFormData(prev => ({ ...prev, [e.target.name]: value }));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Package" size="sm">
      <form onSubmit={handleSubmit} className="space-y-5">
        
        {/* Code Type */}
        <div className="space-y-2">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Code Type <span className="text-red-500">*</span></label>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="radio" 
                name="codeType" 
                value="Manual" 
                checked={formData.codeType === "Manual"}
                onChange={handleChange}
                className="w-4 h-4 text-primary focus:ring-primary/40 bg-background/50 border-white/10"
              />
              <span className="text-[13px] text-foreground/80">Manual</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="radio" 
                name="codeType" 
                value="Auto Generate" 
                checked={formData.codeType === "Auto Generate"}
                onChange={handleChange}
                className="w-4 h-4 text-primary focus:ring-primary/40 bg-background/50 border-white/10"
              />
              <span className="text-[13px] text-foreground/80">Auto Generate</span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Number of Vouchers <span className="text-red-500">*</span></label>
            <input 
              type="number" 
              name="numberOfVouchers"
              placeholder="Enter Number of Vouchers"
              required
              value={formData.numberOfVouchers}
              onChange={handleChange}
              className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all font-mono"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Number of Devices <span className="text-red-500">*</span></label>
            <input 
              type="number" 
              name="numberOfDevices"
              min="1"
              required
              value={formData.numberOfDevices}
              onChange={handleChange}
              className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all font-mono"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Select Package <span className="text-red-500">*</span></label>
          <select 
            name="package"
            value={formData.package}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all appearance-none cursor-pointer"
          >
            <option value="Koboleh">Koboleh</option>
            <option value="1HR">1HR</option>
            <option value="3hrs">3hrs</option>
            <option value="12HRS">12HRS</option>
            <option value="1 week">1 week</option>
          </select>
        </div>

        <div className="flex items-center justify-between pt-2">
          <label className="text-[13px] font-semibold text-foreground/80">Compensation</label>
          <label className="relative inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              name="compensation"
              checked={formData.compensation}
              onChange={handleChange}
              className="sr-only peer" 
            />
            <div className="w-9 h-5 bg-background/50 border border-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
          </label>
        </div>

        <div className="pt-6 flex justify-center gap-3">
          <Button type="button" variant="outline" onClick={onClose} className="px-6 rounded-xl border-white/10 hover:bg-white/5">
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading} className="px-6 rounded-xl bg-primary hover:bg-primary-hover text-white">
            {isLoading ? "Creating..." : "Create"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
