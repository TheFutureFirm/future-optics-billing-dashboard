"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";

interface PackageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

export function PackageModal({ isOpen, onClose, onSubmit, isLoading }: PackageModalProps) {
  const [formData, setFormData] = useState({
    device: "Radius",
    planName: "",
    planPrice: "",
    planType: "PPPoE",
    sharedUsers: "",
    planValidity: "",
    validityUnit: "Minutes",
    downloadSpeed: "",
    downloadSpeedUnit: "Kbps",
    uploadSpeed: "",
    uploadSpeedUnit: "Kbps",
    taxPercentage: "",
    taxType: "Inclusive",
    dataLimit: false,
    burstEnable: false,
    enableFup: false
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const Toggle = ({ name, label, checked }: { name: string, label: string, checked: boolean }) => (
    <div className="flex items-center justify-between py-2 border-b border-border/60 last:border-0">
      <span className="text-[12px] font-semibold text-foreground/80">{label}</span>
      <label className="relative inline-flex items-center cursor-pointer">
        <input type="checkbox" name={name} checked={checked} onChange={handleChange} className="sr-only peer" />
        <div className="w-9 h-5 bg-background/50 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary border border-white/10"></div>
      </label>
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Package" size="md">
      <form onSubmit={handleSubmit} className="space-y-5">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Device <span className="text-red-500">*</span></label>
            <select 
              name="device"
              required
              value={formData.device}
              onChange={handleChange}
              className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer"
            >
              <option value="Radius">Radius</option>
              <option value="Local">Local</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Plan Name <span className="text-red-500">*</span></label>
            <input 
              name="planName"
              required
              placeholder="Enter Plan Name"
              value={formData.planName}
              onChange={handleChange}
              className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Plan Price <span className="text-red-500">*</span></label>
            <input 
              name="planPrice"
              type="number"
              required
              placeholder="Enter Plan Price"
              value={formData.planPrice}
              onChange={handleChange}
              className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground font-mono"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Plan Type <span className="text-red-500">*</span></label>
            <select 
              name="planType"
              required
              value={formData.planType}
              onChange={handleChange}
              className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer"
            >
              <option value="PPPoE">PPPoE</option>
              <option value="Hotspot">Hotspot</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Shared Users <span className="text-red-500">*</span></label>
            <input 
              name="sharedUsers"
              type="number"
              required
              placeholder="Enter Shared Users"
              value={formData.sharedUsers}
              onChange={handleChange}
              className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground font-mono"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Plan Validity <span className="text-red-500">*</span></label>
              <input 
                name="planValidity"
                type="number"
                required
                placeholder="Validity"
                value={formData.planValidity}
                onChange={handleChange}
                className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Validity Unit <span className="text-red-500">*</span></label>
              <select 
                name="validityUnit"
                required
                value={formData.validityUnit}
                onChange={handleChange}
                className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer"
              >
                <option value="Minutes">Minutes</option>
                <option value="Hours">Hours</option>
                <option value="Days">Days</option>
                <option value="Months">Months</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Download Speed <span className="text-red-500">*</span></label>
              <input 
                name="downloadSpeed"
                type="number"
                required
                placeholder="Download Spe..."
                value={formData.downloadSpeed}
                onChange={handleChange}
                className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Speed Unit <span className="text-red-500">*</span></label>
              <select 
                name="downloadSpeedUnit"
                required
                value={formData.downloadSpeedUnit}
                onChange={handleChange}
                className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer"
              >
                <option value="Kbps">Kbps</option>
                <option value="Mbps">Mbps</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Upload Speed <span className="text-red-500">*</span></label>
              <input 
                name="uploadSpeed"
                type="number"
                required
                placeholder="Upload Spee..."
                value={formData.uploadSpeed}
                onChange={handleChange}
                className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Speed Unit <span className="text-red-500">*</span></label>
              <select 
                name="uploadSpeedUnit"
                required
                value={formData.uploadSpeedUnit}
                onChange={handleChange}
                className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer"
              >
                <option value="Kbps">Kbps</option>
                <option value="Mbps">Mbps</option>
              </select>
            </div>
          </div>
          
        </div>

        <div className="bg-background/30 rounded-xl p-4 border border-border/60 space-y-1 mt-4">
          <Toggle name="dataLimit" label="Data Limit" checked={formData.dataLimit} />
          
          <div className="grid grid-cols-2 gap-4 pt-3 pb-1 border-b border-border/60">
            <div className="space-y-1.5">
              <label className="text-[12px] font-semibold text-foreground/80">Tax Percentage (Optional)</label>
              <input 
                name="taxPercentage"
                placeholder="16% VAT"
                value={formData.taxPercentage}
                onChange={handleChange}
                className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[12px] font-semibold text-foreground/80">Tax Type (Optional)</label>
              <select 
                name="taxType"
                value={formData.taxType}
                onChange={handleChange}
                className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer"
              >
                <option value="Inclusive">Inclusive</option>
                <option value="Exclusive">Exclusive</option>
              </select>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 pt-2">
            <Toggle name="burstEnable" label="Burst is enable(on/off)" checked={formData.burstEnable} />
            <Toggle name="enableFup" label="Enable FUP(on/off)" checked={formData.enableFup} />
          </div>
        </div>

        <div className="pt-4 flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose} className="px-6 rounded-xl border-white/10 hover:bg-white/5 cursor-pointer">
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading} className="px-6 rounded-xl bg-primary hover:bg-primary-hover text-white cursor-pointer shadow-lg shadow-primary/20">
            {isLoading ? "Saving..." : "Create"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
