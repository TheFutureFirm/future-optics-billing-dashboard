"use client";

import React from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { cn } from "@/lib/utils";
import { IconSparkles, IconBug, IconRocket, IconBolt, IconShieldCheck, IconDatabase } from "@tabler/icons-react";
import { useDashboardCollection } from "@/lib/hooks/useApi";

const iconMap: Record<string, any> = { Feature: IconSparkles, Fix: IconBug, Optimization: IconBolt, Security: IconShieldCheck, Database: IconDatabase, Release: IconRocket };
const typeStyles: Record<string, string> = { Feature: "bg-primary/10 text-primary border-primary/20", Fix: "bg-red-500/10 text-red-400 border-red-500/20", Optimization: "bg-amber-500/10 text-amber-400 border-amber-500/20", Security: "bg-green-500/10 text-green-400 border-green-500/20", Database: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20", Release: "bg-primary/10 text-primary border-primary/20" };

export default function WhatsNewPage() {
  const { data: releases = [], isLoading } = useDashboardCollection<any>("release-notes", { limit: 50 });

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl"><DashboardHeader title="What's New" subtitle="Stay up to date with live release notes served by the API" />{isLoading ? <div className="text-sm text-foreground/50">Loading release notes from the API...</div> : <div className="relative space-y-10 pl-4"><div className="absolute left-[23px] top-0 bottom-0 w-px bg-linear-to-b from-primary/40 via-white/10 to-transparent" />{releases.length ? releases.map((release: any, idx: number) => <div key={release._id || release.id || idx} className="relative flex gap-6 items-start"><div className="shrink-0 w-10 h-10 rounded-xl bg-card border border-white/10 flex items-center justify-center shadow-sm z-10 relative"><div className="w-3 h-3 rounded-full bg-primary shadow-lg shadow-primary/50" /></div><div className="flex-1 pb-2"><div className="flex items-center gap-3 mb-4"><span className="text-lg font-medium font-mono text-foreground">{release.version || release.title || `Release ${idx + 1}`}</span><span className="text-xs text-foreground/40 font-medium">{release.date || release.releasedAt || ""}</span>{idx === 0 && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/20 text-[12px] font-medium uppercase tracking-widest"><IconSparkles size={10} /> Latest</span>}</div><div className="bg-card border border-white/10 dark:border-border/60 rounded-2xl overflow-hidden shadow-sm">{(release.entries || []).map((entry: any, entryIndex: number) => { const Icon = iconMap[entry.type] || IconSparkles; return <div key={entryIndex} className={cn("flex items-start gap-4 px-6 py-4 hover:bg-white/2 transition-colors", entryIndex !== (release.entries || []).length - 1 && "border-b border-border/60")}><div className={cn("shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-[11px]", typeStyles[entry.type] || typeStyles.Release)}><Icon size={14} /></div><div className="flex-1 min-w-0"><span className={cn("inline-flex px-2 py-0.5 rounded text-[12px] font-medium uppercase tracking-wider border mr-2 mb-1", typeStyles[entry.type] || typeStyles.Release)}>{entry.type || "Release"}</span><span className="text-[13px] text-foreground/80 leading-relaxed">{entry.text || entry.description}</span></div></div>; })}</div></div></div>) : <div className="text-sm text-foreground/50">No release notes are currently available from the API.</div>}</div>}</div>
    </DashboardLayout>
  );
}
