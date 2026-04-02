"use client";

import React from "react";
import {
  IconMoon,
  IconSun,
  IconRotate,
  IconBell,
  IconUser,
  IconChevronRight,
} from "@tabler/icons-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { useCustomizer } from "./CustomizerContext";
import { useMounted } from "@/hooks/use-mounted";
import { useQueryClient, useIsFetching } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { useCurrentUser } from "@/lib/hooks/useApi";

export default function TopBar() {
  const { theme, setTheme } = useTheme();
  const { navbarType } = useCustomizer();
  const mounted = useMounted();
  const queryClient = useQueryClient();
  const isFetching = useIsFetching() > 0;
  const router = useRouter();
  const { data: currentUser } = useCurrentUser();
  const displayName =
    currentUser?.fullName || currentUser?.username || "Profile";
  const displayRole = currentUser?.role || "Member";

  if (navbarType === "hidden") return null;
  if (!mounted)
    return (
      <div
        className={cn(
          "w-full bg-sidebar/60 backdrop-blur-xl border border-border/50 h-16 rounded-2xl flex items-center justify-between px-3 sm:px-4",
          navbarType === "static" ? "relative" : "sticky top-0 z-40",
        )}
      >
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-primary/10 rounded-lg" />
        </div>
        <div className="w-24 h-10 bg-white/5 rounded-xl" />
      </div>
    );

  return (
    <div
      className={cn(
        "w-full bg-sidebar/60 backdrop-blur-xl border border-border/50 h-16 rounded-2xl shadow-sm shadow-black/20 flex items-center justify-between px-2 sm:px-4 transition-all duration-300",
        navbarType === "static" ? "relative" : "sticky top-0 z-40",
      )}
    >
      {/* Left Side */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="p-2 hover:bg-primary/10 rounded-xl cursor-pointer transition-all text-foreground/70 hover:text-primary group"
        >
          {theme === "dark" ? (
            <IconSun
              size={20}
              className="group-hover:rotate-45 transition-transform"
            />
          ) : (
            <IconMoon
              size={20}
              className="group-hover:-rotate-12 transition-transform"
            />
          )}
        </button>

        <div className="h-6 w-px bg-white/10 hidden sm:block" />

        {/* System Online / Refresh (Moved from DashboardHeader) */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-background/50 backdrop-blur-md rounded-xl border border-border/60">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-medium text-foreground/40 uppercase tracking-wide">
              System Online
            </span>
          </div>
        </div>

        <button
          onClick={() => queryClient.invalidateQueries()}
          className="hidden sm:flex p-2 rounded-xl border border-transparent hover:bg-white/5 transition-all group"
          title="Refresh Data"
        >
          <IconRotate
            className={cn(
              "w-4 h-4 text-foreground/60 transition-colors group-hover:text-primary",
              isFetching && "animate-spin",
            )}
          />
        </button>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Notifications (Moved from DashboardHeader) */}
        <button
          onClick={() => router.push("/dashboard/notifications")}
          className="p-2 lg:p-2.5 cursor-pointer rounded-xl hover:bg-white/5 transition-all relative group shadow-sm mr-1"
          title="Notifications"
        >
          <IconBell className="w-6 h-6 text-foreground/60 group-hover:text-amber-500 transition-colors" />
          <span className="absolute top-2.5 right-2.5 lg:top-3 lg:right-3 w-1.5 h-1.5 bg-primary rounded-full ring-2 ring-sidebar" />
        </button>

        <div className="hidden sm:block h-6 w-px bg-white/5 mx-1" />

        <Link href="/dashboard/profile">
          <div className="flex items-center gap-3 pl-1 pr-3 py-1 rounded-full border border-transparent hover:border-white/10 hover:bg-white/5 transition-all cursor-pointer group shadow-sm">
            <div className="relative">
              <UserAvatar
                name={displayName}
                size="sm"
                className="rounded-full group-hover:scale-105 transition-transform"
              />
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 border-2 border-sidebar rounded-full" />
            </div>
            <div className="hidden sm:flex flex-col items-start space-y-.05">
              <span className="text-[13px] font-medium text-foreground/90 group-hover:text-primary transition-colors tracking-wide">
                {displayName}
              </span>
              <span className="text-[10px] font-medium text-foreground/40 uppercase tracking-wide">
                {displayRole}
              </span>
            </div>
            <IconChevronRight className="hidden lg:block w-3 h-3 text-foreground/40 group-hover:text-primary transition-all ml-1" />
          </div>
        </Link>
      </div>
    </div>
  );
}
