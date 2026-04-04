"use client";

import React from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  IconBolt,
  IconBox,
  IconDownload,
  IconListDetails,
  IconSettings,
} from "@tabler/icons-react";
import { useParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { UnsupportedFeatureNotice } from "@/components/ui/UnsupportedFeatureNotice";
import { useSites } from "@/lib/hooks/useApi";

type SiteRecord = {
  id: string | number;
  name?: string;
  location?: string;
  status?: string;
};

export default function SiteDetailPage() {
  const params = useParams();
  const siteId = params.id as string;
  const [activeTab, setActiveTab] = React.useState("config");
  const { data: sites } = useSites();

  const site = ((sites || []) as SiteRecord[]).find(
    (entry: SiteRecord) => String(entry.id) === siteId,
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader
          title="Configure Site"
          subtitle="Review site identity, provisioning guidance, and operational events."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-5 border-b border-border/60 bg-background/30 flex items-center gap-3">
                <div className="p-2 bg-primary/20 text-primary rounded-lg shrink-0">
                  <IconBolt size={20} className="fill-current" />
                </div>
                <h3 className="text-base font-normal tracking-wide text-foreground">
                  {site?.name || "Unknown site"}
                </h3>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-3 text-sm text-foreground/80">
                  <span className="font-normal tracking-wide">
                    Location:{" "}
                    <span className="text-foreground">
                      {site?.location || "Not provided"}
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-3 text-sm text-foreground/80">
                  <span className="font-normal tracking-wide">
                    Identifier:{" "}
                    <span className="font-mono text-foreground">
                      {site?.id || siteId}
                    </span>
                  </span>
                </div>
                <div className="pt-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[13px] font-normal tracking-wide shadow-sm",
                      String(site?.status || "")
                        .toLowerCase()
                        .includes("on") ||
                        String(site?.status || "")
                          .toLowerCase()
                          .includes("active")
                        ? "bg-green-500 text-white shadow-green-500/20"
                        : "bg-orange-500 text-white shadow-orange-500/20",
                    )}
                  >
                    <IconBolt size={14} className="fill-current" /> Status:{" "}
                    {site?.status || "Unknown"}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl p-5 shadow-sm space-y-4">
              <Button
                disabled
                className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-normal tracking-wide justify-start px-5 text-sm rounded-xl shadow-lg shadow-primary/20 transition-all group"
              >
                <IconBox
                  size={18}
                  className="mr-3 group-hover:scale-110 transition-transform"
                />{" "}
                Assign New Packages
              </Button>
              <Button
                disabled
                className="w-full h-12 bg-primary/80 hover:bg-primary/90 text-white font-normal tracking-wide justify-start px-5 text-sm rounded-xl transition-all group"
              >
                <IconDownload
                  size={18}
                  className="mr-3 group-hover:scale-110 transition-transform"
                />{" "}
                Download Hotspot Page
              </Button>
            </div>
          </div>

          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="flex items-center gap-3 w-full border-b border-white/10 dark:border-border/60 pb-2">
              {[
                { id: "config", label: "Configuration", icon: IconSettings },
                { id: "logs", label: "Site Logs", icon: IconListDetails },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-normal tracking-wide transition-all duration-300 cursor-pointer",
                    activeTab === tab.id
                      ? "bg-primary text-white shadow-lg shadow-primary/20"
                      : "text-foreground/50 hover:text-foreground hover:bg-white/5",
                  )}
                >
                  <tab.icon size={16} stroke={2.5} />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            <div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl shadow-sm flex-1 p-1 transition-all">
              {activeTab === "config" ? (
                <div className="w-full flex flex-col">
                  <div className="p-6 border-b border-border/60">
                    <h3 className="text-[15px] font-normal tracking-wide text-foreground">
                      Configure Site
                    </h3>
                  </div>
                  <div className="p-6 w-full">
                    <Accordion
                      type="single"
                      collapsible
                      defaultValue="item-1"
                      className="bg-background/40 border border-border/60 rounded-xl overflow-hidden"
                    >
                      <AccordionItem
                        value="item-1"
                        className="border-b border-border/60 last:border-0"
                      >
                        <AccordionTrigger className="px-5 py-4 hover:bg-white/5 transition-colors group">
                          <span className="text-[13px] font-normal tracking-wide text-foreground/80 group-hover:text-foreground">
                            RouterOS OVPN & Radius Config
                          </span>
                        </AccordionTrigger>
                        <AccordionContent className="px-5 py-6 space-y-4 bg-background/20 border-t border-border/60">
                          <p className="text-sm text-foreground/60 leading-relaxed">
                            Use this reference block to align RouterOS and Radius values with the selected site.
                          </p>
                          <pre className="bg-black/50 border border-white/10 rounded-xl p-4 text-[13px] text-green-400 font-mono overflow-x-auto">{`/interface ovpn-client add name=site-${site?.id || siteId}\n/radius add secret=managed-link service=ppp,hotspot\n# location=${site?.location || "unknown"}`}</pre>
                        </AccordionContent>
                      </AccordionItem>
                      <AccordionItem
                        value="item-2"
                        className="border-b border-border/60 last:border-0"
                      >
                        <AccordionTrigger className="px-5 py-4 hover:bg-white/5 transition-colors group">
                          <span className="text-[13px] font-normal tracking-wide text-foreground/80 group-hover:text-foreground">
                            Hotspot - Config
                          </span>
                        </AccordionTrigger>
                        <AccordionContent className="px-5 py-6 bg-background/20 border-t border-border/60">
                          <p className="text-sm text-foreground/60">
                            Hotspot provisioning guidance will appear here once the site template is assigned.
                          </p>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </div>
                </div>
              ) : (
                <div className="p-6 min-h-100">
                  <UnsupportedFeatureNotice
                    title="Site logs are unavailable"
                    description="This panel no longer reads app-local site log records. We will reconnect it when Ekinpay exposes a supported site activity or provisioning event feed for company sites."
                    details="Package assignment and hotspot download controls remain disabled until their corresponding site-specific actions are wired to the provider endpoints."
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
