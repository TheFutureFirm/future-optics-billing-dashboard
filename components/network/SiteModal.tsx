"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";

interface SiteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

export function SiteModal({ isOpen, onClose, onSubmit, isLoading }: SiteModalProps) {
  const [formData, setFormData] = useState({
    siteName: "",
    ipAddress: "",
    secret: "",
    type: "Radius",
    status: "Online"
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Gateway Site" size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        
        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Site Name <span className="text-red-500">*</span></label>
          <input 
            name="siteName"
            required
            placeholder="e.g. Main CBD Router"
            value={formData.siteName}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">IP Address <span className="text-red-500">*</span></label>
          <input 
            name="ipAddress"
            required
            pattern="^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$"
            placeholder="192.168.1.1"
            value={formData.ipAddress}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground font-mono"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Radius Secret <span className="text-red-500">*</span></label>
          <input 
            name="secret"
            required
            placeholder="Secure PSK"
            value={formData.secret}
            onChange={handleChange}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground font-mono"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Connection Type</label>
            <select 
              name="type"
              required
              value={formData.type}
              onChange={handleChange}
              className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer text-foreground"
            >
              <option value="Radius">Radius</option>
              <option value="Local">Local Auth</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-[12px] font-semibold text-foreground/80 flex gap-1">Initial Status</label>
            <select 
              name="status"
              required
              value={formData.status}
              onChange={handleChange}
              className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 appearance-none cursor-pointer text-foreground"
            >
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
            </select>
          </div>
        </div>

        <div className="pt-4 flex justify-end gap-3 border-t border-border/60 mt-6">
          <Button type="button" variant="outline" onClick={onClose} className="px-6 rounded-xl border-white/10 hover:bg-white/5 cursor-pointer">
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading} className="px-6 rounded-xl bg-primary hover:bg-primary-hover text-white cursor-pointer shadow-lg shadow-primary/20">
            {isLoading ? "Provisioning..." : "Create Site"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
