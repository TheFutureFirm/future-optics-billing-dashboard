"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  IconCopy,
  IconGiftCard,
  IconPlus,
  IconReceipt2,
  IconTag,
  IconTrash,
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
  couponPlanOptions,
  Coupon,
  createMockCouponRedemptions,
  createMockCoupons,
} from "@/lib/mock-data/super-admin";
import { cn } from "@/lib/utils";
import { usePersistedState } from "@/hooks/use-persisted-state";

const inputClass =
  "h-11 w-full rounded-2xl border border-white/10 bg-background/40 px-4 text-[13px] font-normal tracking-[0.08em] text-foreground outline-none transition-all focus:border-primary/30 focus:ring-1 focus:ring-primary/30";
const textAreaClass =
  "min-h-[110px] w-full rounded-2xl border border-white/10 bg-background/40 px-4 py-3 text-[13px] font-normal tracking-[0.08em] text-foreground outline-none transition-all focus:border-primary/30 focus:ring-1 focus:ring-primary/30";
const labelClass = "text-[10px] font-normal uppercase tracking-wide text-foreground/45";

function newCoupon(): Coupon {
  return {
    id: `coupon-${Date.now()}`,
    code: "",
    name: "",
    description: "",
    type: "percent",
    value: 10,
    appliesTo: ["Starter"],
    status: "scheduled",
    redemptions: 0,
    maxRedemptions: 50,
    startDate: "2026-04-05",
    endDate: "2026-05-05",
    stackable: false,
    firstOrderOnly: true,
  };
}

