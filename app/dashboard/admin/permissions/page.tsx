"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  IconPlus,
  IconShieldLock,
  IconUsersGroup,
  IconUserShield,
  IconCopy,
  IconTrash,
  IconEdit,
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
  createMockRoleAssignments,
  createMockRoleTemplates,
  permissionCatalog,
  RoleAssignment,
  RoleTemplate,
} from "@/lib/mock-data/super-admin";
import { cn } from "@/lib/utils";
import { usePersistedState } from "@/hooks/use-persisted-state";

const inputClass =
  "h-11 w-full rounded-2xl border border-white/10 bg-background/40 px-4 text-[13px] font-normal tracking-[0.08em] text-foreground outline-none transition-all focus:border-primary/30 focus:ring-1 focus:ring-primary/30";
const labelClass = "text-[10px] font-normal uppercase tracking-wide text-foreground/45";

function emptyRole(): RoleTemplate {
  return {
    id: `role-${Date.now()}`,
    name: "",
    description: "",
    accent: "primary",
    scope: "platform",
    system: false,
    assignments: 0,
    permissionIds: [],
  };
}

export default function AdminPermissionsPage() {
  const [activeTab, setActiveTab] = useState("roles");
  const [searchQuery, setSearchQuery] = useState("");
  const [roles, setRoles] = usePersistedState<RoleTemplate[]>(
    "future-admin-role-templates",
    createMockRoleTemplates()
  );
  const [assignments, setAssignments] = usePersistedState<RoleAssignment[]>(
    "future-admin-role-assignments",
    createMockRoleAssignments()
  );
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [isBooting, setIsBooting] = useState(true);
  const [roleEditor, setRoleEditor] = useState<RoleTemplate | null>(null);
  const [assignmentEditor, setAssignmentEditor] = useState<RoleAssignment | null>(null);
  const [roleToDelete, setRoleToDelete] = useState<RoleTemplate | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsBooting(false), 450);
    return () => window.clearTimeout(timer);
  }, []);

  const filteredRoles = useMemo(
    () =>
      roles.filter((role) =>
        `${role.name} ${role.description}`.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [roles, searchQuery]
  );

  const filteredAssignments = useMemo(
    () =>
      assignments.filter((assignment) =>
        `${assignment.fullName} ${assignment.email} ${assignment.scopeLabel}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      ),
    [assignments, searchQuery]
  );

  const activeRoleId =
    (selectedRoleId && roles.some((role) => role.id === selectedRoleId) ? selectedRoleId : null) ??
    filteredRoles[0]?.id ??
    roles[0]?.id ??
    null;

  const selectedRole = roles.find((role) => role.id === activeRoleId) ?? null;

  const groupedPermissions = useMemo(() => {
    if (!selectedRole) return [];
    return Array.from(
      permissionCatalog
        .filter((permission) => selectedRole.permissionIds.includes(permission.id))
        .reduce((map, permission) => {
          const list = map.get(permission.domain) ?? [];
          list.push(permission);
          map.set(permission.domain, list);
          return map;
        }, new Map<string, typeof permissionCatalog>())
    );
  }, [selectedRole]);

  const saveRole = () => {
    if (!roleEditor || !roleEditor.name.trim()) {
      toast.error("Role name is required");
      return;
    }

    setRoles((current) => {
      const exists = current.some((item) => item.id === roleEditor.id);
      const next = exists
        ? current.map((item) => (item.id === roleEditor.id ? roleEditor : item))
        : [roleEditor, ...current];
      return next;
    });
    setSelectedRoleId(roleEditor.id);
    setRoleEditor(null);
    toast.success("Role template saved");
  };

  const cloneRole = (role: RoleTemplate) => {
    setRoleEditor({
      ...role,
      id: `role-${Date.now()}`,
      name: `${role.name} Copy`,
      system: false,
      assignments: 0,
      permissionIds: [...role.permissionIds],
    });
  };

  const deleteRole = () => {
    if (!roleToDelete) return;
    setRoles((current) => current.filter((item) => item.id !== roleToDelete.id));
    setAssignments((current) =>
      current.map((assignment) =>
        assignment.roleId === roleToDelete.id
          ? { ...assignment, roleId: "role-company-success" }
          : assignment
      )
    );
    setRoleToDelete(null);
    toast.success("Role removed");
  };

  const saveAssignment = () => {
    if (!assignmentEditor) return;
    setAssignments((current) =>
      current.map((item) => (item.id === assignmentEditor.id ? assignmentEditor : item))
    );
    setAssignmentEditor(null);
    toast.success("Assignment updated");
  };

  const tabs = [
    { id: "roles", label: "Roles" },
    { id: "catalog", label: "Permission Catalog" },
    { id: "assignments", label: "Assignments" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 mt-10 lg:mt-0">
        {isBooting ? (
          <AdminPageSkeleton stats={4} sections={2} />
        ) : (
          <>
            <DashboardHeader title="Permissions & Roles" subtitle="Platform access design, operator assignments, and reusable role templates." />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              <AdminStatCard label="Role Templates" value={roles.length} helper="System and custom role patterns." icon={IconShieldLock} accent="primary" />
              <AdminStatCard label="Permission Rules" value={permissionCatalog.length} helper="Capabilities available for assignment." icon={IconUserShield} accent="emerald" />
              <AdminStatCard label="Active Assignments" value={assignments.filter((item) => item.status === "active").length} helper="Operators currently using assigned roles." icon={IconUsersGroup} accent="amber" />
              <AdminStatCard label="Protected Roles" value={roles.filter((item) => item.system).length} helper="Deletion is blocked for system templates." icon={IconShieldLock} accent="sky" />
            </div>

            <div className="w-full border-t border-border/60 pt-12" />

            <SearchFilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              tabs={tabs}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              placeholder="Search roles, people, or descriptions..."
              rightElement={
                <Button
                  type="button"
                  onClick={() => setRoleEditor(emptyRole())}
                  className="h-10 cursor-pointer rounded-xl bg-primary px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20 hover:bg-primary/90"
                >
                  <IconPlus size={16} />
                  New Role
                </Button>
              }
            />

            {activeTab === "roles" ? (
              filteredRoles.length ? (
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                  <div className="space-y-4 xl:col-span-5">
                    {filteredRoles.map((role) => {
                      const isActive = activeRoleId === role.id;
                      return (
                        <button
                          key={role.id}
                          type="button"
                          onClick={() => setSelectedRoleId(role.id)}
                          className={cn(
                            "w-full cursor-pointer rounded-3xl border p-5 text-left transition-all",
                            isActive
                              ? "border-primary/30 bg-primary/10 shadow-lg shadow-primary/10"
                              : "border-border/60 bg-card/40 hover:border-primary/20 hover:bg-white/5"
                          )}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="space-y-2">
                              <div className="flex flex-wrap gap-2">
                                <AdminStatusBadge label={role.scope} tone="muted" />
                                {role.system ? <AdminStatusBadge label="system" tone="primary" /> : null}
                              </div>
                              <p className="text-[15px] font-normal tracking-wide text-foreground">{role.name}</p>
                              <p className="text-[12px] font-normal tracking-[0.08em] text-foreground/55">{role.description}</p>
                            </div>
                            <div className="text-right text-[12px] font-normal tracking-[0.08em] text-foreground/55">
                              <p>{role.permissionIds.length} rules</p>
                              <p>{role.assignments} members</p>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="xl:col-span-7">
                    {selectedRole ? (
                      <AdminSectionCard
                        title={selectedRole.name}
                        description={selectedRole.description}
                        action={
                          <div className="flex flex-wrap gap-2">
                            <Button type="button" onClick={() => setRoleEditor({ ...selectedRole, permissionIds: [...selectedRole.permissionIds] })} className="h-10 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-foreground/70 shadow-none hover:bg-white/10"><IconEdit size={16} /> Edit</Button>
                            <Button type="button" onClick={() => cloneRole(selectedRole)} className="h-10 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-foreground/70 shadow-none hover:bg-white/10"><IconCopy size={16} /> Clone</Button>
                            <Button type="button" disabled={selectedRole.system} onClick={() => setRoleToDelete(selectedRole)} className="h-10 cursor-pointer rounded-xl bg-rose-500 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-white shadow-lg shadow-rose-500/20 hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-50"><IconTrash size={16} /> Delete</Button>
                          </div>
                        }
                      >
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                          <div className="space-y-4 rounded-2xl border border-white/10 bg-background/25 p-4">
                            <p className={labelClass}>Summary</p>
                            <div className="space-y-2 text-[12px] font-normal tracking-[0.08em] text-foreground/60">
                              <p>Scope: {selectedRole.scope}</p>
                              <p>Members: {selectedRole.assignments}</p>
                              <p>Protected: {selectedRole.system ? "Yes" : "No"}</p>
                            </div>
                          </div>
                          <div className="space-y-4 rounded-2xl border border-white/10 bg-background/25 p-4">
                            <p className={labelClass}>Permission Domains</p>
                            <div className="flex flex-wrap gap-2">
                              {groupedPermissions.map(([domain]) => (
                                <AdminStatusBadge key={domain} label={domain} tone="muted" />
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="mt-6 space-y-4">
                          {groupedPermissions.map(([domain, items]) => (
                            <div key={domain} className="rounded-2xl border border-white/10 bg-background/25 p-4">
                              <p className="text-[11px] font-normal uppercase tracking-wide text-foreground/40">{domain}</p>
                              <div className="mt-3 flex flex-wrap gap-2">
                                {items.map((permission) => (
                                  <div key={permission.id} className="rounded-xl border border-primary/15 bg-primary/10 px-3 py-2">
                                    <p className="text-[12px] font-normal tracking-[0.08em] text-foreground">{permission.label}</p>
                                    <p className="mt-1 text-[11px] font-normal tracking-[0.08em] text-foreground/50">{permission.description}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </AdminSectionCard>
                    ) : null}
                  </div>
                </div>
              ) : (
                <AdminEmptyState icon={IconShieldLock} title="No roles matched this filter" description="Try a broader search term or create a new template for the workflow you have in mind." />
              )
            ) : null}

            {activeTab === "catalog" ? (
              <AdminSectionCard title="Permission Catalog" description="Use this catalog to review the building blocks used by the role templates above.">
                <div className="space-y-4">
                  {Array.from(
                    permissionCatalog.reduce((map, permission) => {
                      const list = map.get(permission.domain) ?? [];
                      list.push(permission);
                      map.set(permission.domain, list);
                      return map;
                    }, new Map<string, typeof permissionCatalog>())
                  ).map(([domain, items]) => (
                    <div key={domain} className="rounded-2xl border border-white/10 bg-background/25 p-4">
                      <p className="text-[11px] font-normal uppercase tracking-wide text-foreground/40">{domain}</p>
                      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                        {items.map((permission) => (
                          <div key={permission.id} className="rounded-2xl border border-white/10 bg-card/40 p-4">
                            <p className="text-[13px] font-normal tracking-wide text-foreground">{permission.label}</p>
                            <p className="mt-2 text-[12px] font-normal tracking-[0.08em] text-foreground/55">{permission.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </AdminSectionCard>
            ) : null}

            {activeTab === "assignments" ? (
              filteredAssignments.length ? (
                <AdminSectionCard title="Operator Assignments" description="Review and update who can access each operating area across the platform.">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-190 text-left">
                      <thead>
                        <tr className="border-b border-border/60 text-[10px] font-normal uppercase tracking-wide text-foreground/40">
                          <th className="px-2 py-3">Operator</th>
                          <th className="px-2 py-3">Role</th>
                          <th className="px-2 py-3">Scope</th>
                          <th className="px-2 py-3">Status</th>
                          <th className="px-2 py-3">Last Active</th>
                          <th className="px-2 py-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {filteredAssignments.map((assignment) => {
                          const role = roles.find((item) => item.id === assignment.roleId);
                          const tone = assignment.status === "active" ? "emerald" : assignment.status === "pending" ? "amber" : "rose";
                          return (
                            <tr key={assignment.id} className="hover:bg-white/5">
                              <td className="px-2 py-4">
                                <p className="text-[13px] font-normal tracking-[0.08em] text-foreground">{assignment.fullName}</p>
                                <p className="text-[12px] font-normal tracking-[0.08em] text-foreground/50">{assignment.email}</p>
                              </td>
                              <td className="px-2 py-4 text-[12px] font-normal tracking-[0.08em] text-foreground/60">{role?.name ?? "Unassigned"}</td>
                              <td className="px-2 py-4 text-[12px] font-normal tracking-[0.08em] text-foreground/60">{assignment.scopeLabel}</td>
                              <td className="px-2 py-4"><AdminStatusBadge label={assignment.status} tone={tone} /></td>
                              <td className="px-2 py-4 text-[12px] font-normal tracking-[0.08em] text-foreground/60">{assignment.lastActive}</td>
                              <td className="px-2 py-4 text-right">
                                <Button type="button" onClick={() => setAssignmentEditor({ ...assignment })} className="h-9 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-foreground/70 shadow-none hover:bg-white/10">Reassign</Button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </AdminSectionCard>
              ) : (
                <AdminEmptyState icon={IconUsersGroup} title="No assignments matched this filter" description="Clear the search term to review the current operator roster." />
              )
            ) : null}
          </>
        )}
      </div>

      <Modal isOpen={Boolean(roleEditor)} onClose={() => setRoleEditor(null)} title={roleEditor?.name ? "Edit Role Template" : "Create Role Template"} size="lg">
        {roleEditor ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <label className="space-y-2"><span className={labelClass}>Role Name</span><input className={inputClass} value={roleEditor.name} onChange={(event) => setRoleEditor({ ...roleEditor, name: event.target.value })} /></label>
              <label className="space-y-2"><span className={labelClass}>Scope</span><select className={cn(inputClass, "cursor-pointer appearance-none")} value={roleEditor.scope} onChange={(event) => setRoleEditor({ ...roleEditor, scope: event.target.value as RoleTemplate["scope"] })}><option value="platform">platform</option><option value="company">company</option><option value="hybrid">hybrid</option></select></label>
              <div className="md:col-span-2"><label className="space-y-2"><span className={labelClass}>Description</span><input className={inputClass} value={roleEditor.description} onChange={(event) => setRoleEditor({ ...roleEditor, description: event.target.value })} /></label></div>
            </div>
            <div className="space-y-4">
              {Array.from(permissionCatalog.reduce((map, permission) => {
                const list = map.get(permission.domain) ?? [];
                list.push(permission);
                map.set(permission.domain, list);
                return map;
              }, new Map<string, typeof permissionCatalog>())).map(([domain, items]) => (
                <div key={domain} className="rounded-2xl border border-white/10 bg-background/25 p-4">
                  <p className="text-[11px] font-normal uppercase tracking-wide text-foreground/40">{domain}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {items.map((permission) => {
                      const checked = roleEditor.permissionIds.includes(permission.id);
                      return (
                        <button
                          key={permission.id}
                          type="button"
                          onClick={() => setRoleEditor({
                            ...roleEditor,
                            permissionIds: checked
                              ? roleEditor.permissionIds.filter((item) => item !== permission.id)
                              : [...roleEditor.permissionIds, permission.id],
                          })}
                          className={cn(
                            "cursor-pointer rounded-xl border px-3 py-2 text-[12px] font-normal tracking-[0.08em] transition-all",
                            checked ? "border-primary/30 bg-primary/10 text-foreground" : "border-white/10 bg-white/5 text-foreground/60 hover:border-primary/20 hover:bg-white/10"
                          )}
                        >
                          {permission.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" onClick={() => setRoleEditor(null)} className="h-10 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-foreground/70 shadow-none hover:bg-white/10">Cancel</Button>
              <Button type="button" onClick={saveRole} className="h-10 cursor-pointer rounded-xl bg-primary px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20 hover:bg-primary/90">Save Role</Button>
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal isOpen={Boolean(assignmentEditor)} onClose={() => setAssignmentEditor(null)} title="Reassign Operator" size="sm">
        {assignmentEditor ? (
          <div className="space-y-5">
            <label className="space-y-2"><span className={labelClass}>Role Template</span><select className={cn(inputClass, "cursor-pointer appearance-none")} value={assignmentEditor.roleId} onChange={(event) => setAssignmentEditor({ ...assignmentEditor, roleId: event.target.value })}>{roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}</select></label>
            <label className="space-y-2"><span className={labelClass}>Status</span><select className={cn(inputClass, "cursor-pointer appearance-none")} value={assignmentEditor.status} onChange={(event) => setAssignmentEditor({ ...assignmentEditor, status: event.target.value as RoleAssignment["status"] })}><option value="active">active</option><option value="pending">pending</option><option value="disabled">disabled</option></select></label>
            <div className="flex justify-end gap-2">
              <Button type="button" onClick={() => setAssignmentEditor(null)} className="h-10 cursor-pointer rounded-xl border border-white/10 bg-white/5 px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-foreground/70 shadow-none hover:bg-white/10">Cancel</Button>
              <Button type="button" onClick={saveAssignment} className="h-10 cursor-pointer rounded-xl bg-primary px-4 text-[11px] font-normal uppercase tracking-[0.2em] text-white shadow-lg shadow-primary/20 hover:bg-primary/90">Save</Button>
            </div>
          </div>
        ) : null}
      </Modal>

      <ConfirmationModal
        isOpen={Boolean(roleToDelete)}
        onClose={() => setRoleToDelete(null)}
        onConfirm={deleteRole}
        title="Delete Role Template"
        message="Deleting this template removes it from active role management. Assigned members will fall back to Company Success until a new template is assigned."
        confirmLabel="Delete Role"
        cancelLabel="Cancel"
        variant="danger"
      />
    </DashboardLayout>
  );
}
