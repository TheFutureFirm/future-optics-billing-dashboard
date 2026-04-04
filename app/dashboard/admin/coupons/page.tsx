"use client";

import React, { useMemo, useState } from "react";
import {
  IconGiftCard,
  IconPlus,
  IconReceipt2,
  IconTag,
} from "@tabler/icons-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/Modal";
import {
  AdminEmptyState,
  AdminSectionCard,
  AdminStatCard,
  AdminStatusBadge,
} from "@/components/admin/AdminPrimitives";
import { useCoupons, useCreateCoupon } from "@/lib/hooks/useApi";
import { toast } from "sonner";

type Coupon = {
  id: string;
  code?: string;
  type?: string;
  discountType?: string;
  discountValue?: string | number;
  isUsed?: boolean;
  expiresAt?: string;
  createdAt?: string;
  user?: { companyName?: string; email?: string };
};

type CouponEditor = {
  code: string;
  type: string;
  discountType: string;
  discountValue: string;
  expiresAt: string;
};

const inputClass =
  "h-11 w-full rounded-2xl border border-white/10 bg-background/40 px-4 text-[13px] font-normal tracking-[0.08em] text-foreground outline-none transition-all focus:border-primary/30 focus:ring-1 focus:ring-primary/30";

export default function AdminCouponsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editor, setEditor] = useState<CouponEditor>({
    code: "",
    type: "REFERRAL",
    discountType: "FIXED_AMOUNT",
    discountValue: "500",
    expiresAt: "",
  });

  const { data: coupons = [], isLoading } = useCoupons();
  const createCoupon = useCreateCoupon();

  const filteredCoupons = useMemo(() => {
    return coupons.filter((coupon: Coupon) => {
      const used = Boolean(coupon.isUsed);
      const query = `${coupon.code || ""} ${coupon.user?.companyName || ""} ${coupon.user?.email || ""}`.toLowerCase();

      if (activeTab === "available" && used) {
        return false;
      }

      if (activeTab === "used" && !used) {
        return false;
      }

      return !searchQuery || query.includes(searchQuery.toLowerCase());
    });
  }, [activeTab, coupons, searchQuery]);

  async function handleCreateCoupon() {
    try {
      await createCoupon.mutateAsync({
        code: editor.code,
        type: editor.type,
        discountType: editor.discountType,
        discountValue: Number(editor.discountValue || 0),
        expiresAt: editor.expiresAt || undefined,
      });

      toast.success("Coupon created");
      setEditorOpen(false);
      setEditor({
        code: "",
        type: "REFERRAL",
        discountType: "FIXED_AMOUNT",
        discountValue: "500",
        expiresAt: "",
      });
    } catch (error) {
      toast.error("Unable to create coupon", {
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      });
    }
  }

  const tabs = [
    { id: "all", label: "All Coupons" },
    { id: "available", label: "Available" },
    { id: "used", label: "Used" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 mt-10 lg:mt-0">
        <DashboardHeader
          title="Discount Coupons"
          subtitle="Live coupon inventory from Ekinpay. Creation is supported; update/archive/delete actions remain disabled until Ekinpay exposes them."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <AdminStatCard label="Total Coupons" value={coupons.length} helper="Live coupons returned by Ekinpay." icon={IconTag} accent="primary" />
          <AdminStatCard label="Available" value={coupons.filter((coupon: Coupon) => !coupon.isUsed).length} helper="Still available for redemption." icon={IconGiftCard} accent="emerald" />
          <AdminStatCard label="Used" value={coupons.filter((coupon: Coupon) => coupon.isUsed).length} helper="Already consumed in the current environment." icon={IconReceipt2} accent="amber" />
          <AdminStatCard label="Expiring Soon" value={coupons.filter((coupon: Coupon) => coupon.expiresAt).length} helper="Rows with explicit expiry timestamps." icon={IconTag} accent="sky" />
        </div>

        <div className="w-full border-t border-border/60 pt-12" />

        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          placeholder="Search code, company, or email..."
          rightElement={
            <Button type="button" onClick={() => setEditorOpen(true)} className="h-10 cursor-pointer rounded-xl bg-primary px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20 hover:bg-primary/90">
              <IconPlus size={16} />
              New Coupon
            </Button>
          }
        />

        {isLoading ? (
          <div className="rounded-3xl border border-white/10 bg-card/40 p-6 text-sm text-foreground/55">
            Loading live coupons...
          </div>
        ) : filteredCoupons.length ? (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="xl:col-span-8">
              <AdminSectionCard title="Coupon Inventory" description="The dashboard now reflects the live coupon collection rather than local Mongo mocks.">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-180 text-left">
                    <thead>
                      <tr className="border-b border-border/60 text-[10px] font-normal uppercase tracking-wide text-foreground/40">
                        <th className="px-2 py-3">Code</th>
                        <th className="px-2 py-3">Company</th>
                        <th className="px-2 py-3">Type</th>
                        <th className="px-2 py-3">Discount</th>
                        <th className="px-2 py-3">Status</th>
                        <th className="px-2 py-3">Expiry</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredCoupons.map((coupon: Coupon) => (
                        <tr key={coupon.id} className="hover:bg-white/5">
                          <td className="px-2 py-4 text-[12px] font-mono text-foreground">{coupon.code || "N/A"}</td>
                          <td className="px-2 py-4">
                            <p className="text-[13px] text-foreground">{coupon.user?.companyName || "No company"}</p>
                            <p className="text-[12px] text-foreground/50">{coupon.user?.email || ""}</p>
                          </td>
                          <td className="px-2 py-4 text-[12px] text-foreground/60">{coupon.type || "N/A"}</td>
                          <td className="px-2 py-4 text-[12px] font-mono text-primary">
                            {coupon.discountType || "N/A"} • {coupon.discountValue || "0"}
                          </td>
                          <td className="px-2 py-4">
                            <AdminStatusBadge label={coupon.isUsed ? "used" : "available"} tone={coupon.isUsed ? "amber" : "emerald"} />
                          </td>
                          <td className="px-2 py-4 text-[12px] font-mono text-foreground/60">{coupon.expiresAt || "No expiry"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </AdminSectionCard>
            </div>

            <div className="space-y-6 xl:col-span-4">
              <AdminSectionCard title="Operations Note" description="Unsupported coupon actions are deliberately disabled instead of faking local CRUD.">
                <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-[12px] text-foreground/65">
                  Ekinpay currently exposes coupon listing and creation in the available API surface here. Editing, archiving, and deletion remain unavailable until Ekinpay publishes matching endpoints.
                </div>
              </AdminSectionCard>
            </div>
          </div>
        ) : (
          <AdminEmptyState icon={IconGiftCard} title="No coupons matched this filter" description="Clear the filter or create a new coupon in Ekinpay." />
        )}
      </div>

      <Modal isOpen={editorOpen} onClose={() => setEditorOpen(false)} title="Create Coupon" size="md">
        <div className="space-y-5">
          <label className="space-y-2 block">
            <span className="text-[10px] font-normal uppercase tracking-wide text-foreground/45">Coupon Code</span>
            <input className={inputClass} value={editor.code} onChange={(event) => setEditor({ ...editor, code: event.target.value.toUpperCase() })} />
          </label>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <label className="space-y-2 block">
              <span className="text-[10px] font-normal uppercase tracking-wide text-foreground/45">Type</span>
              <input className={inputClass} value={editor.type} onChange={(event) => setEditor({ ...editor, type: event.target.value })} />
            </label>
            <label className="space-y-2 block">
              <span className="text-[10px] font-normal uppercase tracking-wide text-foreground/45">Discount Type</span>
              <input className={inputClass} value={editor.discountType} onChange={(event) => setEditor({ ...editor, discountType: event.target.value })} />
            </label>
            <label className="space-y-2 block">
              <span className="text-[10px] font-normal uppercase tracking-wide text-foreground/45">Discount Value</span>
              <input className={inputClass} type="number" value={editor.discountValue} onChange={(event) => setEditor({ ...editor, discountValue: event.target.value })} />
            </label>
            <label className="space-y-2 block">
              <span className="text-[10px] font-normal uppercase tracking-wide text-foreground/45">Expiry</span>
              <input className={inputClass} type="datetime-local" value={editor.expiresAt} onChange={(event) => setEditor({ ...editor, expiresAt: event.target.value })} />
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" onClick={() => setEditorOpen(false)} className="h-10 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-foreground/70 shadow-none hover:bg-white/10">Cancel</Button>
            <Button type="button" onClick={handleCreateCoupon} className="h-10 cursor-pointer rounded-xl bg-primary px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20 hover:bg-primary/90">Create Coupon</Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
