"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

type LayoutTheme = "default" | "bordered" | "semi-dark";
type MenuType = "expanded" | "collapsed";
type NavbarType = "sticky" | "static" | "hidden";
type ContentWidth = "compact" | "wide";
type Direction = "ltr" | "rtl";

interface CustomizerContextType {
  layoutTheme: LayoutTheme;
  setLayoutTheme: (theme: LayoutTheme) => void;
  menuType: MenuType;
  setMenuType: (type: MenuType) => void;
  navbarType: NavbarType;
  setNavbarType: (type: NavbarType) => void;
  contentWidth: ContentWidth;
  setContentWidth: (width: ContentWidth) => void;
  direction: Direction;
  setDirection: (dir: Direction) => void;
}

const CustomizerContext = createContext<CustomizerContextType | undefined>(undefined);

export function CustomizerProvider({ children }: { children: React.ReactNode }) {
  const [layoutTheme, setLayoutTheme] = useState<LayoutTheme>("default");
  const [menuType, setMenuType] = useState<MenuType>("expanded");
  const [navbarType, setNavbarType] = useState<NavbarType>("static");
  const [contentWidth, setContentWidth] = useState<ContentWidth>("wide");
  const [direction, setDirection] = useState<Direction>("ltr");

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("dashboard-customizer");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.layoutTheme) setLayoutTheme(parsed.layoutTheme);
        if (parsed.menuType) setMenuType(parsed.menuType);
        if (parsed.navbarType) setNavbarType(parsed.navbarType);
        if (parsed.contentWidth) setContentWidth(parsed.contentWidth);
        if (parsed.direction) setDirection(parsed.direction);
      } catch (e) {
        console.error("Failed to parse saved customizer settings", e);
      }
    }
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    const settings = { layoutTheme, menuType, navbarType, contentWidth, direction };
    localStorage.setItem("dashboard-customizer", JSON.stringify(settings));
    
    // Apply direction to HTML tag
    document.documentElement.dir = direction;
  }, [layoutTheme, menuType, navbarType, contentWidth, direction]);

  return (
    <CustomizerContext.Provider value={{
      layoutTheme, setLayoutTheme,
      menuType, setMenuType,
      navbarType, setNavbarType,
      contentWidth, setContentWidth,
      direction, setDirection
    }}>
      {children}
    </CustomizerContext.Provider>
  );
}

export function useCustomizer() {
  const context = useContext(CustomizerContext);
  if (context === undefined) {
    throw new Error("useCustomizer must be used within a CustomizerProvider");
  }
  return context;
}
