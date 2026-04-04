"use client";

import { Toaster as SonnerToaster } from "sonner";
import { useTheme } from "next-themes";

export function Toaster() {
  const { theme } = useTheme();

  return (
    <SonnerToaster
      theme={theme as "light" | "dark" | "system"}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast: "group toast group-[.toaster]:bg-card/80 group-[.toaster]:backdrop-blur-xl group-[.toaster]:text-foreground group-[.toaster]:border-white/10 group-[.toaster]:shadow-md group-[.toaster]:rounded-2xl group-[.toaster]:p-4 group-[.toaster]:font-sans",
          description: "group-[.toast]:text-foreground/60 group-[.toast]:text-xs",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-white group-[.toast]:font-semibold",
          cancelButton: "group-[.toast]:bg-white/5 group-[.toast]:text-foreground/60",
          success: "group-[.toast]:border-green-500/20 group-[.toast]:text-green-500",
          error: "group-[.toast]:border-red-500/20 group-[.toast]:text-red-500",
          info: "group-[.toast]:border-primary/20 group-[.toast]:text-primary",
          warning: "group-[.toast]:border-amber-500/20 group-[.toast]:text-amber-500",
        },
      }}
    />
  );
}
