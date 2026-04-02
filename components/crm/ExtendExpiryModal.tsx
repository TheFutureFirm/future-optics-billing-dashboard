"use client";

import React, { useState } from "react";
import { Modal } from "../ui/Modal";
import { IconChevronLeft, IconChevronRight, IconChevronDown } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

interface ExtendExpiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerName: string;
}

export function ExtendExpiryModal({ isOpen, onClose, customerName }: ExtendExpiryModalProps) {
  const [selectedDate, setSelectedDate] = useState(23);
  const [time, setTime] = useState({ hour: "12", minute: "00" });

  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const prevMonthDays = [29, 30, 31];
  const nextMonthDays = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Extend Expiry Date"
      size="sm"
    >
      <div className="space-y-6">
        {/* Calendar Picker */}
        <div className="bg-background/40 rounded-2xl border border-border/60 p-4 space-y-4">
          <div className="flex items-center justify-between px-2">
            <button className="p-1.5 rounded-lg hover:bg-white/5 text-foreground/40 transition-colors">
              <IconChevronLeft size={18} />
            </button>
            <div className="flex items-center gap-2">
               <button className="text-sm font-medium text-foreground/80 hover:text-foreground">March</button>
               <IconChevronDown size={14} className="text-foreground/30" />
               <button className="text-sm font-medium text-foreground/80 hover:text-foreground ml-2">2026</button>
            </div>
            <button className="p-1.5 rounded-lg hover:bg-white/5 text-foreground/40 transition-colors">
              <IconChevronRight size={18} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
              <div key={day} className="text-[12px] font-medium text-foreground/30 uppercase text-center py-2">
                {day}
              </div>
            ))}
            {prevMonthDays.map(d => (
              <div key={`p-${d}`} className="aspect-square flex items-center justify-center text-xs font-normal text-foreground/20 italic">
                {d}
              </div>
            ))}
            {days.map(d => (
              <button
                key={d}
                onClick={() => setSelectedDate(d)}
                className={cn(
                  "aspect-square flex items-center justify-center text-xs font-medium rounded-full transition-all",
                  selectedDate === d 
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30" 
                    : "text-foreground/80 hover:bg-white/5"
                )}
              >
                {d}
              </button>
            ))}
            {nextMonthDays.map(d => (
              <div key={`n-${d}`} className="aspect-square flex items-center justify-center text-xs font-normal text-foreground/20">
                {d}
              </div>
            ))}
          </div>
        </div>

        {/* Time Picker */}
        <div className="flex flex-col items-center gap-4 pt-2">
          <div className="h-px w-full bg-white/5" />
          <div className="flex items-center gap-6">
             <div className="flex flex-col items-center gap-1">
               <input 
                 type="text" 
                 value={time.hour} 
                 onChange={(e) => setTime({...time, hour: e.target.value})}
                 className="w-12 text-center bg-transparent text-xl font-mono font-medium focus:outline-none"
               />
             </div>
             <span className="text-xl font-mono text-foreground/30">:</span>
             <div className="flex flex-col items-center gap-1">
               <input 
                 type="text" 
                 value={time.minute} 
                 onChange={(e) => setTime({...time, minute: e.target.value})}
                 className="w-12 text-center bg-transparent text-xl font-mono font-medium focus:outline-none"
               />
             </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs transition-all shadow-lg shadow-indigo-600/20 uppercase tracking-[0.2em] mt-4"
        >
          Extend
        </button>
      </div>
    </Modal>
  );
}
