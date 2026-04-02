"use client";

import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { IconPlus, IconLoader2 } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { VoucherModal } from "@/components/crm/VoucherModal";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export default function VouchersPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: apiVouchers, isLoading } = useQuery<any[]>({
    queryKey: ["vouchers"],
    queryFn: async () => {
      const res = await fetch("/api/v1/vouchers");
      const json = await res.json();
      return json.data || [];
    },
  });

  const vouchers = apiVouchers || [];

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isVoucherModalOpen, setIsVoucherModalOpen] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState<any>(null);

  const deleteMutation = useMutation({
    mutationFn: async (id: string | "ALL_USED") => {
      if (id === "ALL_USED") {
        return;
      }
      return fetch(`/api/v1/vouchers/${id}`, { method: "DELETE" });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["vouchers"] }),
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return fetch("/api/v1/vouchers", {
        method: "POST",
        body: JSON.stringify({
          packageName: data.package,
          price: data.package === "Koboleh" ? 5 : 20,
          validity: "Dynamic",
          totalVouchers: parseInt(data.numberOfVouchers) || 1,
          used: 0,
          unused: parseInt(data.numberOfVouchers) || 1,
        }),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["vouchers"] }),
  });

  const openDeleteModal = (voucher: any) => {
    setSelectedVoucher(voucher);
    setIsDeleteModalOpen(true);
  };

  const openDeleteAllUsedModal = () => {
    setSelectedVoucher("ALL_USED");
    setIsDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(selectedVoucher?.id || "ALL_USED");
      setIsDeleteModalOpen(false);
      toast.success(
        selectedVoucher === "ALL_USED"
          ? "All Used Vouchers Deleted"
          : "Voucher Package Deleted Successfully",
      );
      setSelectedVoucher(null);
    } catch {
      toast.error("Failed to delete vouchers");
    }
  };

  const handleCreateVoucher = async (data: any) => {
    try {
      await createMutation.mutateAsync(data);
      setIsVoucherModalOpen(false);
      toast.success("Vouchers Generated Successfully");
    } catch {
      toast.error("Failed to generate vouchers");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader subtitle="Manage internet voucher packages" />

        {/* Header Actions */}
        <div className="flex items-center justify-end gap-3 mb-4">
          <Button
            onClick={() => setIsVoucherModalOpen(true)}
            className="h-10 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-medium uppercase tracking-wider gap-2 px-5 shadow-lg shadow-primary/20 transition-all"
          >
            <IconPlus size={18} /> Generate Voucher
          </Button>
          <Button
            onClick={openDeleteAllUsedModal}
            className="h-10 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-medium uppercase tracking-wider gap-2 px-5 shadow-lg shadow-red-500/20 transition-all"
          >
            Delete All Used Vouchers
          </Button>
        </div>

        {/* Table Container */}
        <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 dark:border-border/60">
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                    Package Name
                  </th>
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                    Price
                  </th>
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                    Validity
                  </th>
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                    Total Vouchers
                  </th>
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                    Used
                  </th>
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                    Unused
                  </th>
                  <th className="px-6 py-4 text-[11px] font-medium text-foreground/50 uppercase tracking-[0.2em]">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-8 text-center text-foreground/50 text-sm"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <IconLoader2 className="animate-spin w-4 h-4" /> Loading
                        vouchers...
                      </div>
                    </td>
                  </tr>
                ) : vouchers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-8 text-center text-foreground/50 text-sm"
                    >
                      No vouchers found.
                    </td>
                  </tr>
                ) : (
                  vouchers.map((voucher: any, i: number) => (
                    <tr
                      key={voucher.id || i}
                      onClick={() =>
                        router.push(
                          `/dashboard/crm/vouchers/${voucher.id || i}`,
                        )
                      }
                      className="group hover:bg-primary/2 transition-all duration-300 cursor-pointer"
                    >
                      <td className="px-6 py-4">
                        <span className="text-[13px] font-normal text-foreground group-hover:text-primary transition-colors">
                          {voucher.packageName}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[13px] font-mono text-foreground/60">
                        {voucher.price}
                      </td>
                      <td className="px-6 py-4 text-[13px] text-foreground/60">
                        {voucher.validity}
                      </td>
                      <td className="px-6 py-4 text-[13px] font-mono text-foreground/60">
                        {voucher.totalVouchers}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center justify-center min-w-[24px] px-2 py-1 bg-amber-500/10 text-amber-500 text-[11px] font-mono rounded">
                          {voucher.used}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center justify-center min-w-[24px] px-2 py-1 bg-green-500/10 text-green-500 text-[11px] font-mono rounded">
                          {voucher.unused}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(
                                `/dashboard/crm/vouchers/${voucher.id}`,
                              );
                            }}
                            className="px-3 py-1.5 rounded bg-teal-500/10 text-teal-500 text-xs font-medium hover:bg-teal-500/20 transition-colors cursor-pointer"
                          >
                            View Vouchers
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openDeleteModal(voucher);
                            }}
                            className="px-3 py-1.5 rounded bg-red-500/10 text-red-500 text-xs font-medium hover:bg-red-500/20 transition-colors cursor-pointer"
                          >
                            Delete All
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <VoucherModal
        isOpen={isVoucherModalOpen}
        onClose={() => setIsVoucherModalOpen(false)}
        onSubmit={handleCreateVoucher}
        isLoading={createMutation.isPending}
      />

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
        title={
          selectedVoucher === "ALL_USED"
            ? "Delete All Used Vouchers"
            : "Delete Package"
        }
        message={
          selectedVoucher === "ALL_USED"
            ? "Are you sure you want to delete all used vouchers? This action cannot be undone."
            : `Are you sure you want to delete package ${selectedVoucher?.packageName}?`
        }
        confirmLabel="Confirm Delete"
      />
    </DashboardLayout>
  );
}
