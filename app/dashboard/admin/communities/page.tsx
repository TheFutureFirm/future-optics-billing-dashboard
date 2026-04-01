"use client";

import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { SearchFilterBar } from "@/components/ui/SearchFilterBar";
import { Button } from "@/components/ui/button";
import { 
  IconUsersGroup, 
  IconPlus, 
  IconDotsVertical, 
  IconCheck,
  IconEdit,
  IconTrash,
  IconMessages,
  IconBroadcast,
  IconShieldLock,
  IconDeviceAnalytics,
  IconHash
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { topCompanies } from "@/lib/mock-data/admin-dashboard";
import { Menu, Transition } from "@headlessui/react";
import { Fragment } from "react";
import { toast } from "sonner";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";

export default function AdminCommunitiesPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [communityToDelete, setCommunityToDelete] = useState<any>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const filteredCommunities = topCompanies.filter(company => {
    if (searchQuery && !company.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  const tabs = [
    { id: "all", label: "All Communities" },
    { id: "active", label: "Highly Active" },
    { id: "inactive", label: "Low Activity" },
  ];

  const handleModerate = (companyName: string) => {
    toast.success(`Entering moderator mode for ${companyName}...`, {
      description: "You now have global community permissions for this workspace."
    });
    setTimeout(() => {
      window.open(`/dashboard/support/future-family?proxyCompany=${encodeURIComponent(companyName)}`, "_blank");
    }, 800);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6 animate-pulse opacity-60">
          <DashboardHeader title="Community Moderation" subtitle="Gathering community pulse across the network..." />
          <div className="h-16 bg-card/40 rounded-2xl w-full" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
             {Array(8).fill(0).map((_, i) => (
                <div key={i} className="h-[320px] bg-card/40 rounded-3xl" />
             ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <DashboardHeader 
          title="Community Moderation" 
          subtitle="Oversee company-run communities, manage global channels, and maintain platform-wide safety standards." 
        />

        {/* Aggregate Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: "Global Communities", value: topCompanies.length, icon: IconUsersGroup, color: "text-primary", bg: "bg-primary/10" },
            { label: "Active Channels", value: topCompanies.length * 4, icon: IconHash, color: "text-emerald-400", bg: "bg-emerald-500/10" },
            { label: "Daily Messages", value: "1.2k", icon: IconMessages, color: "text-amber-400", bg: "bg-amber-500/10" },
            { label: "Global Presence", value: "842", icon: IconBroadcast, color: "text-rose-400", bg: "bg-rose-500/10" },
          ].map((stat) => (
            <div key={stat.label} className="group relative bg-card/40 backdrop-blur-3xl border border-white/5 rounded-2xl p-5 flex items-center gap-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/10">
              <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border", stat.bg, stat.color, stat.bg.replace("/10", "/20"))}>
                <stat.icon size={24} />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-foreground/40 font-medium mb-1">{stat.label}</p>
                <p className="text-2xl font-mono font-medium text-foreground">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Visual Separator */}
        <div className="w-full border-t border-white/5 pt-12" />

        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          placeholder="Search by company or community name..."
          rightElement={
            <Button className="h-10 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-xl text-xs font-medium uppercase tracking-wider gap-2 px-4 shadow-lg shadow-primary/5 transition-all cursor-pointer">
              <IconDeviceAnalytics size={18} /> Community Report
            </Button>
          }
        />

        {filteredCommunities.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
            {filteredCommunities.map((company) => (
              <div 
                key={company.id} 
                className="group relative flex flex-col justify-between rounded-3xl border border-white/10 bg-card/40 backdrop-blur-xl p-6 shadow-sm transition-all duration-300 hover:shadow-2xl hover:border-white/20 h-full overflow-hidden"
              >
                {/* Visual Decoration */}
                <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors" />

                <div className="flex items-start justify-between mb-8 relative z-10">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 shadow-inner group-hover:scale-110 transition-transform duration-500">
                      <IconUsersGroup className="text-foreground/70" size={24} stroke={1.5} />
                    </div>
                    <div>
                      <h3 className="text-base font-medium tracking-wide text-foreground group-hover:text-primary transition-colors">{company.name}</h3>
                      <p className="text-[10px] text-foreground/40 uppercase tracking-widest font-mono">@{company.name.toLowerCase().replace(/\s+/g, '')}</p>
                    </div>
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
                                onClick={() => handleModerate(company.name)}
                                className={cn(
                                  active ? "bg-white/5" : "",
                                  "group flex w-full items-center gap-3 px-4 py-2 text-sm text-foreground/80 transition-colors cursor-pointer"
                                )}
                              >
                                <IconShieldLock size={16} className="text-primary" />
                                <span className="font-medium tracking-wide">Enter Admin Mode</span>
                              </button>
                            )}
                          </Menu.Item>
                        </div>
                        <div className="py-1">
                          <Menu.Item>
                            {({ active }) => (
                              <button className={cn(active ? "bg-rose-500/10 text-rose-500" : "text-rose-500", "group flex w-full items-center gap-3 px-4 py-2 text-sm transition-colors cursor-pointer")}>
                                <IconTrash size={16} />
                                <span className="font-medium tracking-wide">Clear Feed</span>
                              </button>
                            )}
                          </Menu.Item>
                        </div>
                      </Menu.Items>
                    </Transition>
                  </Menu>
                </div>

                <div className="space-y-6 relative z-10">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 rounded-2xl p-3 border border-white/5">
                       <p className="text-[10px] text-foreground/40 uppercase tracking-widest mb-1">Channels</p>
                       <p className="text-base font-mono text-foreground/80">{(Number(company.id) % 5) + 2}</p>
                    </div>
                    <div className="bg-white/5 rounded-2xl p-3 border border-white/5">
                       <p className="text-[10px] text-foreground/40 uppercase tracking-widest mb-1">Messages</p>
                       <p className="text-base font-mono text-foreground/80">{Math.floor(company.mrr / 100).toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs border-y border-white/5 py-4">
                    <span className="text-foreground/50 tracking-wide">Avg Member Activity</span>
                    <span className="text-emerald-400 font-mono font-medium">+14.2%</span>
                  </div>

                  <Button 
                    onClick={() => handleModerate(company.name)}
                    className="w-full rounded-2xl h-11 bg-white/5 hover:bg-primary hover:text-white border border-white/10 hover:border-primary transition-all text-sm font-medium tracking-wide text-foreground/80 cursor-pointer shadow-none"
                  >
                    Moderate Community
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 rounded-3xl border border-dashed border-white/10 bg-card/20 backdrop-blur-sm">
            <IconUsersGroup size={48} stroke={1.5} className="text-primary/40 mb-4" />
            <p className="text-sm font-medium tracking-wide text-foreground/60">No communities found.</p>
          </div>
        )}
        
        <ConfirmationModal
           isOpen={isDeleteModalOpen}
           title="Clear Community Feed"
           message={`Are you sure you want to purge all channels and messages for the ${communityToDelete?.name} community? This action is IRREVERSIBLE.`}
           confirmLabel="Purge Community"
           variant="danger"
           onClose={() => setIsDeleteModalOpen(false)}
           onConfirm={() => setIsDeleteModalOpen(false)}
        />
      </div>
    </DashboardLayout>
  );
}
