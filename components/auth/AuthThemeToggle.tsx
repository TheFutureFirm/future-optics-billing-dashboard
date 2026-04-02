"use client";

import * as React from "react";
import { IconMoon, IconSun } from "@tabler/icons-react";
import { useTheme } from "next-themes";

export function AuthThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button
        type="button"
        className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/10 bg-white/80 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm backdrop-blur-md opacity-0"
        aria-label="Toggle color theme"
      >
        <span className="w-16 h-5" />
      </button>
    );
  }

  const isDark = resolvedTheme !== "light";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="inline-flex cursor-pointer items-center gap-2 rounded-[1.25rem] border border-border bg-card/80 px-4 py-2 text-[13px] font-normal tracking-wide text-foreground/80 shadow-sm backdrop-blur-md transition-all hover:bg-primary/5 hover:text-foreground"
      aria-label="Toggle color theme"
    >
      {isDark ? (
        <IconSun size={16} stroke={2.5} />
      ) : (
        <IconMoon size={16} stroke={2.5} />
      )}
      {isDark ? "Light" : "Dark"}
    </button>
  );
}
