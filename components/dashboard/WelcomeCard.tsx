"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import Link from "next/link";

export default function WelcomeCard() {
  const searchParams = useSearchParams();
  const proxyName = searchParams?.get("proxyCompany");
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="bg-primary/10 border-none relative min-h-[220px]">
        <CardContent className="p-8 h-full flex flex-col justify-center">
          <div className="space-y-2 relative z-10">
            <h2 className="text-2xl font-semibold text-primary uppercase">
              Welcome Back {proxyName || "Valued User"}!
            </h2>
            <p className="text-sm opacity-60">Total Income Today</p>
            <div className="text-3xl font-mono pt-2">Ksh 795</div>
            <div className="pt-4">
              <Button className="rounded-lg px-6 cursor-pointer py-2" asChild>
                <Link href="/dashboard/reports/daily">View Sales</Link>
              </Button>
            </div>
          </div>
          
          {/* Character Illustration */}
          <div className="absolute right-15 bottom-0 w-40 h-40 md:w-75 md:h-75 opacity-100 pointer-events-none translate-x-8 translate-y-4">
            <img src="/main-illustration.svg" alt="Illustration" className="w-full h-full object-contain" />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
