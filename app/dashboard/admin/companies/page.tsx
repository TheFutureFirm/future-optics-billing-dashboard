"use client";

import React, { Fragment, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  IconBuildingSkyscraper,
  IconDotsVertical,
  IconEdit,
  IconLogin,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import { Menu, Transition } from "@headlessui/react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/Modal";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { cn } from "@/lib/utils";
import {
  useAdminCompanies,
  useCreateAdminCompany,
  useDeleteAdminCompany,
  useImpersonateCompany,
  useUpdateAdminCompany,
  useUpdateAdminCompanyStatus,
} from "@/lib/hooks/useApi";
import { toast } from "sonner";

type AdminCompany = {
  id: string;
  name: string;
  adminName?: string;
  email?: string;
  phone?: string;
  plan?: string;
  users?: number;
  status?: string;
  expiry?: string;
  location?: string;
};

type CompanyEditor = {
  id?: string;
  name: string;
  adminName: string;
  email: string;
  phone: string;
  location: string;
  password: string;
};

const emptyEditor: CompanyEditor = {
  name: "",
  adminName: "",
  email: "",
  phone: "",
  location: "",
  password: "",
};

const inputClass =
  "w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all";

function companyStatusLabel(status?: string) {
  const normalized = String(status || "").toLowerCase();
  return normalized === "active" ? "Active" : normalized === "inactive" ? "Suspended" : "Unknown";
}

function companyStatusTone(status?: string) {
  return String(status || "").toLowerCase() === "active"
    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
    : "bg-amber-500/10 text-amber-400 border-amber-500/20";
}

export default function AdminCompaniesPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [editor, setEditor] = useState<CompanyEditor | null>(null);
  const [companyToDelete, setCompanyToDelete] = useState<AdminCompany | null>(null);

  const { data: companies = [], isLoading } = useAdminCompanies();
  const createCompany = useCreateAdminCompany();
  const updateCompany = useUpdateAdminCompany();
  const deleteCompany = useDeleteAdminCompany();
  const impersonateCompany = useImpersonateCompany();
  const updateCompanyStatus = useUpdateAdminCompanyStatus();

  const filteredCompanies = useMemo(() => {
    return companies.filter((company: AdminCompany) => {
      const status = companyStatusLabel(company.status).toLowerCase();
      if (activeTab !== "all" && status !== activeTab) {
        return false;
      }

      const haystack = `${company.name} ${company.adminName || ""} ${company.email || ""}`.toLowerCase();
      return !searchQuery || haystack.includes(searchQuery.toLowerCase());
    });
  }, [activeTab, companies, searchQuery]);

  const tabs = [
    { id: "all", label: "All Companies" },
    { id: "active", label: "Active" },
    { id: "suspended", label: "Suspended" },
  ];

  async function handleSaveCompany(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editor) {
      return;
    }

    try {
      if (editor.id) {
        await updateCompany.mutateAsync({
          id: editor.id,
          payload: {
            name: editor.name,
            adminName: editor.adminName,
            email: editor.email,
            phone: editor.phone,
            location: editor.location,
          },
        });
        toast.success("Company details updated");
      } else {
        await createCompany.mutateAsync({
          name: editor.name,
          adminName: editor.adminName,
          email: editor.email,
          phone: editor.phone,
          location: editor.location,
          password: editor.password,
        });
        toast.success("Company workspace created");
      }

      setEditor(null);
    } catch (error) {
      toast.error("Unable to save company", {
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      });
    }
  }

  async function handleDeleteCompany() {
    if (!companyToDelete) {
      return;
    }

    try {
      await deleteCompany.mutateAsync(companyToDelete.id);
      toast.success(`Deleted ${companyToDelete.name}`);
      setCompanyToDelete(null);
    } catch (error) {
      toast.error("Unable to delete company", {
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      });
    }
  }

  async function handleImpersonate(company: AdminCompany) {
    try {
      const result = await impersonateCompany.mutateAsync(company.id);
      toast.success(`Impersonation ready for ${company.name}`, {
        description: result?.message || "Workspace context is being updated. Redirecting...",
      });
      
      // Redirect to the dashboard with proxy params to trigger proxied layout and data scoping
      router.push(`/dashboard?proxyId=${company.id}&proxyCompany=${encodeURIComponent(company.name)}`);
    } catch (error) {
      toast.error("Unable to impersonate company", {
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      });
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 mt-10 lg:mt-0">
        <DashboardHeader
          title="Company Management"
          subtitle="Manage live workspaces, update company details, and launch secure impersonation sessions."
        />

        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          placeholder="Search by company, owner, or email..."
          rightElement={
            <Button
              onClick={() => setEditor(emptyEditor)}
              className="h-10 bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-medium uppercase gap-2 px-4 shadow-lg shadow-primary/20 transition-all cursor-pointer"
            >
              <IconPlus size={18} /> New Company
            </Button>
          }
        />

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="h-80 bg-card/40 rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : filteredCompanies.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
            {filteredCompanies.map((company: AdminCompany) => (
              <div
                key={company.id}
                className="group relative flex flex-col justify-between rounded-3xl border border-white/10 bg-card/40 backdrop-blur-xl p-5 shadow-sm transition-all duration-300 hover:shadow-md hover:border-white/20 h-full"
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="flex flex-wrap gap-2">
                    <span
                      className={cn(
                        "text-[10px] font-medium uppercase px-2.5 py-1 rounded-md border",
                        company.plan ? "bg-primary/10 text-primary border-primary/20" : "bg-white/5 text-foreground/60 border-white/10"
                      )}
                    >
                      {company.plan || "No plan"}
                    </span>
                    <span className={cn("text-[10px] font-medium uppercase px-2.5 py-1 rounded-md border", companyStatusTone(company.status))}>
                      {companyStatusLabel(company.status)}
                    </span>
                  </div>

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
                                onClick={() => handleImpersonate(company)}
                                className={cn(active ? "bg-white/5" : "", "group flex w-full items-center gap-3 px-4 py-2 text-sm text-foreground/80 transition-colors cursor-pointer")}
                              >
                                <IconLogin size={16} className="text-primary" />
                                <span className="font-medium ">Login as Company</span>
                              </button>
                            )}
                          </Menu.Item>
                          <Menu.Item>
                            {({ active }) => (
                              <button
                                onClick={() =>
                                  setEditor({
                                    id: company.id,
                                    name: company.name,
                                    adminName: company.adminName || "",
                                    email: company.email || "",
                                    phone: company.phone || "",
                                    location: company.location || "",
                                    password: "",
                                  })
                                }
                                className={cn(active ? "bg-white/5" : "", "group flex w-full items-center gap-3 px-4 py-2 text-sm text-foreground/80 transition-colors cursor-pointer")}
                              >
                                <IconEdit size={16} className="text-foreground/50" />
                                <span className="font-medium ">Edit Details</span>
                              </button>
                            )}
                          </Menu.Item>
                          <Menu.Item>
                            {() => {
                              const nextStatus =
                                String(company.status || "").toLowerCase() === "active"
                                  ? "inactive"
                                  : "active";

                              return (
                                <button
                                  onClick={async () => {
                                    try {
                                      await updateCompanyStatus.mutateAsync({
                                        id: company.id,
                                        payload: { status: nextStatus },
                                      });
                                      toast.success(`${company.name} set to ${nextStatus}`);
                                    } catch (error) {
                                      toast.error("Unable to update status", {
                                        description:
                                          error instanceof Error
                                            ? error.message
                                            : "An unexpected error occurred",
                                      });
                                    }
                                  }}
                                  className="group flex w-full items-center gap-3 px-4 py-2 text-sm text-foreground/80 transition-colors cursor-pointer hover:bg-white/5"
                                >
                                  <span className="font-medium ">
                                    {nextStatus === "active"
                                      ? "Activate Company"
                                      : "Suspend Company"}
                                  </span>
                                </button>
                              );
                            }}
                          </Menu.Item>
                        </div>
                        <div className="py-1">
                          <Menu.Item>
                            {({ active }) => (
                              <button
                                onClick={() => setCompanyToDelete(company)}
                                className={cn(active ? "bg-rose-500/10 text-rose-500" : "text-rose-500", "group flex w-full items-center gap-3 px-4 py-2 text-sm transition-colors cursor-pointer")}
                              >
                                <IconTrash size={16} />
                                <span className="font-medium ">Delete Company</span>
                              </button>
                            )}
                          </Menu.Item>
                        </div>
                      </Menu.Items>
                    </Transition>
                  </Menu>
                </div>

                <div className="flex flex-col items-center text-center grow">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 mb-4 shadow-sm group-hover:scale-105 transition-transform">
                    <IconBuildingSkyscraper className="text-primary" size={32} stroke={1.5} />
                  </div>
                  <h3 className="text-lg font-medium  text-foreground mb-1">{company.name}</h3>
                  <p className="text-xs text-foreground/50 mb-0.5">{company.email || "No email"}</p>
                  <p className="text-xs text-foreground/50">{company.phone || "No phone"}</p>
                </div>

                <div className="mt-8 space-y-5">
                  <div className="grid grid-cols-3 gap-2 border-t border-border/60 pt-4">
                    <div className="text-center">
                      <p className="text-[10px] text-foreground/40 uppercase mb-1">Expiry</p>
                      <p className="text-xs font-mono text-foreground/80">{company.expiry || "N/A"}</p>
                    </div>
                    <div className="text-center border-x border-border/60">
                      <p className="text-[10px] text-foreground/40 uppercase mb-1">Users</p>
                      <p className="text-xs font-mono text-foreground/80">{Number(company.users || 0).toLocaleString()}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] text-foreground/40 uppercase mb-1">Owner</p>
                      <p className="text-xs font-mono text-foreground/80">{company.adminName || "N/A"}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 rounded-3xl border border-dashed border-white/10 bg-card/20 backdrop-blur-sm">
            <IconBuildingSkyscraper size={48} stroke={1.5} className="text-primary/40 mb-4" />
            <p className="text-sm font-medium  text-foreground/60">
              No companies found matching your query.
            </p>
          </div>
        )}

        <ConfirmationModal
          isOpen={Boolean(companyToDelete)}
          title="Delete Company Workspace"
          message={`Delete ${companyToDelete?.name}? This removes the company from the live Ekinpay workspace.`}
          confirmLabel="Delete Company"
          variant="danger"
          onClose={() => setCompanyToDelete(null)}
          onConfirm={handleDeleteCompany}
        />

        <Modal
          isOpen={Boolean(editor)}
          onClose={() => setEditor(null)}
          title={editor?.id ? "Edit Company Workspace" : "Create Company Workspace"}
          size="lg"
        >
          {editor ? (
            <form onSubmit={handleSaveCompany} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase text-foreground/60">Company Name</label>
                  <input required type="text" value={editor.name} onChange={(event) => setEditor({ ...editor, name: event.target.value })} className={inputClass} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase text-foreground/60">Admin Email</label>
                  <input required type="email" value={editor.email} onChange={(event) => setEditor({ ...editor, email: event.target.value })} className={inputClass} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase text-foreground/60">Support Phone</label>
                  <input required type="text" value={editor.phone} onChange={(event) => setEditor({ ...editor, phone: event.target.value })} className={inputClass} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase text-foreground/60">HQ Location</label>
                  <input type="text" value={editor.location} onChange={(event) => setEditor({ ...editor, location: event.target.value })} className={inputClass} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase text-foreground/60">Owner Fullname</label>
                  <input required type="text" value={editor.adminName} onChange={(event) => setEditor({ ...editor, adminName: event.target.value })} className={inputClass} />
                </div>
                {!editor.id ? (
                  <div className="space-y-2">
                    <label className="text-xs font-medium uppercase text-foreground/60">Initial Password</label>
                    <input required type="password" value={editor.password} onChange={(event) => setEditor({ ...editor, password: event.target.value })} className={inputClass} />
                  </div>
                ) : null}
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-border/60 mt-6">
                <Button type="button" variant="outline" onClick={() => setEditor(null)} className="h-10 rounded-xl border-white/10 bg-transparent text-xs uppercase cursor-pointer">
                  Cancel
                </Button>
                <Button type="submit" className="h-10 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs uppercase cursor-pointer px-6 shadow-lg shadow-primary/20">
                  {editor.id ? "Save Changes" : "Provision Workspace"}
                </Button>
              </div>
            </form>
          ) : null}
        </Modal>
      </div>
    </DashboardLayout>
  );
}
