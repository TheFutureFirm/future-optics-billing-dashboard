"use client";

import React, { Suspense } from "react";
import { Sidebar } from "./Sidebar";
import { MobileNav } from "./MobileNav";
import { Customizer } from "./Customizer";
import { cn } from "@/lib/utils";
import { useCustomizer } from "./CustomizerContext";
import TopBar from "./TopBar";
import { FloatingSupportChat } from "@/components/ui/FloatingSupportChat";
import { usePathname } from "next/navigation";

export default function DashboardLayout({
  children,
  user,
}: {
  children: React.ReactNode;
  user?: any;
}) {
  const { layoutTheme, contentWidth, navbarType } = useCustomizer();
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/dashboard/admin");

  return (
    <div className={cn(
      "flex min-h-screen bg-background text-foreground relative transition-colors duration-300",
      layoutTheme === "bordered" && "p-2 sm:p-4 gap-2 sm:gap-4"
    )}>
      {/* Desktop Sidebar */}
      <Suspense fallback={<div className="w-20 lg:w-64 bg-sidebar border-r h-screen" />}>
        <Sidebar user={user} />
      </Suspense>

      <div className={cn(
        "flex-1 flex flex-col min-w-0 transition-all duration-300",
        layoutTheme === "bordered" && "border border-border rounded-3xl bg-card/20 backdrop-blur-sm shadow-sm"
      )}>
        {/* Header / Floating Top Bar */}
        {navbarType !== "hidden" && (
          <header className={cn(
            "h-24 flex items-center justify-center px-6 lg:px-10 z-20 pointer-events-none transition-all duration-300",
            navbarType === "sticky" ? "sticky top-0" : "relative"
          )}>
            <div className="w-full pointer-events-auto">
              <TopBar />
            </div>
          </header>
        )}

        {/* Main Content */}
        <div className="w-full flex-1 overflow-x-hidden flex flex-col">
          <main className={cn(
            "p-4 lg:p-10 pb-24 lg:pb-10 flex-1 transition-all duration-300 mx-auto w-full",
            contentWidth === "compact" ? "max-w-6xl" : "max-w-full"
          )}>
            {children}
          </main>
        </div>

        <footer className="p-10 text-center text-[12px] font-medium opacity-20 uppercase tracking-[0.3em] mt-auto mb-20 lg:mb-0">
          © {new Date().getFullYear()}, Future Firm Dashboard
        </footer>
      </div>

      {/* Mobile Bottom Navigation */}
      <Suspense fallback={null}>
        <MobileNav />
      </Suspense>

      {/* Template Customizer (Floating Button + Drawer) */}
      <Customizer />

      {!isAdminRoute && <FloatingSupportChat />}
    </div>
  );
}
