"use client";

import React, { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { UserAvatar } from "@/components/ui/UserAvatar";
import {
  IconAt,
  IconDeviceFloppy,
  IconMail,
  IconPhone,
  IconRefresh,
  IconShield,
  IconUser,
} from "@tabler/icons-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCurrentUser,
  useUpdateCurrentUserProfile,
} from "@/lib/hooks/useApi";

type ProfileForm = {
  fullName: string;
  email: string;
  phone: string;
};

export default function ProfilePage() {
  const {
    data: currentUser,
    isLoading,
    isFetching,
    refetch,
  } = useCurrentUser();
  const updateProfile = useUpdateCurrentUserProfile();
  const [draftFormData, setDraftFormData] = useState<ProfileForm | null>(null);

  const baseFormData = useMemo<ProfileForm>(
    () => ({
      fullName: currentUser?.fullName || "",
      email: currentUser?.email || "",
      phone: currentUser?.phone || "",
    }),
    [currentUser],
  );

  const formData = draftFormData ?? baseFormData;

  const isDirty = useMemo(() => {
    if (!currentUser) {
      return false;
    }

    return (
      formData.fullName !== baseFormData.fullName ||
      formData.email !== baseFormData.email ||
      formData.phone !== baseFormData.phone
    );
  }, [baseFormData, currentUser, formData]);

  const handleSave = async () => {
    if (!formData.fullName.trim()) {
      toast.error("Full name is required");
      return;
    }

    try {
      await updateProfile.mutateAsync(formData);
      setDraftFormData(null);
      toast.success("Profile updated", {
        description:
          "Your account details have been updated across the workspace.",
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update profile",
      );
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader
          title="Profile Settings"
          subtitle="Manage the account identity used across your workspace, notifications, and conversations."
        />

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="space-y-6 md:col-span-1">
              <div className="rounded-2xl border border-white/10 bg-card p-6 shadow-sm">
                <div className="flex flex-col items-center gap-4">
                  <Skeleton className="h-24 w-24 rounded-full" />
                  <Skeleton className="h-5 w-40 rounded-xl" />
                  <Skeleton className="h-4 w-24 rounded-xl" />
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-card p-6 shadow-sm space-y-4">
                <Skeleton className="h-4 w-28 rounded-xl" />
                <Skeleton className="h-4 w-full rounded-xl" />
                <Skeleton className="h-4 w-full rounded-xl" />
                <Skeleton className="h-4 w-3/4 rounded-xl" />
              </div>
            </div>
            <div className="md:col-span-2 rounded-2xl border border-white/10 bg-card p-6 shadow-sm space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <Skeleton className="h-16 rounded-2xl" />
                <Skeleton className="h-16 rounded-2xl" />
                <Skeleton className="h-16 rounded-2xl" />
                <Skeleton className="h-16 rounded-2xl" />
              </div>
              <Skeleton className="h-20 rounded-2xl" />
              <div className="flex justify-end">
                <Skeleton className="h-10 w-36 rounded-xl" />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1 space-y-6">
              <div className="bg-card border border-white/10 rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute top-0 w-full h-24 bg-linear-to-r from-primary/20 via-sky-500/20 to-cyan-500/20" />
                <div className="mb-4 z-10">
                  <UserAvatar
                    name={
                      formData.fullName ||
                      currentUser?.username ||
                      "Profile User"
                    }
                    size="xl"
                    className="border-2 border-primary shadow-xl shadow-primary/15"
                  />
                </div>
                <h2 className="text-lg font-normal tracking-[0.12em] text-foreground relative z-10">
                  {formData.fullName ||
                    currentUser?.username ||
                    "No profile yet"}
                </h2>
                <p className="text-sm text-foreground/50 relative z-10">
                  {currentUser?.role || "Unassigned role"}
                </p>
                <p className="text-xs text-foreground/40 relative z-10 mt-2">
                  @{currentUser?.username || "session"}
                </p>
              </div>

              <div className="bg-card border border-white/10 rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-[11px] font-normal uppercase tracking-wide text-foreground/50">
                    Account Overview
                  </h3>
                  <button
                    onClick={() => void refetch()}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-normal tracking-[0.08em] text-foreground/70 transition-colors hover:text-primary"
                  >
                    <IconRefresh
                      size={14}
                      className={isFetching ? "animate-spin" : ""}
                    />
                    Refresh
                  </button>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-foreground/50">Username</span>
                    <span className="font-normal text-foreground font-mono">
                      @{currentUser?.username || "session"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-foreground/50">Display Name</span>
                    <span className="font-normal text-foreground truncate">
                      {currentUser?.fullName ||
                        currentUser?.username ||
                        "Unknown"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-foreground/50">Access Level</span>
                    <span className="font-normal text-foreground uppercase tracking-[0.12em]">
                      {currentUser?.role || "member"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-foreground/50">Refresh State</span>
                    <span className="font-normal text-foreground">
                      {isFetching ? "Refreshing" : "Current"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-2">
              <div className="bg-card border border-white/10 rounded-2xl p-6 shadow-sm space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <label className="space-y-2">
                    <span className="text-xs font-normal text-foreground/60 uppercase tracking-wide flex items-center gap-2">
                      <IconUser size={14} /> Full Name
                    </span>
                    <input
                      type="text"
                      value={formData.fullName}
                      onChange={(event) =>
                        setDraftFormData((current) => ({
                          ...(current ?? baseFormData),
                          fullName: event.target.value,
                        }))
                      }
                      className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all"
                    />
                  </label>

                  <label className="space-y-2">
                    <span className="text-xs font-normal text-foreground/60 uppercase tracking-wide flex items-center gap-2">
                      <IconAt size={14} /> Username
                    </span>
                    <input
                      type="text"
                      value={currentUser?.username || ""}
                      disabled
                      className="w-full bg-background/30 border border-white/10 rounded-xl px-4 py-3 text-sm text-foreground/50 cursor-not-allowed"
                    />
                  </label>

                  <label className="space-y-2">
                    <span className="text-xs font-normal text-foreground/60 uppercase tracking-wide flex items-center gap-2">
                      <IconMail size={14} /> Email Address
                    </span>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(event) =>
                        setDraftFormData((current) => ({
                          ...(current ?? baseFormData),
                          email: event.target.value,
                        }))
                      }
                      className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all"
                    />
                  </label>

                  <label className="space-y-2">
                    <span className="text-xs font-normal text-foreground/60 uppercase tracking-wide flex items-center gap-2">
                      <IconPhone size={14} /> Phone Number
                    </span>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(event) =>
                        setDraftFormData((current) => ({
                          ...(current ?? baseFormData),
                          phone: event.target.value,
                        }))
                      }
                      className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all font-mono"
                    />
                  </label>

                  <label className="space-y-2 sm:col-span-2">
                    <span className="text-xs font-normal text-foreground/60 uppercase tracking-wide flex items-center gap-2">
                      <IconShield size={14} /> Role
                    </span>
                    <input
                      type="text"
                      value={currentUser?.role || ""}
                      disabled
                      className="w-full bg-background/30 border border-white/10 rounded-xl px-4 py-3 text-sm text-foreground/50 cursor-not-allowed uppercase tracking-wide"
                    />
                    <p className="text-[11px] font-normal tracking-[0.08em] text-foreground/45">
                      Access level is managed by administrators and reflected here automatically.
                    </p>
                  </label>
                </div>

                <div className="rounded-2xl border border-white/10 bg-background/40 p-4 text-sm text-foreground/65">
                  Changes here update the identity shown across your profile, workspace header, and conversation surfaces.
                </div>

                <div className="pt-4 border-t border-border/60 flex justify-end">
                  <button
                    onClick={() => void handleSave()}
                    disabled={updateProfile.isPending || !isDirty}
                    className="bg-primary hover:bg-primary-hover text-white px-6 py-2 rounded-xl text-xs font-normal uppercase tracking-wide gap-2 flex items-center transition-all shadow-lg shadow-primary/20 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <IconDeviceFloppy size={18} />
                    {updateProfile.isPending ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
