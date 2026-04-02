"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  IconCopy,
  IconGift,
  IconReceipt,
  IconRosetteDiscountCheck,
  IconWallet,
} from "@tabler/icons-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/Modal";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { toast } from "sonner";
import {
  AdminEmptyState,
  AdminPageSkeleton,
  AdminSectionCard,
  AdminStatCard,
  AdminStatusBadge,
} from "@/components/admin/AdminPrimitives";
import {
  createMockReferralActivities,
  createMockReferralPayouts,
  createMockReferralProgram,
  ReferralPayout,
  ReferralProgramState,
} from "@/lib/mock-data/super-admin";
import { cn } from "@/lib/utils";
import { usePersistedState } from "@/hooks/use-persisted-state";
import {
  useDashboardCollection,
  useUpdateDashboardItem,
} from "@/lib/hooks/useApi";

const inputClass =
  "h-11 w-full rounded-2xl border border-white/10 bg-background/40 px-4 text-[13px] font-normal tracking-[0.08em] text-foreground outline-none transition-all focus:border-primary/30 focus:ring-1 focus:ring-primary/30";
const labelClass = "text-[10px] font-normal uppercase tracking-wide text-foreground/45";

export default function AdminReferralPage() {
  const [activeTab, setActiveTab] = useState("activity");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Fetch from API with fallback to mock data
  const { data: apiProgram, isLoading: isLoadingProgram } = useDashboardCollection<ReferralProgramState>("admin-referrals-program");
  const { data: apiActivities = [], isLoading: isLoadingActivities } = useDashboardCollection("admin-referrals-activities");
  const { data: apiPayouts = [], isLoading: isLoadingPayouts } = useDashboardCollection("admin-referrals-payouts");
  const { mutateAsync: updateProgram } = useUpdateDashboardItem<ReferralProgramState>("admin-referrals-program");
  const { mutateAsync: updatePayout } = useUpdateDashboardItem<ReferralPayout>("admin-referrals-payouts");
  
  // Local state with fallback to mock
  const mockProgram = createMockReferralProgram();
  const programData = Array.isArray(apiProgram) && apiProgram.length ? apiProgram[0] : (apiProgram as ReferralProgramState | undefined) || mockProgram;
  const [program, setProgram] = usePersistedState<ReferralProgramState>(
    "future-admin-referral-program",
    programData
  );
  
  const mockActivities = createMockReferralActivities();
  const activitiesData = (Array.isArray(apiActivities) && apiActivities.length ? apiActivities : mockActivities) as ReturnType<typeof createMockReferralActivities>;
  const [activities] = usePersistedState(
    "future-admin-referral-activities",
    activitiesData
  );
  
  const mockPayouts = createMockReferralPayouts();
  const payoutsData = (Array.isArray(apiPayouts) && apiPayouts.length ? apiPayouts : mockPayouts) as ReferralPayout[];
  const [payouts, setPayouts] = usePersistedState<ReferralPayout[]>(
    "future-admin-referral-payouts",
    payoutsData
  );
  
  const [isBooting, setIsBooting] = useState(true);
  const [isEditingProgram, setIsEditingProgram] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [payoutToConfirm, setPayoutToConfirm] = useState<ReferralPayout | null>(null);

  // Sync API data to local state when available
  useEffect(() => {
    if (apiProgram && !isLoadingProgram && !Array.isArray(apiProgram)) {
      setProgram(apiProgram as ReferralProgramState);
    }
  }, [apiProgram, isLoadingProgram, setProgram]);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsBooting(false), 450);
    return () => window.clearTimeout(timer);
  }, []);

  const filteredActivities = useMemo(
    () =>
      activities.filter((item) =>
        `${item.companyName} ${item.referredBy} ${item.planName} ${item.region}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      ),
    [activities, searchQuery]
  );

  const filteredPayouts = useMemo(
    () =>
      payouts.filter((item) =>
        `${item.partnerName} ${item.period} ${item.method}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      ),
    [payouts, searchQuery]
  );

  const topPartners = useMemo(() => {
    const groups = activities.reduce<Record<string, number>>((acc, item) => {
      acc[item.referredBy] = (acc[item.referredBy] ?? 0) + item.rewardEarned;
      return acc;
    }, {});

    return Object.entries(groups)
      .sort((left, right) => right[1] - left[1])
      .slice(0, 3);
  }, [activities]);

  const totalRewards = activities.reduce((sum, item) => sum + item.rewardEarned, 0);
  const pendingPayoutValue = payouts.filter((item) => item.status !== "paid").reduce((sum, item) => sum + item.amount, 0);

  const toggleProgram = async () => {
    try {
      setIsSaving(true);
      const newProgram = { ...program, enabled: !program.enabled };
      await updateProgram({
        id: "default",
        payload: newProgram as unknown as Record<string, unknown>,
      });
      setProgram(newProgram);
      toast.success(program.enabled ? "Referral program paused" : "Referral program resumed");
    } catch (error) {
      toast.error("Failed to update program", {
        description: error instanceof Error ? error.message : "An error occurred",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const saveProgram = async () => {
    try {
      setIsSaving(true);
      await updateProgram({
        id: "default",
        payload: program as unknown as Record<string, unknown>,
      });
      setIsEditingProgram(false);
      toast.success("Referral rules updated");
    } catch (error) {
      toast.error("Failed to save program rules", {
        description: error instanceof Error ? error.message : "An error occurred",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const approvePayout = async () => {
    if (!payoutToConfirm) return;
    try {
      setIsSaving(true);
      const newStatus = payoutToConfirm.status === "review" ? "approved" : "paid";
      await updatePayout({
        id: payoutToConfirm.id,
        payload: { ...payoutToConfirm, status: newStatus },
      });
      setPayouts((current) =>
        current.map((item) =>
          item.id === payoutToConfirm.id ? { ...item, status: newStatus } : item
        )
      );
      setPayoutToConfirm(null);
      toast.success("Payout status updated");
    } catch (error) {
      toast.error("Failed to update payout", {
        description: error instanceof Error ? error.message : "An error occurred",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const tabs = [
    { id: "activity", label: "Activity" },
    { id: "payouts", label: "Payout Queue" },
    { id: "insights", label: "Insights" },
  ];

  const isLoading = isBooting || isLoadingProgram || isLoadingActivities || isLoadingPayouts;

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 mt-10 lg:mt-0">
        {isLoading ? (
          <AdminPageSkeleton stats={4} sections={2} />
        ) : (
          <>
            <DashboardHeader title="Referral Program" subtitle="Program controls, partner activity, and payout review across the platform." />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              <AdminStatCard label="Program State" value={program.enabled ? "Live" : "Paused"} helper="Referral controls are active across the current workspace." icon={IconGift} accent="primary" />
              <AdminStatCard label="Qualified Referrals" value={activities.filter((item) => item.status !== "pending").length} helper="Partners that have reached rewardable milestones." icon={IconRosetteDiscountCheck} accent="emerald" />
              <AdminStatCard label="Pending Value" value={`KES ${pendingPayoutValue.toLocaleString()}`} helper="Still awaiting final payout completion." icon={IconWallet} accent="amber" />
              <AdminStatCard label="Reward Pool" value={`KES ${totalRewards.toLocaleString()}`} helper="Total commission value generated across referral activity." icon={IconReceipt} accent="sky" />
            </div>

            <div className="w-full border-t border-border/60 pt-12" />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="xl:col-span-5">
                <AdminSectionCard
                  title="Program Controls"
                  description="Manage eligibility, payout thresholds, and commercial terms from a single workspace."
                  action={
                    <div className="flex flex-wrap gap-2">
                      <Button type="button" onClick={() => setIsEditingProgram(true)} disabled={isSaving} className="h-10 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-foreground/70 shadow-none hover:bg-white/10">Edit Rules</Button>
                      <Button type="button" onClick={toggleProgram} disabled={isSaving} className="h-10 cursor-pointer rounded-xl bg-primary px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20 hover:bg-primary/90">{isSaving ? "Updating..." : program.enabled ? "Pause Program" : "Resume Program"}</Button>
                    </div>
                  }
                >
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="rounded-2xl border border-white/10 bg-background/25 p-4"><p className={labelClass}>Reward Mode</p><p className="mt-3 text-[13px] font-normal tracking-wide text-foreground">{program.rewardMode}</p></div>
                      <div className="rounded-2xl border border-white/10 bg-background/25 p-4"><p className={labelClass}>Reward Value</p><p className="mt-3 text-[13px] font-normal tracking-wide text-foreground font-mono">{program.rewardMode === "percentage" ? `${program.rewardValue}%` : `KES ${program.rewardValue}`}</p></div>
                      <div className="rounded-2xl border border-white/10 bg-background/25 p-4"><p className={labelClass}>Payout Threshold</p><p className="mt-3 text-[13px] font-normal tracking-wide text-foreground font-mono">KES {program.payoutThreshold.toLocaleString()}</p></div>
                      <div className="rounded-2xl border border-white/10 bg-background/25 p-4"><p className={labelClass}>Cookie Window</p><p className="mt-3 text-[13px] font-normal tracking-wide text-foreground font-mono">{program.cookieWindowDays} days</p></div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <AdminStatusBadge label={program.requireFirstPaidOrder ? "First Paid Order" : "Any Order"} tone="muted" />
                      <AdminStatusBadge label={program.autoApprovePayouts ? "Auto Approve" : "Manual Review"} tone="muted" />
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-background/25 p-4">
                      <p className={labelClass}>Public Referral Code</p>
                      <div className="mt-3 flex items-center gap-3">
                        <div className="flex-1 rounded-2xl border border-white/10 bg-card/40 px-4 py-3 text-[13px] font-normal tracking-[0.14em] text-foreground font-mono">{program.publicCode}</div>
                        <Button type="button" onClick={() => { navigator.clipboard.writeText(program.publicCode); toast.success("Referral code copied"); }} className="h-10 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-foreground/70 shadow-none hover:bg-white/10"><IconCopy size={16} /> Copy</Button>
                      </div>
                    </div>
                  </div>
                </AdminSectionCard>
              </div>

              <div className="xl:col-span-7">
                <AdminSectionCard title="Top Referrers" description="Compare your highest-contributing partners and keep payout review close to performance context.">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {topPartners.map(([name, amount]) => (
                      <div key={name} className="rounded-2xl border border-white/10 bg-background/25 p-4">
                        <p className={labelClass}>Partner</p>
                        <p className="mt-3 text-[13px] font-normal tracking-wide text-foreground">{name}</p>
                        <p className="mt-2 text-[12px] font-normal tracking-[0.08em] text-foreground/55 font-mono">KES {amount.toLocaleString()} earned</p>
                      </div>
                    ))}
                  </div>
                </AdminSectionCard>
              </div>
            </div>

            <SearchFilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              tabs={tabs}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              placeholder="Search companies, partners, periods, or plans..."
            />

            {activeTab === "activity" ? (
              filteredActivities.length ? (
                <AdminSectionCard title="Referral Activity" description="Review conversions, plan uptake, and earned commission across partner-driven growth.">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[860px] text-left">
                      <thead>
                        <tr className="border-b border-border/60 text-[10px] font-normal uppercase tracking-wide text-foreground/40">
                          <th className="px-2 py-3">Company</th>
                          <th className="px-2 py-3">Partner</th>
                          <th className="px-2 py-3">Plan</th>
                          <th className="px-2 py-3">Revenue</th>
                          <th className="px-2 py-3">Reward</th>
                          <th className="px-2 py-3">Status</th>
                          <th className="px-2 py-3">Created</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {filteredActivities.map((item) => {
                          const tone = item.status === "paid" ? "emerald" : item.status === "qualified" ? "primary" : "amber";
                          return (
                            <tr key={item.id} className="hover:bg-white/5">
                              <td className="px-2 py-4">
                                <p className="text-[13px] font-normal tracking-[0.08em] text-foreground">{item.companyName}</p>
                                <p className="text-[12px] font-normal tracking-[0.08em] text-foreground/50">{item.region}</p>
                              </td>
                              <td className="px-2 py-4 text-[12px] font-normal tracking-[0.08em] text-foreground/60">{item.referredBy}</td>
                              <td className="px-2 py-4 text-[12px] font-normal tracking-[0.08em] text-foreground/60">{item.planName}</td>
                              <td className="px-2 py-4 text-[12px] font-normal tracking-[0.08em] text-foreground/60 font-mono">KES {item.totalRevenue.toLocaleString()}</td>
                              <td className="px-2 py-4 text-[12px] font-normal tracking-[0.08em] text-primary font-mono">KES {item.rewardEarned.toLocaleString()}</td>
                              <td className="px-2 py-4"><AdminStatusBadge label={item.status} tone={tone} /></td>
                              <td className="px-2 py-4 text-[12px] font-normal tracking-[0.08em] text-foreground/60 font-mono">{item.createdAt}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </AdminSectionCard>
              ) : (
                <AdminEmptyState icon={IconGift} title="No referral activity matched this filter" description="Clear the search term to review the current referral ledger." />
              )
            ) : null}

            {activeTab === "payouts" ? (
              filteredPayouts.length ? (
                <AdminSectionCard title="Payout Queue" description="Approve and close payout work with a deliberate confirmation flow.">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left">
                      <thead>
                        <tr className="border-b border-border/60 text-[10px] font-normal uppercase tracking-wide text-foreground/40">
                          <th className="px-2 py-3">Partner</th>
                          <th className="px-2 py-3">Period</th>
                          <th className="px-2 py-3">Method</th>
                          <th className="px-2 py-3">Amount</th>
                          <th className="px-2 py-3">Status</th>
                          <th className="px-2 py-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {filteredPayouts.map((item) => {
                          const tone = item.status === "paid" ? "emerald" : item.status === "approved" ? "primary" : "amber";
                          return (
                            <tr key={item.id} className="hover:bg-white/5">
                              <td className="px-2 py-4 text-[13px] font-normal tracking-[0.08em] text-foreground">{item.partnerName}</td>
                              <td className="px-2 py-4 text-[12px] font-normal tracking-[0.08em] text-foreground/60">{item.period}</td>
                              <td className="px-2 py-4 text-[12px] font-normal tracking-[0.08em] text-foreground/60">{item.method}</td>
                              <td className="px-2 py-4 text-[12px] font-normal tracking-[0.08em] text-primary font-mono">KES {item.amount.toLocaleString()}</td>
                              <td className="px-2 py-4"><AdminStatusBadge label={item.status} tone={tone} /></td>
                              <td className="px-2 py-4 text-right">
                                {item.status !== "paid" ? (
                                  <Button type="button" onClick={() => setPayoutToConfirm(item)} className="h-9 cursor-pointer rounded-xl bg-primary px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20 hover:bg-primary/90">{item.status === "review" ? "Approve" : "Mark Paid"}</Button>
                                ) : (
                                  <span className="text-[11px] font-normal uppercase tracking-[0.2em] text-foreground/35">Completed</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </AdminSectionCard>
              ) : (
                <AdminEmptyState icon={IconWallet} title="No payouts matched this filter" description="Clear the search term to inspect the full review queue." />
              )
            ) : null}

            {activeTab === "insights" ? (
              <AdminSectionCard title="Program Insights" description="Track the commercial rules that shape qualification, review, and payout timing.">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="rounded-2xl border border-white/10 bg-background/25 p-4">
                    <p className={labelClass}>Qualification Rule</p>
                    <p className="mt-3 text-[13px] font-normal tracking-wide text-foreground">{program.requireFirstPaidOrder ? "First paid order required" : "Any converted order qualifies"}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-background/25 p-4">
                    <p className={labelClass}>Approval Model</p>
                    <p className="mt-3 text-[13px] font-normal tracking-wide text-foreground">{program.autoApprovePayouts ? "Auto approval" : "Manual payout review"}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-background/25 p-4">
                    <p className={labelClass}>Window</p>
                    <p className="mt-3 text-[13px] font-normal tracking-wide text-foreground font-mono">{program.cookieWindowDays} day attribution window</p>
                  </div>
                </div>
              </AdminSectionCard>
            ) : null}
          </>
        )}
      </div>

      <Modal isOpen={isEditingProgram} onClose={() => setIsEditingProgram(false)} title="Edit Referral Rules" size="md">
        <div className="space-y-5">
          <label className="space-y-2"><span className={labelClass}>Reward Mode</span><select className={cn(inputClass, "cursor-pointer appearance-none")} value={program.rewardMode} onChange={(event) => setProgram({ ...program, rewardMode: event.target.value as ReferralProgramState["rewardMode"] })}><option value="percentage">percentage</option><option value="fixed">fixed</option></select></label>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <label className="space-y-2"><span className={labelClass}>Reward Value</span><input type="number" className={cn(inputClass, "font-mono")} value={program.rewardValue} onChange={(event) => setProgram({ ...program, rewardValue: Number(event.target.value) })} /></label>
            <label className="space-y-2"><span className={labelClass}>Payout Threshold</span><input type="number" className={cn(inputClass, "font-mono")} value={program.payoutThreshold} onChange={(event) => setProgram({ ...program, payoutThreshold: Number(event.target.value) })} /></label>
          </div>
          <label className="space-y-2"><span className={labelClass}>Attribution Window</span><input type="number" className={cn(inputClass, "font-mono")} value={program.cookieWindowDays} onChange={(event) => setProgram({ ...program, cookieWindowDays: Number(event.target.value) })} /></label>
          <div className="space-y-3">
            <button type="button" onClick={() => setProgram({ ...program, requireFirstPaidOrder: !program.requireFirstPaidOrder })} className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-background/25 px-4 py-4 text-left"><span className="text-[12px] font-normal tracking-[0.08em] text-foreground">Require first paid order</span><AdminStatusBadge label={program.requireFirstPaidOrder ? "on" : "off"} tone={program.requireFirstPaidOrder ? "primary" : "muted"} /></button>
            <button type="button" onClick={() => setProgram({ ...program, autoApprovePayouts: !program.autoApprovePayouts })} className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-background/25 px-4 py-4 text-left"><span className="text-[12px] font-normal tracking-[0.08em] text-foreground">Auto-approve payouts</span><AdminStatusBadge label={program.autoApprovePayouts ? "on" : "off"} tone={program.autoApprovePayouts ? "primary" : "muted"} /></button>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" onClick={() => setIsEditingProgram(false)} disabled={isSaving} className="h-10 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-foreground/70 shadow-none hover:bg-white/10">Cancel</Button>
            <Button type="button" onClick={saveProgram} disabled={isSaving} className="h-10 cursor-pointer rounded-xl bg-primary px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20 hover:bg-primary/90">{isSaving ? "Saving..." : "Save Rules"}</Button>
          </div>
        </div>
      </Modal>

      <ConfirmationModal
        isOpen={Boolean(payoutToConfirm)}
        onClose={() => setPayoutToConfirm(null)}
        onConfirm={approvePayout}
        title={payoutToConfirm?.status === "review" ? "Approve Payout" : "Mark Payout As Paid"}
        message="Confirm this payout step before the commission record moves to the next status."
        confirmLabel={payoutToConfirm?.status === "review" ? "Approve" : "Mark Paid"}
        cancelLabel="Cancel"
        variant="default"
      />
    </DashboardLayout>
  );
}
