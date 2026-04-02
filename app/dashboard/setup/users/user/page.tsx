"use client";

import React, { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { IconPlus } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  useCreateDashboardItem,
  useDashboardCollection,
} from "@/lib/hooks/useApi";

type SystemUser = {
  _id?: string;
  id?: string | number;
  name?: string;
  fullName?: string;
  email?: string;
  role?: string;
  active?: boolean;
  uptime?: string;
};

type CreateUserData = {
  name: string;
  email: string;
  role: string;
  password: string;
  active?: boolean;
  uptime?: string;
  createdAt?: string;
};

const roles = ["Admin", "Customer Care", "Technician", "Finance", "Viewer"];
const roleColors: Record<string, string> = {
  Admin: "bg-primary/15 text-primary border-primary/30",
  "Customer Care": "bg-violet-500/15 text-violet-400 border-violet-500/30",
  Technician: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
  Finance: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  Viewer: "bg-foreground/10 text-foreground/60 border-foreground/20",
};

function CreateUserModal({
  onClose,
  onSubmit,
  isLoading,
}: {
  onClose: () => void;
  onSubmit: (data: CreateUserData) => void;
  isLoading: boolean;
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: roles[0],
    password: "",
  });
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-card border border-white/10 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <div>
            <h2 className="text-base font-normal tracking-[0.12em] text-foreground">
              Create User
            </h2>
            <p className="text-xs text-foreground/50 mt-0.5">
              Add a new workspace user with dashboard access
            </p>
          </div>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(form);
          }}
          className="p-6 space-y-4"
        >
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full bg-background/60 border border-white/10 rounded-xl px-4 py-2 text-sm"
            placeholder="Full Name"
          />
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full bg-background/60 border border-white/10 rounded-xl px-4 py-2 text-sm"
            placeholder="Email"
          />
          <input
            required
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full bg-background/60 border border-white/10 rounded-xl px-4 py-2 text-sm"
            placeholder="Password"
          />
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="w-full bg-background/60 border border-white/10 rounded-xl px-4 py-2 text-sm"
          >
            {roles.map((role) => (
              <option key={role}>{role}</option>
            ))}
          </select>
          <div className="flex justify-end gap-3 pt-2">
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
              {isLoading ? "Creating..." : "Create User"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function UsersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const { data: users = [], isLoading } = useDashboardCollection<SystemUser>(
    "system-users",
    { limit: 500 },
  );
  const createMutation = useCreateDashboardItem<SystemUser, CreateUserData>("system-users");

  const filtered = useMemo(
    () =>
      users.filter(
        (user) =>
          !searchQuery ||
          JSON.stringify(user)
            .toLowerCase()
            .includes(searchQuery.toLowerCase()),
      ),
    [searchQuery, users],
  );

  const handleCreate = async (form: CreateUserData) => {
    try {
      await createMutation.mutateAsync({
        ...form,
        active: true,
        uptime: "New",
        createdAt: new Date().toISOString(),
      });
      setShowModal(false);
      toast.success("User Created", {
        description: `${form.name} has been added as ${form.role}.`,
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create user",
      );
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader
          title="System Users"
          subtitle="Manage the people who can access the workspace and operational tools."
        />
        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          placeholder="Search by name or email..."
          tabs={[]}
          activeTab=""
          onTabChange={() => {}}
          rightElement={
            <Button
              onClick={() => setShowModal(true)}
              className="bg-primary hover:bg-primary/90 text-white rounded-xl px-5 h-9 shadow-lg shadow-primary/20 gap-2 cursor-pointer text-sm shrink-0 whitespace-nowrap"
            >
              <IconPlus size={15} /> Create User
            </Button>
          }
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {isLoading ? (
            <div className="text-sm text-foreground/50">
              Loading users...
            </div>
          ) : (
            filtered.map((user: SystemUser) => (
              <div
                key={user._id || user.id}
                className="relative bg-card border border-white/10 dark:border-border/60 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-primary/20 transition-all group cursor-pointer"
              >
                <div className="absolute top-4 right-4 text-[10px] font-mono text-foreground/50 bg-background/50 px-2 py-1 rounded-md border border-border/60">
                  Uptime: {user.uptime || "N/A"}
                </div>
                <div className="mb-4">
                  <UserAvatar
                    name={
                      user.name || user.fullName || user.email || "System User"
                    }
                    size="lg"
                    className="group-hover:scale-[1.02] transition-transform"
                  />
                </div>
                <span
                  className={cn(
                    "inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-normal border mb-3 tracking-[0.18em] uppercase",
                    (user.role && roleColors[user.role]) || roleColors.Viewer,
                  )}
                >
                  {user.role || "Viewer"}
                </span>
                <h3 className="text-[15px] font-normal tracking-[0.08em] text-foreground leading-tight">
                  {user.name || user.fullName}
                </h3>
                <p className="text-[12px] text-primary/80 mt-1 font-mono truncate">
                  {user.email}
                </p>
                <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-border/60">
                  <div
                    className={cn(
                      "w-2 h-2 rounded-full",
                      user.active ? "bg-green-500" : "bg-foreground/30",
                    )}
                  />
                  <span className="text-[11px] text-foreground/50">
                    {user.active ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      {showModal && (
        <CreateUserModal
          onClose={() => setShowModal(false)}
          onSubmit={handleCreate}
          isLoading={createMutation.isPending}
        />
      )}
    </DashboardLayout>
  );
}
