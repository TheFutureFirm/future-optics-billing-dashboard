"use client";

import { useState } from "react";
import {
  IconSettings,
  IconX,
  IconRotate,
  IconSun,
  IconMoon,
  IconDeviceDesktop,
  IconLayoutSidebar,
  IconLayoutSidebarLeftCollapse,
  IconLayoutNavbar,
  IconLayoutNavbarFilled,
  IconLayoutColumns,
  IconLayoutAlignCenter,
  IconAlignLeft,
  IconAlignRight,
} from "@tabler/icons-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { useCustomizer } from "./CustomizerContext";

import { useMounted } from "@/hooks/use-mounted";

export function Customizer() {
  const [isOpen, setIsOpen] = useState(false);
  const mounted = useMounted();
  const { theme, setTheme } = useTheme();
  const {
    layoutTheme,
    setLayoutTheme,
    menuType,
    setMenuType,
    navbarType,
    setNavbarType,
    contentWidth,
    setContentWidth,
    direction,
    setDirection,
  } = useCustomizer();

  return (
    <>
      {/* Floating Gear Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed right-0 top-1/4 sm:top-1/2 -translate-y-1/2 z-40 bg-primary p-2.5 rounded-l-xl shadow-md shadow-primary/30 text-white hover:bg-primary/90 transition-all hover:pr-5 group cursor-pointer"
      >
        <IconSettings
          className="animate-spin-slow group-hover:rotate-90 transition-transform duration-500"
          size={24}
        />
      </button>

      {/* Slide-over Panel */}
      <AnimatePresence mode="wait">
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-50 cursor-pointer"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed right-0 top-0 bottom-0 w-full sm:w-85 bg-sidebar border-l border-border/50 shadow-md z-50 flex flex-col text-foreground"
            >
              {/* Header */}
              <div className="p-6 border-b border-border/50 flex items-center justify-between bg-sidebar">
                <div>
                  <h2 className="text-lg font-medium tracking-wide">
                    Template Customizer
                  </h2>
                  <p className="text-xs text-foreground/60 mt-1">
                    Customize and preview in real time
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      // Reset to defaults
                      setLayoutTheme("default");
                      setMenuType("expanded");
                      setNavbarType("static");
                      setContentWidth("wide");
                      setDirection("ltr");
                      setTheme("system");
                    }}
                    className="p-2 hover:bg-foreground/5 rounded-lg transition-colors text-foreground/60 hover:text-primary cursor-pointer"
                  >
                    <IconRotate size={18} />
                  </button>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-2 hover:bg-foreground/5 rounded-lg transition-colors text-foreground/60 hover:text-red-400 cursor-pointer"
                  >
                    <IconX size={18} />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar scroll-smooth">
                {/* Style (Mode) */}
                <section>
                  <div className="bg-primary/10 text-primary text-[12px] font-medium px-2.5 py-1 rounded inline-block uppercase tracking-wider mb-4">
                    Theming
                  </div>
                  <h3 className="text-[11px] font-medium mb-4 text-foreground/60 uppercase tracking-wide">
                    STYLE (MODE)
                  </h3>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: "light", icon: IconSun, label: "Light" },
                      { id: "dark", icon: IconMoon, label: "Dark" },
                      {
                        id: "system",
                        icon: IconDeviceDesktop,
                        label: "System",
                      },
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        onClick={() => setTheme(mode.id)}
                        className={cn(
                          "flex flex-col items-center gap-2 p-4 rounded-xl border transition-all duration-200 cursor-pointer",
                          theme === mode.id
                            ? "bg-primary/10 border-primary text-primary"
                            : "bg-card/50 border-border/50 text-foreground/60 hover:border-border hover:text-foreground/80",
                        )}
                      >
                        <mode.icon size={22} />
                        <span className="text-[12px] font-medium uppercase tracking-wide">
                          {mode.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Themes */}
                <section>
                  <h3 className="text-[11px] font-medium mb-4 text-foreground/40 uppercase tracking-wide">
                    Themes
                  </h3>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: "default", label: "Default" },
                      { id: "bordered", label: "Bordered" },
                      { id: "semi-dark", label: "Semi Dark" },
                    ].map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setLayoutTheme(t.id as any)}
                        className={cn(
                          "flex flex-col items-center gap-2 p-2 rounded-xl border transition-all duration-200 cursor-pointer",
                          layoutTheme === t.id
                            ? "border-primary ring-1 ring-primary"
                            : "border-border/50 hover:border-border",
                        )}
                      >
                        <div className="w-full aspect-4/3 bg-card rounded-lg relative overflow-hidden shadow-inner border border-border/50">
                          {/* Mini layout previews */}
                          <div className="absolute top-1 left-1 right-1 h-3 bg-foreground/5 rounded-sm" />
                          <div className="absolute top-5 left-1 w-4 bottom-1 bg-foreground/5 rounded-sm" />
                          {t.id === "bordered" && (
                            <div className="absolute inset-1 border border-foreground/10 rounded-sm" />
                          )}
                          {t.id === "semi-dark" && (
                            <div className="absolute top-5 left-1 w-4 bottom-1 bg-primary/20 rounded-sm" />
                          )}
                        </div>
                        <span className="text-[12px] font-medium uppercase tracking-wideer text-foreground/60">
                          {t.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>

                <div className="h-px bg-border/50" />

                <section>
                  <div className="bg-primary/10 text-primary text-[12px] font-medium px-2.5 py-1 rounded inline-block uppercase tracking-wider mb-4">
                    Layout
                  </div>

                  {/* Menu (Navigation) */}
                  <div className="mb-6">
                    <h3 className="text-[11px] font-medium mb-4 text-foreground/40 uppercase tracking-wide">
                      Menu (Navigation)
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        {
                          id: "expanded",
                          icon: IconLayoutSidebar,
                          label: "Expanded",
                        },
                        {
                          id: "collapsed",
                          icon: IconLayoutSidebarLeftCollapse,
                          label: "Collapsed",
                        },
                      ].map((m) => (
                        <button
                          key={m.id}
                          onClick={() => setMenuType(m.id as any)}
                          className={cn(
                            "flex items-center gap-3 p-3.5 rounded-xl border transition-all cursor-pointer",
                            menuType === m.id
                              ? "bg-primary/10 border-primary text-primary"
                              : "bg-card/50 border-border/50 text-foreground/40 hover:border-border",
                          )}
                        >
                          <m.icon size={20} />
                          <span className="text-[12px] font-medium uppercase tracking-wide">
                            {m.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Navbar Type */}
                  <div className="mb-6">
                    <h3 className="text-[11px] font-medium mb-4 text-foreground/40 uppercase tracking-wide">
                      Navbar Type
                    </h3>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        {
                          id: "sticky",
                          icon: IconLayoutNavbarFilled,
                          label: "Sticky",
                        },
                        {
                          id: "static",
                          icon: IconLayoutNavbar,
                          label: "Static",
                        },
                        { id: "hidden", icon: IconX, label: "Hidden" },
                      ].map((n) => (
                        <button
                          key={n.id}
                          onClick={() => setNavbarType(n.id as any)}
                          className={cn(
                            "flex flex-col items-center gap-2 p-3 rounded-xl border transition-all cursor-pointer",
                            navbarType === n.id
                              ? "bg-primary/10 border-primary text-primary"
                              : "bg-card/50 border-border/50 text-foreground/40 hover:border-border",
                          )}
                        >
                          <n.icon size={18} />
                          <span className="text-[12px] font-medium uppercase tracking-wide">
                            {n.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Content Width */}
                  <div className="mb-6">
                    <h3 className="text-[11px] font-medium mb-4 text-foreground/40 uppercase tracking-wide">
                      Content
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        {
                          id: "compact",
                          icon: IconLayoutAlignCenter,
                          label: "Compact",
                        },
                        { id: "wide", icon: IconLayoutColumns, label: "Wide" },
                      ].map((c) => (
                        <button
                          key={c.id}
                          onClick={() => setContentWidth(c.id as any)}
                          className={cn(
                            "flex items-center gap-3 p-3.5 rounded-xl border transition-all cursor-pointer",
                            contentWidth === c.id
                              ? "bg-primary/10 border-primary text-primary"
                              : "bg-card/50 border-border/50 text-foreground/40 hover:border-border",
                          )}
                        >
                          <c.icon size={20} />
                          <span className="text-[12px] font-medium uppercase tracking-wide">
                            {c.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Direction */}
                  <div>
                    <h3 className="text-[11px] font-medium mb-4 text-foreground/40 uppercase tracking-wide">
                      Direction
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { id: "ltr", icon: IconAlignLeft, label: "LTR" },
                        { id: "rtl", icon: IconAlignRight, label: "RTL" },
                      ].map((d) => (
                        <button
                          key={d.id}
                          onClick={() => setDirection(d.id as any)}
                          className={cn(
                            "flex items-center gap-3 p-3.5 rounded-xl border transition-all cursor-pointer",
                            direction === d.id
                              ? "bg-primary/10 border-primary text-primary"
                              : "bg-card/50 border-border/50 text-foreground/40 hover:border-border",
                          )}
                        >
                          <d.icon size={20} />
                          <span className="text-[12px] font-medium uppercase tracking-wide">
                            {d.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </section>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
