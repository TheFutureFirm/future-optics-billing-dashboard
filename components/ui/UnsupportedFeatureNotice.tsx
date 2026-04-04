"use client";

import React from "react";
import { cn } from "@/lib/utils";

type UnsupportedFeatureNoticeProps = {
  title: string;
  description: string;
  details?: string;
  className?: string;
};

export function UnsupportedFeatureNotice({
  title,
  description,
  details,
  className,
}: UnsupportedFeatureNoticeProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-dashed border-white/10 bg-card/40 p-6 text-sm text-foreground/60 shadow-sm",
        className,
      )}
    >
      <p className="text-base font-normal tracking-[0.08em] text-foreground">
        {title}
      </p>
      <p className="mt-2 leading-6">{description}</p>
      {details ? <p className="mt-3 text-xs text-foreground/45">{details}</p> : null}
    </div>
  );
}
