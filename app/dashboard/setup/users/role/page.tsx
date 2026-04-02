"use client";

import React, { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { Button } from "@/components/ui/button";
import { IconPlus, IconShield } from "@tabler/icons-react";
import { toast } from "sonner";
import {
  useCreateDashboardItem,
  useDashboardCollection,
} from "@/lib/hooks/useApi";

type RoleRecord = {
  _id?: string;
  id?: string | number;
  name?: string;
  permissions?: string[];
};

type CreateRoleData = {
  name: string;
  permissions: string[];
};

const ALL_PERMISSIONS = [
  "manage invoice",
  "show invoice",
  "manage customer",
  "create customer",
  "show customer",
  "manage transaction",
  "manage lead",
  "create lead",
  "delete lead",
  "manage nas",
  "create nas",
  "manage package",
  "show package",
  "create sms template",
  "manage voucher",
  "show voucher",
  "manage ticket",
  "create ticket",
  "show ticket",
  "deposit customer",
  "update extend customer",
  "change plan customer",
  "send sms customer",
  "add child account customer",
  "resolve payment customer",
  "send message",
  "show transaction",
];

function CreateRoleModal({
  onClose,
  onSubmit,
  isLoading,
}: {
  onClose: () => void;
  onSubmit: (data: CreateRoleData) => void;
  isLoading: boolean;
}) {
  const [roleName, setRoleName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const toggle = (permission: string) =>
    setSelected((prev) =>
      prev.includes(permission)
        ? prev.filter((item) => item !== permission)
        : [...prev, permission],
    );
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-card border border-white/10 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="px-6 py-5 border-b border-white/10">
          <h2 className="text-base font-normal tracking-[0.12em] text-foreground">Create Role</h2>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit({ name: roleName, permissions: selected });
          }}
          className="p-6 space-y-5 overflow-y-auto"
        >
          <input
            required
            value={roleName}
            onChange={(e) => setRoleName(e.target.value)}
            placeholder="Role name"
            className="w-full bg-background/60 border border-white/10 rounded-xl px-4 py-2 text-sm"
          />
          <div className="flex flex-wrap gap-2">
            {ALL_PERMISSIONS.map((permission) => (
              <button
                key={permission}
                type="button"
                onClick={() => toggle(permission)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11.5px] font-normal tracking-[0.08em] border transition-all cursor-pointer ${selected.includes(permission) ? "bg-primary/15 text-primary border-primary/30 shadow-sm" : "bg-white/5 text-foreground/50 border-white/10 hover:border-primary/20 hover:text-foreground/70"}`}
              >
                {selected.includes(permission) && <IconShield size={11} />}
                {permission}
              </button>
            ))}
          </div>
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="rounded-xl px-5 border-white/10 bg-white/5 text-foreground/70 hover:bg-white/10 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="rounded-xl px-6 bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 cursor-pointer"
            >
              {isLoading ? "Creating..." : "Create Role"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function RolePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const { data: roles = [], isLoading } = useDashboardCollection<RoleRecord>("roles", {
    limit: 500,
  });
  const createMutation = useCreateDashboardItem<RoleRecord, CreateRoleData>("roles");
  const filtered = useMemo(
    () =>
      roles.filter(
        (role) =>
          !searchQuery ||
          JSON.stringify(role)
            .toLowerCase()
            .includes(searchQuery.toLowerCase()),
      ),
    [roles, searchQuery],
  );

  const handleCreate = async (data: CreateRoleData) => {
    try {
      await createMutation.mutateAsync(data);
      setShowModal(false);
      toast.success("Role Created", {
        description: `"${data.name}" role created.`,
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create role",
      );
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader
          title="Roles & Permissions"
          subtitle="Define access roles, permission groups, and operational boundaries."
        />
        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          placeholder="Search roles..."
          tabs={[]}
          activeTab=""
          onTabChange={() => {}}
          rightElement={
            <Button
              onClick={() => setShowModal(true)}
              className="bg-primary hover:bg-primary/90 text-white rounded-xl px-4 h-9 shadow-lg shadow-primary/20 gap-2 cursor-pointer text-sm whitespace-nowrap ml-2"
            >
              <IconPlus size={15} /> Create New Role
            </Button>
          }
        />
        <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl overflow-hidden shadow-default">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 dark:border-border/60">
                  <th className="px-6 py-4 text-[11px] font-normal text-foreground/60 uppercase tracking-[0.18em] w-36">
                    Role
                  </th>
                  <th className="px-6 py-4 text-[11px] font-normal text-foreground/60 uppercase tracking-[0.18em]">
                    Permissions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={2}
                      className="px-6 py-10 text-center text-foreground/50 text-sm"
                    >
                      Loading roles...
                    </td>
                  </tr>
                ) : (
                  filtered.map((role: RoleRecord) => (
                    <tr
                      key={role._id || role.id}
                      className="hover:bg-white/3 transition-colors group"
                    >
                      <td className="px-6 py-5 align-top">
                        <span className="text-[13px] font-normal tracking-[0.08em] text-foreground capitalize">
                          {role.name}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-wrap gap-1.5">
                          {(role.permissions || []).map(
                            (permission: string) => (
                              <span
                                key={permission}
                                className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-normal tracking-[0.12em] bg-primary/10 text-primary border border-primary/20"
                              >
                                {permission}
                              </span>
                            ),
                          )}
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
      {showModal && (
        <CreateRoleModal
          onClose={() => setShowModal(false)}
          onSubmit={handleCreate}
          isLoading={createMutation.isPending}
        />
      )}
    </DashboardLayout>
  );
}
