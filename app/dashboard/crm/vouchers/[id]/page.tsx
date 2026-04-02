"use client";

import React from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { IconArrowLeft, IconCopy, IconTrash } from "@tabler/icons-react";
import { useParams, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

type VoucherCode = {
  id?: string | number;
  code?: string;
  status?: string;
  usedBy?: string;
  createdAt?: string;
};

type VoucherDetail = {
  packageName?: string;
  price?: string | number;
  validity?: string;
  createdAt?: string;
  totalVouchers?: number;
  unused?: number;
  used?: number;
  codes?: VoucherCode[];
};

export default function VoucherDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);
  const [selectedCode, setSelectedCode] = React.useState<VoucherCode | null>(null);

  const { data: voucher, isLoading } = useQuery<VoucherDetail>({
    queryKey: ["voucher", params.id],
    queryFn: async () => {
      const response = await fetch(`/api/v1/vouchers/${params.id}`);
      const json = await response.json();
      return json.data;
    },
  });

  const codes = voucher?.codes || [];

  const deleteMutation = useMutation({
    mutationFn: async (codeId?: string) => {
      if (!codeId) {
        return fetch(`/api/v1/vouchers/${params.id}`, { method: "DELETE" });
      }

      return fetch(`/api/v1/vouchers/${params.id}`, {
        method: "PATCH",
        body: JSON.stringify({ removeCodeId: codeId }),
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["voucher", params.id] });
      await queryClient.invalidateQueries({ queryKey: ["vouchers"] });
    },
  });

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success("Code copied to clipboard", { position: "bottom-right" });
  };

  const handleDelete = async () => {
    if (selectedCode?.id) {
      await deleteMutation.mutateAsync(String(selectedCode.id));
      setIsDeleteModalOpen(false);
      setSelectedCode(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <h2 className="text-xl font-normal tracking-[0.12em] text-foreground">
            Vouchers for Package: {voucher?.packageName || "Loading..."}
          </h2>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => router.push("/dashboard/crm/vouchers")}
              className="h-9 px-4 rounded-xl border-white/10 hover:bg-white/5 text-xs font-normal tracking-[0.18em] gap-2 flex"
            >
              <IconArrowLeft size={16} /> Back to Vouchers
            </Button>
            <Button
              onClick={() => {
                setSelectedCode(null);
                setIsDeleteModalOpen(true);
              }}
              className="h-9 px-4 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-normal tracking-[0.18em] gap-2 flex transition-all shadow-lg shadow-red-500/20"
            >
              <IconTrash size={16} /> Delete Package
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4 bg-card border border-white/10 dark:border-border/60 rounded-2xl p-6 shadow-sm flex flex-col justify-center">
            <h3 className="text-[13px] font-normal tracking-[0.12em] text-foreground/80 mb-4">Package Details</h3>
            <div className="space-y-3">
              <p className="text-sm"><span className="font-normal tracking-[0.08em] text-foreground/60 mr-2">Name:</span>{voucher?.packageName || "-"}</p>
              <p className="text-sm"><span className="font-normal tracking-[0.08em] text-foreground/60 mr-2">Price:</span><span className="font-mono">{voucher?.price || "-"}</span></p>
              <p className="text-sm"><span className="font-normal tracking-[0.08em] text-foreground/60 mr-2">Validity:</span>{voucher?.validity || "-"}</p>
            </div>
          </div>

          <div className="lg:col-span-8 bg-card border border-white/10 dark:border-border/60 rounded-2xl p-6 shadow-sm flex flex-col justify-center">
            <h3 className="text-[13px] font-normal tracking-[0.12em] text-foreground/80 mb-4">Voucher Statistics</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="bg-background/40 border border-border/60 rounded-xl p-5">
                <span className="text-3xl font-mono font-normal tracking-[0.06em] block mb-1">{voucher?.totalVouchers || codes.length || 0}</span>
                <span className="text-xs text-foreground/50">Total Vouchers</span>
              </div>
              <div className="bg-background/40 border border-border/60 rounded-xl p-5">
                <span className="text-3xl font-mono font-normal tracking-[0.06em] block mb-1">{voucher?.unused ?? codes.filter((code: VoucherCode) => code.status === "Unused").length}</span>
                <span className="text-xs text-foreground/50">Unused Vouchers</span>
              </div>
              <div className="bg-background/40 border border-border/60 rounded-xl p-5">
                <span className="text-3xl font-mono font-normal tracking-[0.06em] block mb-1">{voucher?.used ?? codes.filter((code: VoucherCode) => code.status === "Used").length}</span>
                <span className="text-xs text-foreground/50">Used Vouchers</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 dark:border-border/60">
                  <th className="px-6 py-4 text-[11px] font-normal text-foreground/50 uppercase tracking-[0.2em]">Code</th>
                  <th className="px-6 py-4 text-[11px] font-normal text-foreground/50 uppercase tracking-[0.2em]">Status</th>
                  <th className="px-6 py-4 text-[11px] font-normal text-foreground/50 uppercase tracking-[0.2em]">Used By</th>
                  <th className="px-6 py-4 text-[11px] font-normal text-foreground/50 uppercase tracking-[0.2em]">Created At</th>
                  <th className="px-6 py-4 text-[11px] font-normal text-foreground/50 uppercase tracking-[0.2em] text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-foreground/50 text-sm">Loading voucher details...</td>
                  </tr>
                ) : codes.length ? (
                  codes.map((item: VoucherCode) => (
                    <tr key={item.id || item.code} className="group hover:bg-primary/2 transition-all duration-300">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="text-[13px] font-mono text-foreground">{item.code}</span>
                          <button onClick={() => item.code && handleCopyCode(item.code)} className="text-primary hover:text-primary-hover transition-colors">
                            <IconCopy size={14} />
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn("inline-flex items-center justify-center px-2 py-0.5 rounded text-[11px] font-normal tracking-[0.12em]", item.status === "Used" ? "bg-amber-500/10 text-amber-500" : "bg-green-500/10 text-green-500")}>
                          {item.status || "Unused"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[13px] font-mono text-foreground/60 truncate max-w-[150px]">{item.usedBy || "N/A"}</td>
                      <td className="px-6 py-4 text-[13px] font-mono text-foreground/60">{item.createdAt || voucher?.createdAt || "N/A"}</td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => {
                            setSelectedCode(item);
                            setIsDeleteModalOpen(true);
                          }}
                          className="p-1.5 rounded bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                        >
                          <IconTrash size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-foreground/50 text-sm">No voucher codes are available for this package yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
        title={selectedCode ? "Delete Voucher Code" : "Delete Voucher Package"}
        message={selectedCode ? `Are you sure you want to delete voucher ${selectedCode.code}?` : "Are you sure you want to delete this voucher package?"}
        confirmLabel="Confirm Delete"
      />
    </DashboardLayout>
  );
}

