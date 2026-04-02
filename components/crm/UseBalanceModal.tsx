"use client";

import React from "react";
import { Modal } from "../ui/Modal";
import { IconChevronDown } from "@tabler/icons-react";

interface UseBalanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerName: string;
  balance?: number | string;
}

export function UseBalanceModal({
  isOpen,
  onClose,
  customerName,
  balance = 0,
}: UseBalanceModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Use Balance${customerName ? ` - ${customerName}` : ""}`}
      size="sm"
    >
      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-[11px] font-normal text-foreground/45 uppercase tracking-[0.2em] ml-1">
            Payment For:
          </label>
          <div className="relative group">
            <select className="w-full bg-background/50 hover:bg-background/80 focus:bg-background border border-white/10 rounded-xl px-4 py-2 text-[14px] font-normal appearance-none focus:outline-none focus:ring-1 focus:ring-indigo-500/40 transition-all cursor-pointer">
              <option>Installation Fee</option>
              <option>Equipment Purchase</option>
              <option>Package Renewal</option>
            </select>
            <IconChevronDown
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-foreground/30 group-hover:text-foreground/60 transition-colors pointer-events-none"
              size={16}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between ml-1">
            <label className="text-[11px] font-normal text-foreground/45 uppercase tracking-[0.2em]">
              Amount
            </label>
            <span className="text-[12px] font-normal text-foreground/30 italic">
              Balance available: Ksh{" "}
              <span className="font-mono">{balance}</span>
            </span>
          </div>
          <div className="flex items-center bg-background/50 border border-white/10 rounded-xl overflow-hidden focus-within:ring-1 focus-within:ring-indigo-500/40 transition-all">
            <div className="px-4 py-3 bg-indigo-600 text-white text-sm font-normal">
              Ksh
            </div>
            <input
              type="number"
              defaultValue="1000"
              className="w-full bg-transparent px-4 py-2 text-[14px] font-mono font-normal focus:outline-none placeholder:text-foreground/20"
              placeholder="0.00"
            />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 cursor-pointer rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-foreground font-normal text-xs transition-all uppercase tracking-wide"
          >
            Cancel
          </button>
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 cursor-pointer rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-normal text-xs transition-all shadow-lg shadow-indigo-600/20 uppercase tracking-wide"
          >
            Submit
          </button>
        </div>
      </div>
    </Modal>
  );
}
