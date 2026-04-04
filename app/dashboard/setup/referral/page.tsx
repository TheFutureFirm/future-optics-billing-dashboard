"use client";

import React, { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { Button } from "@/components/ui/button";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import {
  IconCopy,
  IconCheck,
  IconShare,
  IconUsersGroup,
  IconWallet,
  IconGift,
} from "@tabler/icons-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useDashboardCollection } from "@/lib/hooks/useApi";
import { UnsupportedFeatureNotice } from "@/components/ui/UnsupportedFeatureNotice";

type ReferralEntry = {
  _id?: string;
  id?: string | number;
  name?: string;
  email?: string;
  status?: string;
  reward?: number | string;
  date?: string;
  createdAt?: string;
  paid?: boolean;
};

export default function ReferralProgramPage() {
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { data: referrals = [] } = useDashboardCollection<ReferralEntry>("referrals", {
    limit: 200,
  });
  const filteredReferrals = useMemo(
    () =>
      referrals.filter(
        (referral) =>
          !searchQuery ||
          JSON.stringify(referral)
            .toLowerCase()
            .includes(searchQuery.toLowerCase()),
      ),
    [referrals, searchQuery],
  );
  const activeReferrals = referrals.filter(
    (referral) => String(referral.status || "").toLowerCase() === "active",
  ).length;
  const earnedCommission = referrals.reduce(
    (sum: number, referral: ReferralEntry) => sum + Number(referral.reward || 0),
    0,
  );

  const handleCopy = () => {
    setCopied(true);
    toast.info("Referral link unavailable", {
      description: "Ekinpay does not currently provide a dashboard referral URL for copying.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader
          title="Referral Program"
          subtitle="Track partner invites, conversion rewards, and payout performance."
        />
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-8">
          <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl p-6 shadow-sm md:col-span-7 lg:col-span-8 flex flex-col items-center justify-center text-center relative overflow-hidden group">
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors duration-500 pointer-events-none"></div>
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-4 shrink-0 transition-transform group-hover:scale-110 duration-300 shadow-xl shadow-primary/5">
              <IconGift size={32} />
            </div>
            <h2 className="text-2xl font-normal tracking-[0.12em] text-foreground mb-2">
              Invite and Earn
            </h2>
            <p className="text-foreground/60 text-[14px] max-w-sm mb-6 leading-relaxed">
              Share your referral link and monitor earned rewards from every qualified signup.
            </p>
            <div className="flex items-center w-full max-w-md bg-background/50 border border-white/10 rounded-xl p-1 shadow-inner relative z-10">
              <input
                type="text"
                readOnly
                value="Referral link not exposed by Ekinpay"
                className="flex-1 bg-transparent px-4 text-[13px] font-mono text-foreground/80 focus:outline-none"
              />
              <Button
                onClick={handleCopy}
                disabled
                className="rounded-lg h-9 px-4 bg-primary hover:bg-primary-hover text-white transition-all shadow-md flex gap-1.5 items-center"
              >
                {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
                <span className="text-[12px] uppercase tracking-[0.18em] font-normal">
                  {copied ? "Copied" : "Copy"}
                </span>
              </Button>
            </div>
            <div className="flex items-center gap-4 mt-6">
              <Button
                variant="outline"
                disabled
                className="h-9 px-4 text-xs font-normal uppercase tracking-[0.18em] border-white/10 bg-white/5 text-foreground/80 hover:bg-white/10 transition-colors gap-2 shadow-sm"
              >
                <IconShare size={16} className="text-primary" /> Share on
                Socials
              </Button>
            </div>
          </div>
          <div className="md:col-span-5 lg:col-span-4 flex flex-col gap-5">
            <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl p-5 shadow-sm flex items-center gap-4 flex-1">
              <div className="w-12 h-12 bg-green-500/10 text-green-500 rounded-xl flex items-center justify-center shrink-0">
                <IconUsersGroup size={24} />
              </div>
              <div>
                <p className="text-[11px] font-normal text-foreground/50 uppercase tracking-[0.18em] mb-1">
                  Active Referrals
                </p>
                <h3 className="text-3xl font-mono font-normal text-foreground tracking-[0.06em]">
                  {activeReferrals}
                </h3>
              </div>
            </div>
            <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl p-5 shadow-sm flex items-center gap-4 flex-1">
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0">
                <IconWallet size={24} />
              </div>
              <div>
                <p className="text-[11px] font-normal text-foreground/50 uppercase tracking-[0.18em] mb-1">
                  Earned Commission
                </p>
                <h3 className="text-3xl font-mono font-normal text-foreground tracking-[0.06em]">
                  <span className="text-lg text-primary mr-1">KES</span>
                  {earnedCommission.toLocaleString()}
                </h3>
              </div>
            </div>
          </div>
        </div>
        <UnsupportedFeatureNotice
          title="Referral controls are read-only"
          description="The ledger below is live from Ekinpay, but partner-link generation and payout management are not exposed through the current dashboard API surface."
          details="Copy and share actions remain disabled until a provider-generated referral URL is available."
        />
        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={[]}
          activeTab=""
          onTabChange={() => {}}
          placeholder="Search referrals by name or email..."
        />
        <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl overflow-hidden shadow-default">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 dark:border-border/60">
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Name
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Email
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Joined On
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em] text-right">
                    Commission
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Status
                  </th>
                  <th className="px-6 py-4.5 text-[11px] md:text-xs font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Paid Out
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredReferrals.length ? (
                  filteredReferrals.map((referral: ReferralEntry) => (
                    <tr
                      key={referral._id || referral.id}
                      className="group hover:bg-white/5 transition-all duration-300"
                    >
                      <td className="px-6 py-4 text-[13px] font-normal tracking-[0.08em] text-foreground">
                        {referral.name}
                      </td>
                      <td className="px-6 py-4 text-[13px] font-normal tracking-[0.08em] text-foreground/70">
                        {referral.email}
                      </td>
                      <td className="px-6 py-4 text-[13px] font-mono text-foreground">
                        {referral.date || referral.createdAt || "-"}
                      </td>
                      <td className="px-6 py-4 text-[13px] font-mono text-primary font-normal text-right">
                        KES {Number(referral.reward || 0).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[11px] font-normal border",
                            String(referral.status || "").toLowerCase() ===
                              "active"
                              ? "bg-green-500/10 text-green-500 border-green-500/20"
                              : "bg-amber-500/10 text-amber-500 border-amber-500/20",
                          )}
                        >
                          {referral.status || "Pending"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 text-[12px] font-normal tracking-[0.18em] uppercase",
                            referral.paid
                              ? "text-green-500"
                              : "text-foreground/40",
                          )}
                        >
                          {referral.paid ? <IconCheck size={14} /> : null}
                          {referral.paid ? "Yes" : "No"}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-10 text-center text-foreground/50 text-sm"
                    >
                      No referral activity matched the current view.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
