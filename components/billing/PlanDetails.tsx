"use client";

import React from "react";
import { IconAlertTriangle } from "@tabler/icons-react";

export default function PlanDetails() {
  return (
    <div className="bg-card rounded-lg border border-border overflow-hidden shadow-sm">
      <div className="p-6">
        <h2 className="text-xl font-normal mb-6">Current Plan</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left Side: Plan Info */}
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-medium mb-1">
                Your Current Plan is Basic
              </h3>
              <p className="text-sm opacity-70">A simple start for everyone</p>
            </div>

            <div>
              <h3 className="text-base font-medium mb-1">
                Active until <span className="font-mono">Dec 09, 2021</span>
              </h3>
              <p className="text-sm opacity-70">
                We will send you a notification upon Subscription expiration
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl font-medium font-mono">
                  $199 Per Month
                </span>
                <span className="bg-primary/10 text-primary text-xs font-normal px-2 py-0.5 rounded uppercase">
                  Popular
                </span>
              </div>
              <p className="text-sm opacity-70">
                Standard plan for small to medium businesses
              </p>
            </div>
          </div>

          {/* Right Side: Alert and Progress */}
          <div className="space-y-6">
            <div className="bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 p-4 rounded-lg flex gap-3 border border-amber-200 dark:border-amber-900/50">
              <IconAlertTriangle className="w-5 h-5 shrink-0" />
              <div>
                <h4 className="text-sm font-medium mb-1">
                  We need your attention!
                </h4>
                <p className="text-xs">Your plan requires update</p>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-normal">Days</span>
                <span className="text-sm font-mono-nums font-normal">
                  12 of 30 Days
                </span>
              </div>
              <div className="h-2 w-full bg-secondary/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: "40%" }}
                />
              </div>
              <p className="text-xs mt-2 opacity-70">
                <span className="font-mono">18</span> days remaining until your
                plan requires update
              </p>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="mt-8 flex flex-wrap gap-2">
          <button className="bg-primary hover:bg-primary-hover text-white px-5 py-2 rounded-md text-sm font-normal uppercase tracking-wide transition-colors shadow-sm shadow-primary/20">
            Upgrade Plan
          </button>
          <button className="bg-red-50 hover:bg-red-100 text-red-500 px-5 py-2 rounded-md text-sm font-normal uppercase tracking-wide border border-red-200 transition-colors dark:bg-red-950/20 dark:hover:bg-red-950/30 dark:border-red-900/50">
            Cancel Subscription
          </button>
        </div>
      </div>
    </div>
  );
}
