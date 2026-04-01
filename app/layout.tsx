import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/Toaster";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

// JetBrains Mono for numeric displays
import { JetBrains_Mono } from "next/font/google";
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Future Firm - Billing Software",
  description: "Future Firm - Billing Software",
};

import { CustomizerProvider } from "@/components/layout/CustomizerContext";
import { QueryProvider } from "@/components/providers/QueryProvider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${outfit.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body suppressHydrationWarning className="min-h-full flex flex-col font-sans">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          disableTransitionOnChange
        >
          <QueryProvider>
            <CustomizerProvider>
              <Suspense fallback={null}>
                {children}
              </Suspense>
              <Toaster />
            </CustomizerProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