export default function AdminCouponsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [coupons, setCoupons] = usePersistedState<Coupon[]>(
    "future-admin-coupons",
    createMockCoupons()
  );
  const [redemptions] = usePersistedState(
    "future-admin-coupon-redemptions",
    createMockCouponRedemptions()
  );
  const [isBooting, setIsBooting] = useState(true);
  const [editor, setEditor] = useState<Coupon | null>(null);
  const [pendingAction, setPendingAction] = useState<{ action: "archive" | "delete"; coupon: Coupon } | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsBooting(false), 450);
    return () => window.clearTimeout(timer);
  }, []);

  const filteredCoupons = useMemo(
    () =>
      coupons.filter((coupon) => {
        const matchesTab = activeTab === "all" || coupon.status === activeTab;
        const matchesSearch = `${coupon.code} ${coupon.name} ${coupon.description}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
        return matchesTab && matchesSearch;
      }),
    [activeTab, coupons, searchQuery]
  );

  const saveCoupon = () => {
    if (!editor || !editor.name.trim() || !editor.code.trim()) {
      toast.error("Coupon name and code are required");
      return;
    }

    setCoupons((current) => {
      const exists = current.some((item) => item.id === editor.id);
      const next = exists
        ? current.map((item) => (item.id === editor.id ? editor : item))
        : [editor, ...current];
      return next;
    });
    setEditor(null);
    toast.success("Coupon saved");
  };

  const duplicateCoupon = (coupon: Coupon) => {
    setEditor({
      ...coupon,
      id: `coupon-${Date.now()}`,
      code: `${coupon.code}-COPY`,
      name: `${coupon.name} Copy`,
      appliesTo: [...coupon.appliesTo],
      status: "scheduled",
      redemptions: 0,
    });
  };

  const commitAction = () => {
    if (!pendingAction) return;
    if (pendingAction.action === "delete") {
      setCoupons((current) => current.filter((item) => item.id !== pendingAction.coupon.id));
      toast.success("Coupon deleted");
    } else {
      setCoupons((current) =>
        current.map((item) =>
          item.id === pendingAction.coupon.id ? { ...item, status: "archived" } : item
        )
      );
      toast.success("Coupon archived");
    }
    setPendingAction(null);
  };

  const statusTone = (status: Coupon["status"]) => {
    if (status === "active") return "emerald";
    if (status === "scheduled") return "primary";
    if (status === "expired") return "amber";
    return "rose";
  };

  const tabs = [
    { id: "all", label: "All Coupons" },
    { id: "active", label: "Active" },
    { id: "scheduled", label: "Scheduled" },
    { id: "expired", label: "Expired" },
    { id: "archived", label: "Archived" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 mt-10 lg:mt-0">
        {isBooting ? (
          <AdminPageSkeleton stats={4} sections={2} />
        ) : (
          <>
            <DashboardHeader title="Discount Coupons" subtitle="Campaign design, redemption visibility, and offer control for super-admin billing flows." />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              <AdminStatCard label="Active Coupons" value={coupons.filter((item) => item.status === "active").length} helper="Currently available to the billing experience." icon={IconTag} accent="primary" />
              <AdminStatCard label="Scheduled Offers" value={coupons.filter((item) => item.status === "scheduled").length} helper="Ready to launch once timing aligns." icon={IconGiftCard} accent="emerald" />
              <AdminStatCard label="Total Redemptions" value={redemptions.length} helper="Live usage context beside the campaign table." icon={IconReceipt2} accent="amber" />
              <AdminStatCard label="Archived History" value={coupons.filter((item) => item.status === "archived").length} helper="Retained for audit visibility." icon={IconTag} accent="sky" />
            </div>

            <div className="w-full border-t border-border/60 pt-12" />

            <SearchFilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              tabs={tabs}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              placeholder="Search coupon code, campaign name, or rule..."
              rightElement={
                <Button type="button" onClick={() => setEditor(newCoupon())} className="h-10 cursor-pointer rounded-xl bg-primary px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20 hover:bg-primary/90">
                  <IconPlus size={16} />
                  New Coupon
                </Button>
              }
            />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="xl:col-span-8">
                {filteredCoupons.length ? (
                  <AdminSectionCard title="Campaign Table" description="Review offer rules, usage ceilings, and plan eligibility from one operational table.">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-230 text-left">
                        <thead>
                          <tr className="border-b border-border/60 text-[10px] font-normal uppercase tracking-wide text-foreground/40">
                            <th className="px-2 py-3">Code</th>
                            <th className="px-2 py-3">Campaign</th>
                            <th className="px-2 py-3">Discount</th>
                            <th className="px-2 py-3">Applies To</th>
                            <th className="px-2 py-3">Usage</th>
                            <th className="px-2 py-3">Status</th>
                            <th className="px-2 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {filteredCoupons.map((coupon) => (
                            <tr key={coupon.id} className="hover:bg-white/5">
                              <td className="px-2 py-4 text-[13px] font-normal tracking-[0.14em] text-foreground font-mono">{coupon.code}</td>
                              <td className="px-2 py-4">
                                <p className="text-[13px] font-normal tracking-[0.08em] text-foreground">{coupon.name}</p>
                                <p className="mt-1 text-[12px] font-normal tracking-[0.08em] text-foreground/50">{coupon.description}</p>
                              </td>
                              <td className="px-2 py-4 text-[12px] font-normal tracking-[0.08em] text-foreground/60 font-mono">
                                {coupon.type === "percent" ? `${coupon.value}%` : `KES ${coupon.value.toLocaleString()}`}
                              </td>
                              <td className="px-2 py-10">
                                <div className="flex flex-wrap gap-2">
                                  {coupon.appliesTo.slice(0, 2).map((plan) => (
                                    <AdminStatusBadge key={plan} label={plan} tone="muted" />
                                  ))}
                                  {coupon.appliesTo.length > 2 ? <AdminStatusBadge label={`+${coupon.appliesTo.length - 2}`} tone="muted" /> : null}
                                </div>
                              </td>
                              <td className="px-2 py-4 text-[12px] font-normal tracking-[0.08em] text-foreground/60 font-mono">{coupon.redemptions}/{coupon.maxRedemptions}</td>
                              <td className="px-2 py-4"><AdminStatusBadge label={coupon.status} tone={statusTone(coupon.status)} /></td>
                              <td className="px-2 py-4">
                                <div className="flex justify-end gap-2">
                                  <Button type="button" onClick={() => setEditor({ ...coupon, appliesTo: [...coupon.appliesTo] })} className="h-7 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-3 text-[11px] font-normal uppercase tracking-[0.2em] text-foreground/70 shadow-none hover:bg-white/10">Edit</Button>
                                  <Button type="button" onClick={() => duplicateCoupon(coupon)} className="h-7 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-3 text-[11px] font-normal uppercase tracking-[0.2em] text-foreground/70 shadow-none hover:bg-white/10"><IconCopy size={15} /></Button>
                                  <Button type="button" onClick={() => setPendingAction({ action: "archive", coupon })} disabled={coupon.status === "archived"} className="h-7 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-3 text-[11px] font-normal uppercase tracking-[0.2em] text-foreground/70 shadow-none hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50">Archive</Button>
                                  <Button type="button" onClick={() => setPendingAction({ action: "delete", coupon })} className="h-7 cursor-pointer rounded-xl bg-rose-500 px-3 text-[11px] font-normal uppercase tracking-[0.2em] text-white shadow-lg shadow-rose-500/20 hover:bg-rose-600"><IconTrash size={15} /></Button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </AdminSectionCard>
                ) : (
                  <AdminEmptyState icon={IconGiftCard} title="No coupons matched this filter" description="Change the search term or tab to inspect the rest of the campaign catalog." />
                )}
              </div>

              <div className="space-y-6 xl:col-span-4">
                <AdminSectionCard title="Recent Redemptions" description="Review recent usage beside campaign controls to keep offer management grounded in actual uptake.">
                  <div className="space-y-3">
                    {redemptions.map((item) => (
                      <div key={item.id} className="rounded-2xl border border-white/10 bg-background/25 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <p className="text-[13px] font-normal tracking-[0.08em] text-foreground">{item.companyName}</p>
                            <p className="text-[12px] font-normal tracking-[0.08em] text-foreground/50">{item.code} on {item.planName}</p>
                          </div>
                          <AdminStatusBadge label={`KES ${item.discountAmount.toLocaleString()}`} tone="primary" />
                        </div>
                        <p className="mt-3 text-[11px] font-normal tracking-[0.08em] text-foreground/45 font-mono">{item.orderId} · {item.redeemedAt}</p>
                      </div>
                    ))}
                  </div>
                </AdminSectionCard>

                <AdminSectionCard title="Validation Notes" description="Use these rule reminders to keep campaign setup aligned with billing behavior and order policy.">
                  <div className="space-y-3 text-[12px] font-normal tracking-[0.08em] text-foreground/60">
                    <div className="rounded-2xl border border-white/10 bg-background/25 p-4">Use first-order-only when onboarding incentives should not apply to renewals.</div>
                    <div className="rounded-2xl border border-white/10 bg-background/25 p-4">Use stackable only when referral credits and promo codes are both allowed.</div>
                    <div className="rounded-2xl border border-white/10 bg-background/25 p-4">Keep archived campaigns visible for audit without letting them surface in checkout flows.</div>
                  </div>
                </AdminSectionCard>
              </div>
            </div>
          </>
        )}
      </div>

      <Modal isOpen={Boolean(editor)} onClose={() => setEditor(null)} title={editor?.name ? "Edit Coupon" : "Create Coupon"} size="md">
        {editor ? (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <label className="space-y-2"><span className={labelClass}>Coupon Code</span><input className={cn(inputClass, "font-mono")} value={editor.code} onChange={(event) => setEditor({ ...editor, code: event.target.value.toUpperCase() })} /></label>
              <label className="space-y-2"><span className={labelClass}>Campaign Name</span><input className={inputClass} value={editor.name} onChange={(event) => setEditor({ ...editor, name: event.target.value })} /></label>
              <label className="space-y-2"><span className={labelClass}>Discount Type</span><select className={cn(inputClass, "cursor-pointer appearance-none")} value={editor.type} onChange={(event) => setEditor({ ...editor, type: event.target.value as Coupon["type"] })}><option value="percent">percent</option><option value="fixed">fixed</option></select></label>
              <label className="space-y-2"><span className={labelClass}>Discount Value</span><input type="number" className={cn(inputClass, "font-mono")} value={editor.value} onChange={(event) => setEditor({ ...editor, value: Number(event.target.value) })} /></label>
              <label className="space-y-2"><span className={labelClass}>Start Date</span><input type="date" className={cn(inputClass, "cursor-pointer font-mono")} value={editor.startDate} onChange={(event) => setEditor({ ...editor, startDate: event.target.value })} /></label>
              <label className="space-y-2"><span className={labelClass}>End Date</span><input type="date" className={cn(inputClass, "cursor-pointer font-mono")} value={editor.endDate} onChange={(event) => setEditor({ ...editor, endDate: event.target.value })} /></label>
              <label className="space-y-2"><span className={labelClass}>Max Redemptions</span><input type="number" className={cn(inputClass, "font-mono")} value={editor.maxRedemptions} onChange={(event) => setEditor({ ...editor, maxRedemptions: Number(event.target.value) })} /></label>
              <label className="space-y-2"><span className={labelClass}>Status</span><select className={cn(inputClass, "cursor-pointer appearance-none")} value={editor.status} onChange={(event) => setEditor({ ...editor, status: event.target.value as Coupon["status"] })}><option value="active">active</option><option value="scheduled">scheduled</option><option value="expired">expired</option><option value="archived">archived</option></select></label>
            </div>
            <label className="space-y-2"><span className={labelClass}>Description</span><textarea className={textAreaClass} value={editor.description} onChange={(event) => setEditor({ ...editor, description: event.target.value })} /></label>
            <div className="space-y-2">
              <span className={labelClass}>Applicable Plans</span>
              <div className="flex flex-wrap gap-2">
                {couponPlanOptions.map((plan) => {
                  const checked = editor.appliesTo.includes(plan);
                  return (
                    <button
                      key={plan}
                      type="button"
                      onClick={() => setEditor({
                        ...editor,
                        appliesTo: checked ? editor.appliesTo.filter((item) => item !== plan) : [...editor.appliesTo, plan],
                      })}
                      className={cn(
                        "cursor-pointer rounded-xl border px-3 py-2 text-[12px] font-normal tracking-[0.08em] transition-all",
                        checked ? "border-primary/30 bg-primary/10 text-foreground" : "border-white/10 bg-white/5 text-foreground/60 hover:border-primary/20 hover:bg-white/10"
                      )}
                    >
                      {plan}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <button type="button" onClick={() => setEditor({ ...editor, firstOrderOnly: !editor.firstOrderOnly })} className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-background/25 px-4 py-4 text-left"><span className="text-[12px] font-normal tracking-[0.08em] text-foreground">First order only</span><AdminStatusBadge label={editor.firstOrderOnly ? "on" : "off"} tone={editor.firstOrderOnly ? "primary" : "muted"} /></button>
              <button type="button" onClick={() => setEditor({ ...editor, stackable: !editor.stackable })} className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-background/25 px-4 py-4 text-left"><span className="text-[12px] font-normal tracking-[0.08em] text-foreground">Stackable</span><AdminStatusBadge label={editor.stackable ? "on" : "off"} tone={editor.stackable ? "primary" : "muted"} /></button>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" onClick={() => setEditor(null)} className="h-10 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-foreground/70 shadow-none hover:bg-white/10">Cancel</Button>
              <Button type="button" onClick={saveCoupon} className="h-10 cursor-pointer rounded-xl bg-primary px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20 hover:bg-primary/90">Save Coupon</Button>
            </div>
          </div>
        ) : null}
      </Modal>

      <ConfirmationModal
        isOpen={Boolean(pendingAction)}
        onClose={() => setPendingAction(null)}
        onConfirm={commitAction}
        title={pendingAction?.action === "delete" ? "Delete Coupon" : "Archive Coupon"}
        message="Confirm this campaign action before the offer moves out of active circulation."
        confirmLabel={pendingAction?.action === "delete" ? "Delete" : "Archive"}
        cancelLabel="Cancel"
        variant={pendingAction?.action === "delete" ? "danger" : "warning"}
      />
    </DashboardLayout>
  );
}
