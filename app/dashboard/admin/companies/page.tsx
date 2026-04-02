"use client";

import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { Button } from "@/components/ui/button";
import {
  IconBuildingSkyscraper,
  IconPlus,
  IconDotsVertical,
  IconEdit,
  IconTrash,
  IconLogin,
  IconKey,
  IconBan,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { topCompanies } from "@/lib/mock-data/admin-dashboard";
import { Menu, Transition } from "@headlessui/react";
import { Fragment } from "react";
import { toast } from "sonner";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { Modal } from "@/components/ui/Modal";

type AdminCompany = (typeof topCompanies)[number];

export default function AdminCompaniesPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState<AdminCompany | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [companyToEdit, setCompanyToEdit] = useState<AdminCompany | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const filteredCompanies = topCompanies.filter((company) => {
    if (activeTab === "active" && company.status !== "Active") return false;
    if (activeTab === "suspended" && company.status !== "Suspended")
      return false;

    if (
      searchQuery &&
      !company.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !company.ownerFullname
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) &&
      !company.email.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const tabs = [
    { id: "all", label: "All Companies" },
    { id: "active", label: "Active" },
    { id: "suspended", label: "Suspended" },
  ];

  const handleLoginAs = (companyName: string) => {
    toast.success(`Logging into ${companyName} workspace...`, {
      description: "Generating secure session proxy token.",
    });
    setTimeout(() => {
      window.open(
        `/dashboard?proxyCompany=${encodeURIComponent(companyName)}`,
        "_blank",
      );
    }, 1200);
  };

  const handleDeleteTrigger = (company: AdminCompany) => {
    setCompanyToDelete(company);
    setIsDeleteModalOpen(true);
  };

  const handleEditTrigger = (company: AdminCompany) => {
    setCompanyToEdit(company);
    setIsEditModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!companyToDelete) return;

    toast.success(`Company ${companyToDelete.name} deleted`, {
      description:
        "All associated data has been marked for deletion pending 30-day retention.",
    });
    setCompanyToDelete(null);
    setIsDeleteModalOpen(false);
  };

  const handleCreateCompany = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Company workspace created successfully", {
      description: "Invitation email has been sent to the owner.",
    });
    setIsCreateModalOpen(false);
  };

  const handleEditCompany = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Company details updated", {
      description: "The changes have been synchronized across the network.",
    });
    setIsEditModalOpen(false);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6 animate-pulse opacity-60">
          <DashboardHeader
            title="Company Management"
            subtitle="Loading companies..."
          />
          <div className="h-16 bg-card/40 rounded-2xl w-full" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array(8)
              .fill(0)
              .map((_, i) => (
                <div key={i} className="h-80 bg-card/40 rounded-3xl" />
              ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 mt-10 lg:mt-0">
        <DashboardHeader
          title="Company Management"
          subtitle="Manage all ISP workspaces, subscriptions, proxy access, and billing statuses."
        />

        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          placeholder="Search by name, owner, or email..."
          rightElement={
            <Button
              onClick={() => setIsCreateModalOpen(true)}
              className="h-10 bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-normal uppercase tracking-wide gap-2 px-4 shadow-lg shadow-primary/20 transition-all cursor-pointer"
            >
              <IconPlus size={18} /> New Company
            </Button>
          }
        />

        {filteredCompanies.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
            {filteredCompanies.map((company) => (
              <div
                key={company.id}
                className="group relative flex flex-col justify-between rounded-3xl border border-white/10 bg-card/40 backdrop-blur-xl p-5 shadow-sm transition-all duration-300 hover:shadow-md hover:border-white/20 h-full cursor-pointer"
              >
                {/* Top Row: Badge & Menu */}
                <div className="flex items-start justify-between mb-6">
                  <span
                    className={cn(
                      "text-[10px] font-normal uppercase tracking-wide px-2.5 py-1 rounded-md border",
                      company.planColor === "emerald"
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        : company.planColor === "blue"
                          ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                          : "bg-purple-500/10 text-purple-400 border-purple-500/20",
                    )}
                  >
                    {company.plan}
                  </span>

                  <Menu as="div" className="relative inline-block text-left">
                    <Menu.Button className="h-8 w-8 rounded-full hover:bg-white/5 flex items-center justify-center text-foreground/50 transition-colors cursor-pointer outline-none">
                      <IconDotsVertical size={18} />
                    </Menu.Button>
                    <Transition
                      as={Fragment}
                      enter="transition ease-out duration-100"
                      enterFrom="transform opacity-0 scale-95"
                      enterTo="transform opacity-100 scale-100"
                      leave="transition ease-in duration-75"
                      leaveFrom="transform opacity-100 scale-100"
                      leaveTo="transform opacity-0 scale-95"
                    >
                      <Menu.Items className="absolute right-0 mt-2 w-56 origin-top-right rounded-2xl bg-card border border-white/10 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-10 overflow-hidden divide-y divide-white/5">
                        <div className="py-1">
                          <Menu.Item>
                            {({ active }) => (
                              <button
                                onClick={() => handleLoginAs(company.name)}
                                className={cn(
                                  active ? "bg-white/5" : "",
                                  "group flex w-full items-center gap-3 px-4 py-2 text-sm text-foreground/80 transition-colors cursor-pointer",
                                )}
                              >
                                <IconLogin size={16} className="text-primary" />
                                <span className="font-normal tracking-wide">
                                  Login as Company
                                </span>
                              </button>
                            )}
                          </Menu.Item>
                          <Menu.Item>
                            {({ active }) => (
                              <button
                                onClick={() => handleEditTrigger(company)}
                                className={cn(
                                  active ? "bg-white/5" : "",
                                  "group flex w-full items-center gap-3 px-4 py-2 text-sm text-foreground/80 transition-colors cursor-pointer",
                                )}
                              >
                                <IconEdit
                                  size={16}
                                  className="text-foreground/50"
                                />
                                <span className="font-normal tracking-wide">
                                  Edit Details
                                </span>
                              </button>
                            )}
                          </Menu.Item>
                          <Menu.Item>
                            {({ active }) => (
                              <button
                                className={cn(
                                  active ? "bg-white/5" : "",
                                  "group flex w-full items-center gap-3 px-4 py-2 text-sm text-foreground/80 transition-colors cursor-pointer",
                                )}
                              >
                                <IconKey
                                  size={16}
                                  className="text-foreground/50"
                                />
                                <span className="font-normal tracking-wide">
                                  Reset Password
                                </span>
                              </button>
                            )}
                          </Menu.Item>
                        </div>
                        <div className="py-1">
                          <Menu.Item>
                            {({ active }) => (
                              <button
                                className={cn(
                                  active
                                    ? "bg-amber-500/10 text-amber-500"
                                    : "text-amber-500",
                                  "group flex w-full items-center gap-3 px-4 py-2 text-sm transition-colors cursor-pointer",
                                )}
                              >
                                <IconBan size={16} />
                                <span className="font-normal tracking-wide">
                                  Disable Login
                                </span>
                              </button>
                            )}
                          </Menu.Item>
                          <Menu.Item>
                            {({ active }) => (
                              <button
                                onClick={() => handleDeleteTrigger(company)}
                                className={cn(
                                  active
                                    ? "bg-rose-500/10 text-rose-500"
                                    : "text-rose-500",
                                  "group flex w-full items-center gap-3 px-4 py-2 text-sm transition-colors cursor-pointer",
                                )}
                              >
                                <IconTrash size={16} />
                                <span className="font-normal tracking-wide">
                                  Delete Company
                                </span>
                              </button>
                            )}
                          </Menu.Item>
                        </div>
                      </Menu.Items>
                    </Transition>
                  </Menu>
                </div>

                {/* Center: Details */}
                <div className="flex flex-col items-center text-center grow">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 mb-4 shadow-sm group-hover:scale-105 transition-transform">
                    <IconBuildingSkyscraper
                      className="text-primary"
                      size={32}
                      stroke={1.5}
                    />
                  </div>
                  <h3 className="text-lg font-normal tracking-wide text-foreground mb-1">
                    {company.name}
                  </h3>
                  <p className="text-xs text-foreground/50 mb-0.5">
                    {company.email}
                  </p>
                  <p className="text-xs text-foreground/50">{company.phone}</p>
                </div>

                {/* Actions & Metrics */}
                <div className="mt-8 space-y-5">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      className="flex-1 rounded-xl h-9 border-white/10 bg-transparent text-xs hover:bg-white/5 cursor-pointer"
                    >
                      Upgrade
                    </Button>
                    <Button className="flex-1 rounded-xl h-9 bg-primary/20 text-primary border border-primary/20 hover:bg-primary hover:text-white text-xs cursor-pointer shadow-none">
                      Renew
                    </Button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 border-t border-border/60 pt-4">
                    <div className="text-center">
                      <p className="text-[10px] text-foreground/40 uppercase tracking-[0.18em] mb-1">
                        Expiry
                      </p>
                      <p className="text-xs font-mono text-foreground/80">
                        {company.expiryDate}
                      </p>
                    </div>
                    <div className="text-center border-x border-border/60">
                      <p className="text-[10px] text-foreground/40 uppercase tracking-[0.18em] mb-1">
                        Users
                      </p>
                      <p className="text-xs font-mono text-foreground/80">
                        {company.users.toLocaleString()}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] text-foreground/40 uppercase tracking-[0.18em] mb-1">
                        MRR
                      </p>
                      <p className="text-xs font-mono text-emerald-400">
                        {Math.round(company.mrr / 1000)}k
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 rounded-3xl border border-dashed border-white/10 bg-card/20 backdrop-blur-sm">
            <IconBuildingSkyscraper
              size={48}
              stroke={1.5}
              className="text-primary/40 mb-4"
            />
            <p className="text-sm font-normal tracking-wide text-foreground/60">
              No companies found matching your query.
            </p>
          </div>
        )}

        <ConfirmationModal
          isOpen={isDeleteModalOpen}
          title="Delete Company Workspace"
          message={`Are you completely sure you want to delete ${companyToDelete?.name}? This action cannot be undone and will purge all related client billing histories.`}
          confirmLabel="Delete Company"
          variant="danger"
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={confirmDelete}
        />

        {/* Create Company Modal */}
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Create Company Workspace"
          size="lg"
        >
          <form onSubmit={handleCreateCompany} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-xs font-normal uppercase tracking-wide text-foreground/60">
                  Company Name <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Future Optics"
                  className="w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-normal uppercase tracking-wide text-foreground/60">
                  Admin Email <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  type="email"
                  placeholder="admin@company.com"
                  className="w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-normal uppercase tracking-wide text-foreground/60">
                  Support Phone <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  type="text"
                  placeholder="+254..."
                  className="w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-normal uppercase tracking-wide text-foreground/60">
                  HQ Location
                </label>
                <input
                  type="text"
                  placeholder="e.g. Nairobi, Kenya"
                  className="w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-normal uppercase tracking-wide text-foreground/60">
                  Owner Fullname <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  type="text"
                  placeholder="John Doe"
                  className="w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-normal uppercase tracking-wide text-foreground/60">
                  Initial Password <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  type="password"
                  placeholder="••••••••"
                  className="w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
                />
              </div>
            </div>

            <div className="pt-4 flex items-center justify-end gap-3 border-t border-border/60 mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreateModalOpen(false)}
                className="h-10 rounded-xl border-white/10 bg-transparent text-xs uppercase tracking-[0.18em] cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-10 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs uppercase tracking-[0.18em] cursor-pointer px-6 shadow-lg shadow-primary/20"
              >
                Provision Workspace
              </Button>
            </div>
          </form>
        </Modal>

        {/* Edit Company Modal */}
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          title={`Edit ${companyToEdit?.name || "Company"}`}
          size="lg"
        >
          <form onSubmit={handleEditCompany} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-xs font-normal uppercase tracking-wide text-foreground/60">
                  Company Name
                </label>
                <input
                  required
                  defaultValue={companyToEdit?.name}
                  type="text"
                  className="w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-normal uppercase tracking-wide text-foreground/60">
                  Admin Email
                </label>
                <input
                  required
                  defaultValue={companyToEdit?.email}
                  type="email"
                  className="w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-normal uppercase tracking-wide text-foreground/60">
                  Support Phone
                </label>
                <input
                  required
                  defaultValue={companyToEdit?.phone}
                  type="text"
                  className="w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-normal uppercase tracking-wide text-foreground/60">
                  HQ Location
                </label>
                <input
                  defaultValue={companyToEdit?.location}
                  type="text"
                  className="w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-normal uppercase tracking-wide text-foreground/60">
                  Owner Fullname
                </label>
                <input
                  required
                  defaultValue={companyToEdit?.ownerFullname}
                  type="text"
                  className="w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
                />
              </div>
            </div>

            <div className="pt-4 flex items-center justify-end gap-3 border-t border-border/60 mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditModalOpen(false)}
                className="h-10 rounded-xl border-white/10 bg-transparent text-xs uppercase tracking-[0.18em] cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-10 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs uppercase tracking-[0.18em] cursor-pointer px-6 shadow-lg shadow-primary/20"
              >
                Save Changes
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
