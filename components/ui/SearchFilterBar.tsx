"use client";

import { motion } from "framer-motion";
import { IconSearch } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

interface TabOption {
  id: string;
  label: string;
}

interface SearchFilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  placeholder?: string;
  tabs: TabOption[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  rightElement?: React.ReactNode;
  className?: string;
  sticky?: boolean;
}

export function SearchFilterBar({
  searchQuery,
  onSearchChange,
  placeholder = "Search...",
  tabs,
  activeTab,
  onTabChange,
  rightElement,
  className,
  sticky = false,
}: SearchFilterBarProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className={cn("z-30 mb-6 md:mb-8", sticky && "sticky top-20", className)}
    >
      <div className="flex flex-col md:flex-row gap-3 p-1.5 md:p-2 bg-card/80 backdrop-blur-xl border border-white/10 shadow-lg rounded-2xl">
        {/* Search Input */}
        <div className="relative flex-1">
          <IconSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" />
          <input
            type="text"
            placeholder={placeholder}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-background/50 hover:bg-background/80 focus:bg-background text-sm font-medium text-foreground rounded-xl border-none outline-none ring-1 ring-white/10 focus:ring-primary/40 transition-all placeholder:text-foreground/30"
          />
        </div>

        {/* Tabs & Optional Right Element */}
        <div className="flex flex-col sm:flex-row gap-2 md:gap-3 items-center w-full md:w-auto">
          <div className="flex gap-1 overflow-x-auto no-scrollbar py-0.5 md:py-0 px-1 w-full sm:w-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  "relative px-4 cursor-pointer py-2 rounded-xl text-sm font-medium transition-all capitalize whitespace-nowrap select-none",
                  activeTab === tab.id
                    ? "text-white"
                    : "text-foreground/60 hover:text-foreground hover:bg-white/5",
                )}
              >
                <span className="relative z-10">{tab.label}</span>
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeFilter"
                    className="absolute inset-0 rounded-xl bg-primary shadow-sm"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </button>
            ))}
          </div>

          {rightElement && (
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              {rightElement}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
