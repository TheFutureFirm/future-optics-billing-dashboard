"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import Link from "next/link";
import { CreateCustomerModal } from "@/components/crm/CreateCustomerModal";

export default function QuickActionsCard() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const actions = [
    { label: "Add Client", url: null, action: () => setIsCreateModalOpen(true) },
    { label: "Finance", url: "/dashboard/reports/daily", action: null },
    { label: "Sites", url: "/dashboard/network/sites", action: null },
    { label: "Bulk Message", url: "/dashboard/messages/bulk-sms", action: null },
    { label: "Export Clients", url: "/dashboard/crm/customers", action: null },
    { label: "CRM", url: "/dashboard/crm/customers", action: null }
  ];

  return (
    <>
      <Card className="h-full">
        <CardContent className="p-6 grid grid-cols-2 gap-3 h-full">
          {actions.map((action, idx) => (
            <motion.div 
              key={action.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
            >
              {action.action ? (
                <Button 
                  variant="outline" 
                  onClick={action.action}
                  className="w-full h-full py-2 text-sm font-semibold border-border hover:bg-primary/10 hover:text-primary hover:border-primary/50 cursor-pointer transition-all active:scale-95"
                >
                  {action.label}
                </Button>
              ) : (
                <Button 
                  variant="outline" 
                  className="w-full h-full py-2 text-sm font-semibold border-border hover:bg-primary/10 hover:text-primary hover:border-primary/50 cursor-pointer transition-all active:scale-95"
                  asChild
                >
                  <Link href={action.url!}>{action.label}</Link>
                </Button>
              )}
            </motion.div>
          ))}
        </CardContent>
      </Card>

      <CreateCustomerModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </>
  );
}
