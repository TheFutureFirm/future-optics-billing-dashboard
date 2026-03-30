"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

function hashSeed(input: string) {
  let hash = 0;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(index);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

function initialsFor(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "U";
}

function fallbackSvg(name: string, hue: number) {
  const safeName = name || "User";
  const initials = initialsFor(safeName);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
      <defs>
        <linearGradient id="avatar-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="hsl(${hue} 78% 58%)" />
          <stop offset="100%" stop-color="hsl(${(hue + 48) % 360} 72% 42%)" />
        </linearGradient>
      </defs>
      <rect width="128" height="128" rx="28" fill="url(#avatar-gradient)" />
      <text x="50%" y="53%" dominant-baseline="middle" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="44" font-weight="700" fill="white">${initials}</text>
    </svg>
  `;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function UserAvatar({ name, size = "md", className }: UserAvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const { primaryUrl, secondaryUrl, finalFallbackUrl } = useMemo(() => {
    const safeName = name?.trim() || "User Avatar";
    const seed = encodeURIComponent(`${safeName}-${hashSeed(safeName)}`);
    const hue = Number.parseInt(hashSeed(safeName).slice(0, 2), 36) % 360;

    return {
      primaryUrl: `https://api.dicebear.com/9.x/notionists/svg?seed=${seed}&backgroundType=gradientLinear&radius=24`,
      secondaryUrl: `https://api.dicebear.com/9.x/initials/svg?seed=${seed}&backgroundType=gradientLinear&radius=24`,
      finalFallbackUrl: fallbackSvg(safeName, hue),
    };
  }, [name]);

  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-16 h-16",
    xl: "w-24 h-24",
  };

  const source = imageFailed ? secondaryUrl : primaryUrl;

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-white/20 bg-[#1e1e2d] shadow-lg shadow-black/10 transition-transform active:scale-95 select-none",
        sizeClasses[size],
        className
      )}
    >
      <img
        src={source}
        alt={`${name} avatar`}
        className="h-full w-full object-cover"
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={(event) => {
          if (!imageFailed) {
            setImageFailed(true);
            return;
          }

          event.currentTarget.onerror = null;
          event.currentTarget.src = finalFallbackUrl;
        }}
      />
    </div>
  );
}
