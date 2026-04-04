"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";

interface AddExtraClientsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

export function AddExtraClientsModal({ isOpen, onClose, onSubmit, isLoading }: AddExtraClientsModalProps) {
  const [clients, setClients] = useState("1");
  const [mpesaNumber, setMpesaNumber] = useState("");
  const [calculatedCost, setCalculatedCost] = useState("0");

  const handleCalculate = () => {
    setCalculatedCost((parseInt(clients || "0") * 150).toLocaleString());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ clients, mpesaNumber, totalCost: calculatedCost });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Extra Clients" size="sm">
      <form onSubmit={handleSubmit} className="space-y-5">
        
        <div className="text-sm font-semibold text-foreground/80">
          Current Plan: <span className="font-semibold text-foreground">Annual unlimited</span>
        </div>

        <div className="space-y-1.5 flex flex-col">
          <label className="text-[12px] font-semibold text-foreground/80">Number of Additional Clients</label>
          <div className="flex gap-2">
            <input 
              type="number"
              min="1"
              required
              value={clients}
              onChange={(e) => setClients(e.target.value)}
              className="flex-1 bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground font-mono"
            />
            <Button type="button" onClick={handleCalculate} className="bg-primary hover:bg-primary-hover text-white rounded-xl px-5 shadow-sm shadow-primary/20 cursor-pointer">
              Calculate
            </Button>
          </div>
        </div>

        <div className="flex justify-between items-center text-[11px] text-foreground/50 border-b border-border/60 pb-4">
           <span>Cost per additional client per day: <b className="text-foreground/70">KES 1.50</b></span>
           <span>Remaining days in your plan: <b className="text-foreground/70">days</b></span>
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-semibold text-foreground/80">Total Cost for Additional Clients:</label>
          <div className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-[14px] text-foreground font-mono font-semibold">
            KES {calculatedCost}
          </div>
        </div>

        <div className="space-y-1.5 pt-2 border-t border-border/60 mt-4">
          <label className="text-[12px] font-semibold text-foreground/80">Mpesa Phone Number <span className="text-red-500">*</span></label>
          <input 
            type="tel"
            required
            placeholder="0700000000"
            value={mpesaNumber}
            onChange={(e) => setMpesaNumber(e.target.value)}
            className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-[14px] focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground font-mono"
          />
          <p className="text-[12px] text-foreground/50">Enter phone number in format: 07XXXXXXXX</p>
        </div>

        <div className="pt-2 flex flex-col gap-2">
          <Button type="button" variant="outline" onClick={onClose} className="w-full h-11 rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-foreground/80 cursor-pointer">
            Close
          </Button>
          <Button type="submit" disabled={isLoading} className="w-full h-11 rounded-xl bg-primary hover:bg-primary-hover text-white cursor-pointer shadow-lg shadow-primary/20">
            {isLoading ? "Processing..." : "Proceed to Payment"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
