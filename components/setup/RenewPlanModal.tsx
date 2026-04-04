"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";

interface RenewPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
  packageTitle?: string;
  price?: string;
}

export function RenewPlanModal({ isOpen, onClose, onSubmit, isLoading, packageTitle = "Annual unlimited Plan", price = "KES 0" }: RenewPlanModalProps) {
  const [mpesaNumber, setMpesaNumber] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ mpesaNumber, packageTitle, price });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Enter Mpesa Number" size="sm">
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Package Summary Block */}
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 space-y-2">
          <div className="flex justify-between items-center text-sm">
            <span className="text-foreground/70 font-semibold">Package:</span>
            <span className="text-primary font-semibold">{packageTitle}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-foreground/70 font-semibold">Amount:</span>
            <span className="text-foreground font-mono font-semibold">{price}</span>
          </div>
        </div>

        {/* Input Block */}
        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80">Enter M-Pesa Number <span className="text-red-500">*</span></label>
          <input 
            type="tel"
            required
            placeholder="Enter Mpesa Number"
            value={mpesaNumber}
            onChange={(e) => setMpesaNumber(e.target.value)}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground font-mono"
          />
        </div>

        <div className="pt-2 flex justify-center gap-3">
          <Button type="submit" disabled={isLoading} className="px-6 h-10 rounded-xl bg-primary hover:bg-primary-hover text-white cursor-pointer shadow-lg shadow-primary/20">
            {isLoading ? "Processing..." : "Pay Now"}
          </Button>
          <Button type="button" variant="outline" onClick={onClose} className="px-6 h-10 rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-foreground/80 cursor-pointer">
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
}
