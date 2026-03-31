"use client";

import { IconMoon, IconSun } from "@tabler/icons-react";
import { useTheme } from "next-themes";

export function AuthThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme !== "light";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/10 bg-white/80 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm backdrop-blur-md transition-all hover:border-sky-400/50 hover:text-slate-950 dark:border-[#7367F0]/35 dark:bg-[#2A2B3D]/90 dark:text-white/85 dark:hover:border-[#8D82FF] dark:hover:bg-[#31334A] dark:hover:text-white"
      aria-label="Toggle color theme"
    >
      {isDark ? <IconSun size={16} /> : <IconMoon size={16} />}
      {isDark ? "Light" : "Dark"}
    </button>
  );
}
