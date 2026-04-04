"use client";

import React, { useMemo, useState } from "react";
import {
  IconPlus,
  IconShieldLock,
  IconTrash,
  IconUserShield,
  IconUsersGroup,
} from "@tabler/icons-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/Modal";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import {
  AdminEmptyState,
  AdminSectionCard,
  AdminStatCard,
  AdminStatusBadge,
} from "@/components/admin/AdminPrimitives";
import {
  useCreateRole,
  useDeleteRole,
  useRoleAssignments,
  useRoles,
  useUpdateRole,
} from "@/lib/hooks/useApi";
import { toast } from "sonner";

type Role = {
  id: string;
  name: string;
  permissions?: string[];
  _count?: { staff?: number };
};

type Staff = {
  id?: string;
  name?: string;
  fullName?: string;
  email?: string;
  roleId?: string;
  role?: { id?: string; name?: string };
  status?: string;
  phone?: string;
};

type RoleEditor = {
  id?: string;
  name: string;
  permissions: string;
};

export default function AdminPermissionsPage() {
  const [activeTab, setActiveTab] = useState("roles");
  const [searchQuery, setSearchQuery] = useState("");
  const [editor, setEditor] = useState<RoleEditor | null>(null);
  const [roleToDelete, setRoleToDelete] = useState<Role | null>(null);

  const { data: roles = [], isLoading: rolesLoading } = useRoles();
  const { data: staff = [], isLoading: staffLoading } = useRoleAssignments();
  const createRole = useCreateRole();
  const updateRole = useUpdateRole();
  const deleteRole = useDeleteRole();

  const filteredRoles = useMemo(() => {
    return roles.filter((role: Role) =>
      `${role.name} ${(role.permissions || []).join(" ")}`.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [roles, searchQuery]);

  const filteredStaff = useMemo(() => {
    return staff.filter((member: Staff) =>
      `${member.name || member.fullName || ""} ${member.email || ""} ${member.role?.name || ""}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, staff]);

  const permissionCount = useMemo(() => {
    return new Set(roles.flatMap((role: Role) => role.permissions || [])).size;
  }, [roles]);

  async function handleSaveRole() {
    if (!editor?.name.trim()) {
      toast.error("Role name is required");
      return;
    }

    const payload = {
      name: editor.name,
      permissions: editor.permissions
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };

    try {
      if (editor.id) {
        await updateRole.mutateAsync({ id: editor.id, payload });
        toast.success("Role updated");
      } else {
        await createRole.mutateAsync(payload);
        toast.success("Role created");
      }

      setEditor(null);
    } catch (error) {
      toast.error("Unable to save role", {
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      });
    }
  }

  async function handleDeleteRole() {
    if (!roleToDelete) {
      return;
    }

    try {
      await deleteRole.mutateAsync(roleToDelete.id);
      toast.success(`Deleted ${roleToDelete.name}`);
      setRoleToDelete(null);
    } catch (error) {
      toast.error("Unable to delete role", {
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      });
    }
  }

  const tabs = [
    { id: "roles", label: "Roles" },
    { id: "assignments", label: "Assignments" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 mt-10 lg:mt-0">
        <DashboardHeader
          title="Permissions & Roles"
          subtitle="Live role templates from Ekinpay plus the current staff-role assignments."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <AdminStatCard label="Role Templates" value={roles.length} helper="Live role records in Ekinpay." icon={IconShieldLock} accent="primary" />
          <AdminStatCard label="Permission Rules" value={permissionCount} helper="Unique permission strings assigned across roles." icon={IconUserShield} accent="emerald" />
          <AdminStatCard label="Staff Assignments" value={staff.length} helper="Current operator records returned by Ekinpay." icon={IconUsersGroup} accent="amber" />
          <AdminStatCard label="Active Staff" value={staff.filter((member: Staff) => String(member.status || "").toLowerCase() === "active").length} helper="Staff rows currently marked active." icon={IconShieldLock} accent="sky" />
        </div>

        <div className="w-full border-t border-border/60 pt-12" />

        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          placeholder="Search roles, permissions, or staff..."
          rightElement={
            activeTab === "roles" ? (
              <Button
                type="button"
                onClick={() => setEditor({ name: "", permissions: "" })}
                className="h-10 cursor-pointer rounded-xl bg-primary px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20 hover:bg-primary/90"
              >
                <IconPlus size={16} />
                New Role
              </Button>
            ) : undefined
          }
        />

        {activeTab === "roles" ? (
          filteredRoles.length ? (
            <AdminSectionCard title="Role Templates" description="Edit the live super-admin role definitions returned by Ekinpay.">
              <div className="overflow-x-auto">
                <table className="w-full min-w-180 text-left">
                  <thead>
                    <tr className="border-b border-border/60 text-[10px] font-normal uppercase tracking-wide text-foreground/40">
                      <th className="px-2 py-3">Role</th>
                      <th className="px-2 py-3">Permissions</th>
                      <th className="px-2 py-3">Assignments</th>
                      <th className="px-2 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredRoles.map((role: Role) => (
                      <tr key={role.id} className="hover:bg-white/5">
                        <td className="px-2 py-4">
                          <p className="text-[13px] font-normal tracking-[0.08em] text-foreground">{role.name}</p>
                          <p className="text-[12px] text-foreground/50">ID: {role.id}</p>
                        </td>
                        <td className="px-2 py-4">
                          <div className="flex flex-wrap gap-2">
                            {(role.permissions || []).map((permission) => (
                              <AdminStatusBadge key={permission} label={permission} tone="muted" />
                            ))}
                          </div>
                        </td>
                        <td className="px-2 py-4 text-[12px] font-mono text-foreground/60">
                          {Number(role._count?.staff || 0).toLocaleString()}
                        </td>
                        <td className="px-2 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              type="button"
                              onClick={() =>
                                setEditor({
                                  id: role.id,
                                  name: role.name,
                                  permissions: (role.permissions || []).join(", "),
                                })
                              }
                              className="h-9 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-foreground/70 shadow-none hover:bg-white/10"
                            >
                              Edit
                            </Button>
                            <Button
                              type="button"
                              onClick={() => setRoleToDelete(role)}
                              className="h-9 cursor-pointer rounded-xl bg-rose-500 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-white shadow-lg shadow-rose-500/20 hover:bg-rose-600"
                            >
                              <IconTrash size={15} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </AdminSectionCard>
          ) : (
            <AdminEmptyState icon={IconShieldLock} title="No roles matched this filter" description="Try a broader search term or create a new role." />
          )
        ) : null}

        {activeTab === "assignments" ? (
          filteredStaff.length ? (
            <AdminSectionCard title="Staff Assignments" description="Staff records are sourced directly from the live Ekinpay staff endpoint.">
              <div className="overflow-x-auto">
                <table className="w-full min-w-180 text-left">
                  <thead>
                    <tr className="border-b border-border/60 text-[10px] font-normal uppercase tracking-wide text-foreground/40">
                      <th className="px-2 py-3">Operator</th>
                      <th className="px-2 py-3">Role</th>
                      <th className="px-2 py-3">Status</th>
                      <th className="px-2 py-3">Phone</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredStaff.map((member: Staff, index: number) => (
                      <tr key={member.id || index} className="hover:bg-white/5">
                        <td className="px-2 py-4">
                          <p className="text-[13px] font-normal tracking-[0.08em] text-foreground">
                            {member.name || member.fullName || "Unnamed"}
                          </p>
                          <p className="text-[12px] text-foreground/50">{member.email || "No email"}</p>
                        </td>
                        <td className="px-2 py-4 text-[12px] text-foreground/60">
                          {member.role?.name || member.roleId || "Unassigned"}
                        </td>
                        <td className="px-2 py-4">
                          <AdminStatusBadge label={String(member.status || "unknown")} tone={String(member.status || "").toLowerCase() === "active" ? "emerald" : "muted"} />
                        </td>
                        <td className="px-2 py-4 text-[12px] font-mono text-foreground/60">
                          {member.phone || "N/A"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </AdminSectionCard>
          ) : (
            <AdminEmptyState icon={IconUsersGroup} title="No staff matched this filter" description="Clear the search term to inspect the current staff roster." />
          )
        ) : null}

        {(rolesLoading || staffLoading) && (
          <div className="rounded-3xl border border-white/10 bg-card/40 p-6 text-sm text-foreground/55">
            Refreshing live roles and assignments...
          </div>
        )}
      </div>

      <Modal isOpen={Boolean(editor)} onClose={() => setEditor(null)} title={editor?.id ? "Edit Role" : "Create Role"} size="md">
        {editor ? (
          <div className="space-y-5">
            <label className="space-y-2 block">
              <span className="text-[10px] font-normal uppercase tracking-wide text-foreground/45">Role Name</span>
              <input
                className="h-11 w-full rounded-2xl border border-white/10 bg-background/40 px-4 text-[13px] text-foreground outline-none transition-all focus:border-primary/30 focus:ring-1 focus:ring-primary/30"
                value={editor.name}
                onChange={(event) => setEditor({ ...editor, name: event.target.value })}
              />
            </label>
            <label className="space-y-2 block">
              <span className="text-[10px] font-normal uppercase tracking-wide text-foreground/45">Permissions</span>
              <textarea
                rows={5}
                className="w-full rounded-2xl border border-white/10 bg-background/40 px-4 py-3 text-[13px] text-foreground outline-none transition-all focus:border-primary/30 focus:ring-1 focus:ring-primary/30"
                value={editor.permissions}
                onChange={(event) => setEditor({ ...editor, permissions: event.target.value })}
                placeholder="companies.view, plans.manage, referrals.manage"
              />
            </label>
            <div className="flex justify-end gap-2">
              <Button type="button" onClick={() => setEditor(null)} className="h-10 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-foreground/70 shadow-none hover:bg-white/10">Cancel</Button>
              <Button type="button" onClick={handleSaveRole} className="h-10 cursor-pointer rounded-xl bg-primary px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20 hover:bg-primary/90">Save Role</Button>
            </div>
          </div>
        ) : null}
      </Modal>

      <ConfirmationModal
        isOpen={Boolean(roleToDelete)}
        onClose={() => setRoleToDelete(null)}
        onConfirm={handleDeleteRole}
        title="Delete Role Template"
        message="Delete this live role from Ekinpay? Any staff still linked to it may need manual reassignment afterward."
        confirmLabel="Delete Role"
        cancelLabel="Cancel"
        variant="danger"
      />
    </DashboardLayout>
  );
}
