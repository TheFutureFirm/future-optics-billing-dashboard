import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/Modal";

interface EditPackageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
  packageData?: any;
}

export function EditPackageModal({ isOpen, onClose, onSubmit, isLoading, packageData }: EditPackageModalProps) {
  const [formData, setFormData] = useState({
    device: "Radius",
    planName: "",
    planPrice: "",
    planType: "PPPoE",
    sharedUsers: "1",
    planValidity: "1",
    validityUnit: "Months",
    downloadSpeed: "",
    downloadSpeedUnit: "Mbps",
    uploadSpeed: "",
    uploadSpeedUnit: "Mbps",
    dataLimit: false,
    taxPercentage: "0",
    taxType: "Inclusive",
    burstEnabled: false,
    fupEnabled: false,
  });

  useEffect(() => {
    if (packageData && isOpen) {
      // Parse the existing bandwidth string into editable values.
      const bwMatch = packageData.bandwidth?.match(/(\d+)[M|K] \/ (\d+)[M|K]/i);
      const dl = bwMatch ? bwMatch[1] : "";
      const ul = bwMatch ? bwMatch[2] : "";
      
      const priceVal = packageData.price?.replace(/[^0-9]/g, '');
      const valMatch = packageData.validity?.match(/(\d+)\s*(Days|Months|Hours|Minutes)/i);

      setFormData({
        device: packageData.type || "Radius",
        planName: packageData.name || "",
        planPrice: priceVal || "",
        planType: packageData.name?.toLowerCase() === "hotspot" ? "Hotspot" : "PPPoE",
        sharedUsers: "1",
        planValidity: valMatch ? valMatch[1] : "1",
        validityUnit: valMatch ? valMatch[2] : "Months",
        downloadSpeed: dl,
        downloadSpeedUnit: "Mbps",
        uploadSpeed: ul,
        uploadSpeedUnit: "Mbps",
        dataLimit: false,
        taxPercentage: "0",
        taxType: "Inclusive",
        burstEnabled: false,
        fupEnabled: false,
      });
    }
  }, [packageData, isOpen]);

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit package">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(formData);
        }}
        className="space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[12px] font-semibold text-foreground/80">Device<span className="text-red-500">*</span></label>
            <input
              type="text"
              value={formData.device}
              onChange={(e) => setFormData({ ...formData, device: e.target.value })}
              className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground transition-all"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-[12px] font-semibold text-foreground/80">Plan Name<span className="text-red-500">*</span></label>
            <input
              type="text"
              value={formData.planName}
              onChange={(e) => setFormData({ ...formData, planName: e.target.value })}
              className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground transition-all"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[12px] font-semibold text-foreground/80">Plan Price<span className="text-red-500">*</span></label>
            <input
              type="number"
              value={formData.planPrice}
              onChange={(e) => setFormData({ ...formData, planPrice: e.target.value })}
              className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground transition-all"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-[12px] font-semibold text-foreground/80">Plan Type<span className="text-red-500">*</span></label>
            <select
              value={formData.planType}
              onChange={(e) => setFormData({ ...formData, planType: e.target.value })}
              className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground transition-all appearance-none"
              required
            >
              <option value="PPPoE">PPPoE</option>
              <option value="Hotspot">Hotspot</option>
            </select>
          </div>

          <div className="space-y-1 md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[12px] font-semibold text-foreground/80">Shared Users<span className="text-red-500">*</span></label>
              <input
                type="number"
                value={formData.sharedUsers}
                onChange={(e) => setFormData({ ...formData, sharedUsers: e.target.value })}
                className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground transition-all"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[12px] font-semibold text-foreground/80">Plan Validity<span className="text-red-500">*</span></label>
              <input
                type="number"
                value={formData.planValidity}
                onChange={(e) => setFormData({ ...formData, planValidity: e.target.value })}
                className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground transition-all"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[12px] font-semibold text-foreground/80">Validity Unit<span className="text-red-500">*</span></label>
              <select
                value={formData.validityUnit}
                onChange={(e) => setFormData({ ...formData, validityUnit: e.target.value })}
                className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground transition-all appearance-none"
                required
              >
                <option value="Minutes">Minutes</option>
                <option value="Hours">Hours</option>
                <option value="Days">Days</option>
                <option value="Months">Months</option>
              </select>
            </div>
          </div>

          <div className="space-y-1 md:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="text-[12px] font-semibold text-foreground/80">Download Speed<span className="text-red-500">*</span></label>
              <input
                type="number"
                value={formData.downloadSpeed}
                onChange={(e) => setFormData({ ...formData, downloadSpeed: e.target.value })}
                className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground transition-all"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[12px] font-semibold text-foreground/80">Speed Unit<span className="text-red-500">*</span></label>
              <select
                value={formData.downloadSpeedUnit}
                onChange={(e) => setFormData({ ...formData, downloadSpeedUnit: e.target.value })}
                className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground transition-all appearance-none"
              >
                <option value="Kbps">Kbps</option>
                <option value="Mbps">Mbps</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[12px] font-semibold text-foreground/80">Upload Speed<span className="text-red-500">*</span></label>
              <input
                type="number"
                value={formData.uploadSpeed}
                onChange={(e) => setFormData({ ...formData, uploadSpeed: e.target.value })}
                className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground transition-all"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[12px] font-semibold text-foreground/80">Speed Unit<span className="text-red-500">*</span></label>
              <select
                value={formData.uploadSpeedUnit}
                onChange={(e) => setFormData({ ...formData, uploadSpeedUnit: e.target.value })}
                className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground transition-all appearance-none"
              >
                <option value="Kbps">Kbps</option>
                <option value="Mbps">Mbps</option>
              </select>
            </div>
          </div>

          <div className="md:col-span-2 pt-2 pb-2">
            <div className="flex items-center justify-between border-b border-border/60 pb-4">
              <span className="text-[13px] text-foreground/80">Data Limit</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={formData.dataLimit} onChange={(e) => setFormData({...formData, dataLimit: e.target.checked})} />
                <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[12px] font-semibold text-foreground/80">Tax Percentage (Optional)</label>
            <input
              type="number"
              value={formData.taxPercentage}
              onChange={(e) => setFormData({ ...formData, taxPercentage: e.target.value })}
              className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground transition-all"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[12px] font-semibold text-foreground/80">Tax Type (Optional)</label>
            <select
              value={formData.taxType}
              onChange={(e) => setFormData({ ...formData, taxType: e.target.value })}
              className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground transition-all appearance-none"
            >
              <option value="Inclusive">Inclusive</option>
              <option value="Exclusive">Exclusive</option>
            </select>
          </div>

          <div className="md:col-span-2 grid grid-cols-2 gap-4 mt-2">
            <div className="flex items-center justify-between bg-background/30 px-4 py-3 rounded-lg border border-border/60">
              <span className="text-[12px] text-foreground/80">Burst is enable(on/off)</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={formData.burstEnabled} onChange={(e) => setFormData({...formData, burstEnabled: e.target.checked})} />
                <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
            <div className="flex items-center justify-between bg-background/30 px-4 py-3 rounded-lg border border-border/60">
              <span className="text-[12px] text-foreground/80">Enable FUP(on/off)</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={formData.fupEnabled} onChange={(e) => setFormData({...formData, fupEnabled: e.target.checked})} />
                <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-6 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 rounded-lg text-sm font-semibold text-foreground bg-white/10 hover:bg-white/15 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="px-8 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-600 transition-colors shadow-lg shadow-indigo-500/20 disabled:opacity-50"
          >
            {isLoading ? "Updating..." : "Update"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
