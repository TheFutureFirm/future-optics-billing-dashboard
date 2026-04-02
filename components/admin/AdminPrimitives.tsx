"use client";

import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type Accent = "primary" | "emerald" | "amber" | "rose" | "sky";

type IconComponent = React.ComponentType<{
  size?: number;
  className?: string;
  stroke?: number;
}>;

const accentClasses: Record<Accent, { icon: string; border: string; glow: string; text: string }> = {
  primary: {
    icon: "bg-primary/10 border-primary/20 text-primary",
    border: "hover:border-primary/20",
    glow: "from-primary/0 via-primary/40 to-primary/0",
    text: "text-primary",
  },
  emerald: {
    icon: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
    border: "hover:border-emerald-500/20",
    glow: "from-emerald-500/0 via-emerald-500/40 to-emerald-500/0",
    text: "text-emerald-400",
  },
  amber: {
    icon: "bg-amber-500/10 border-amber-500/20 text-amber-400",
    border: "hover:border-amber-500/20",
    glow: "from-amber-500/0 via-amber-500/40 to-amber-500/0",
    text: "text-amber-400",
  },
  rose: {
    icon: "bg-rose-500/10 border-rose-500/20 text-rose-400",
    border: "hover:border-rose-500/20",
    glow: "from-rose-500/0 via-rose-500/40 to-rose-500/0",
    text: "text-rose-400",
  },
  sky: {
    icon: "bg-sky-500/10 border-sky-500/20 text-sky-400",
    border: "hover:border-sky-500/20",
    glow: "from-sky-500/0 via-sky-500/40 to-sky-500/0",
    text: "text-sky-400",
  },
};

export function AdminStatCard({
  label,
  value,
  helper,
  icon: Icon,
  accent = "primary",
}: {
  label: string;
  value: React.ReactNode;
  helper?: string;
  icon: IconComponent;
  accent?: Accent;
}) {
  const tone = accentClasses[accent];

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-border/60 bg-card/40 p-4 backdrop-blur-3xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg",
        tone.border
      )}
    >
      <div className={cn("absolute inset-x-0 top-0 h-px bg-linear-to-r opacity-0 transition-opacity group-hover:opacity-100", tone.glow)} />
      <div className="flex items-start gap-4">
        <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border", tone.icon)}>
          <Icon size={20} stroke={1.6} />
        </div>
        <div className="space-y-1">
          <p className="text-[10px] font-normal uppercase tracking-wide text-foreground/40">{label}</p>
          <div className="text-[26px] font-normal tracking-[0.08em] text-foreground font-mono">{value}</div>
          {helper ? <p className="text-[12px] font-normal tracking-[0.08em] text-foreground/55">{helper}</p> : null}
        </div>
      </div>
    </div>
  );
}

export function AdminSectionCard({
  title,
  description,
  action,
  children,
  className,
  contentClassName,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
}) {
  return (
    <section className={cn("rounded-3xl border border-border/60 bg-card/40 backdrop-blur-3xl", className)}>
      <div className="flex items-start justify-between gap-4 border-b border-border/60 px-6 py-5">
        <div className="space-y-1">
          <h2 className="text-[15px] font-normal tracking-wide text-foreground">{title}</h2>
          {description ? <p className="max-w-2xl text-[12px] font-normal tracking-[0.08em] text-foreground/55">{description}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className={cn("px-6 py-6", contentClassName)}>{children}</div>
    </section>
  );
}

export function AdminStatusBadge({
  label,
  tone = "primary",
}: {
  label: string;
  tone?: "primary" | "emerald" | "amber" | "rose" | "muted";
}) {
  const classes = {
    primary: "border-primary/20 bg-primary/10 text-primary",
    emerald: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
    amber: "border-amber-500/20 bg-amber-500/10 text-amber-400",
    rose: "border-rose-500/20 bg-rose-500/10 text-rose-400",
    muted: "border-white/10 bg-white/5 text-foreground/60",
  };

  return (
    <span className={cn("inline-flex items-center rounded-md border px-2.5 py-1 text-[10px] font-normal uppercase tracking-[0.2em]", classes[tone])}>
      {label}
    </span>
  );
}

export function AdminEmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: IconComponent;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border/60 bg-card/30 px-6 py-20 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
        <Icon size={24} stroke={1.6} className="text-foreground/35" />
      </div>
      <h3 className="text-[16px] font-normal tracking-[0.14em] text-foreground">{title}</h3>
      <p className="mt-2 max-w-md text-[12px] font-normal tracking-[0.08em] text-foreground/55">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function AdminPageSkeleton({
  stats = 4,
  sections = 2,
}: {
  stats?: number;
  sections?: number;
}) {
  return (
    <div className="space-y-6 opacity-65">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64 rounded-xl" />
        <Skeleton className="h-4 w-96 rounded-xl" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: stats }).map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-2xl" />
        ))}
      </div>
      {Array.from({ length: sections }).map((_, index) => (
        <Skeleton key={index} className="h-70 rounded-3xl" />
      ))}
    </div>
  );
}
