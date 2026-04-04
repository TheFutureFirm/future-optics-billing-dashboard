"use client";

import React, { useState, useEffect, Suspense } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { IconChevronRight } from "@tabler/icons-react";
import { useSearchParams } from "next/navigation";

function SystemSettingsContent() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "system");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync tab with URL
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab) setActiveTab(tab);
  }, [searchParams]);

  // States for toggles
  const [taxEnabled, setTaxEnabled] = useState(false);
  const [mpesaBusinessEnabled, setMpesaBusinessEnabled] = useState(true);
  const [mpesaPersonalPaybillEnabled, setMpesaPersonalPaybillEnabled] = useState(false);
  const [mpesaPersonalTillEnabled, setMpesaPersonalTillEnabled] = useState(true);
  const [bankSaccoEnabled, setBankSaccoEnabled] = useState(true);

  // Notification states
  const [smsNotifications, setSmsNotifications] = useState({
    newCustomer: true,
    balanceDeposit: true,
    newInvoice: true,
    newPayment: true,
    paymentReminder: true,
    expiryNotification: true,
  });
  
  const [waNotifications, setWaNotifications] = useState({
    newCustomer: false,
    balanceDeposit: false,
    newInvoice: false,
    newPayment: true,
    paymentReminder: false,
    expiryNotification: false,
  });

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("future_optics_settings");
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.taxEnabled !== undefined) setTaxEnabled(data.taxEnabled);
        if (data.mpesaBusinessEnabled !== undefined) setMpesaBusinessEnabled(data.mpesaBusinessEnabled);
        if (data.mpesaPersonalPaybillEnabled !== undefined) setMpesaPersonalPaybillEnabled(data.mpesaPersonalPaybillEnabled);
        if (data.mpesaPersonalTillEnabled !== undefined) setMpesaPersonalTillEnabled(data.mpesaPersonalTillEnabled);
        if (data.bankSaccoEnabled !== undefined) setBankSaccoEnabled(data.bankSaccoEnabled);
        if (data.smsNotifications) setSmsNotifications(data.smsNotifications);
        if (data.waNotifications) setWaNotifications(data.waNotifications);
      } catch (e) {
        console.error("Failed to load settings", e);
      }
    }
  }, []);

  const handleSave = () => {
    setIsSubmitting(true);
    
    // Save to localStorage
    const settingsToSave = {
      taxEnabled,
      mpesaBusinessEnabled,
      mpesaPersonalPaybillEnabled,
      mpesaPersonalTillEnabled,
      bankSaccoEnabled,
      smsNotifications,
      waNotifications
    };
    localStorage.setItem("future_optics_settings", JSON.stringify(settingsToSave));

    setTimeout(() => {
      setIsSubmitting(false);
      toast.success("Settings Saved", { description: "Your core system preferences have been updated." });
    }, 1000);
  };

  const tabs = [
    { id: "system", label: "System Settings" },
    { id: "company", label: "Company Settings" },
    { id: "payment", label: "Payment Settings" },
    { id: "sms", label: "SMS Settings" },
    { id: "whatsapp", label: "Whatsapp Settings" },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case "system":
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-1">System Settings</h3>
              <p className="text-[13px] text-foreground/50">Edit your system details</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground/80">Date Format</label>
                <input type="text" defaultValue="Jan 1, 2015" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground/80">Time Format</label>
                <input type="text" defaultValue="10:30 PM" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground/80">Customer Prefix</label>
                <input type="text" defaultValue="FT" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground/80">Invoice Prefix</label>
                <input type="text" defaultValue="INV" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground/80">Bill Prefix</label>
                <input type="text" defaultValue="BIL" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground/80">Expense Prefix</label>
                <input type="text" defaultValue="EXP" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground" />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-semibold text-foreground/80">Invoice/Bill Footer Title</label>
                <input type="text" placeholder="Enter Footer Title" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground" />
              </div>
            </div>
            
            <div className="flex justify-end pt-4">
               <Button onClick={handleSave} disabled={isSubmitting} className="bg-primary hover:bg-primary/90 text-white rounded-xl px-6 h-10 shadow-lg shadow-primary/20 cursor-pointer">
                 {isSubmitting ? "Saving..." : "Save Changes"}
               </Button>
            </div>
          </div>
        );
      
      case "company":
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-1">Company Settings</h3>
              <p className="text-[13px] text-foreground/50">Edit your company details</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground/80">Company Name *</label>
                <input type="text" defaultValue="THE FUTURE OPTICS" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground/80">Address</label>
                <input type="email" defaultValue="Thefutureoptics@gmail.com" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground/80">City</label>
                <input type="text" defaultValue="Nairobi" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground/80">Country</label>
                <input type="text" defaultValue="Kenya" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground/80">Phone Number</label>
                <input type="text" defaultValue="0742808580" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground/80">Company Registration Number</label>
                <input type="text" placeholder="Enter Company Registration Number" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground" />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-semibold text-foreground/80">Timezone</label>
                <input type="text" defaultValue="(GMT+3:00) Africa/Nairobi (Eastern African Time)" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground" />
              </div>
            </div>

            <div className="flex items-center gap-6 pt-2">
              <span className="text-[13px] font-semibold text-foreground/80">Tax Number</span>
              <div 
                className={cn("w-10 h-5 rounded-full relative cursor-pointer transition-colors", taxEnabled ? "bg-primary" : "bg-white/10")}
                onClick={() => setTaxEnabled(!taxEnabled)}
              >
                <div className={cn("absolute top-0.5 left-0.5 bg-white w-4 h-4 rounded-full transition-transform", taxEnabled ? "translate-x-5" : "translate-x-0")} />
              </div>
            </div>
            
            <div className="flex justify-end pt-4">
               <Button onClick={handleSave} disabled={isSubmitting} className="bg-primary hover:bg-primary/90 text-white rounded-xl px-6 h-10 shadow-lg shadow-primary/20 cursor-pointer">
                 {isSubmitting ? "Saving..." : "Save Changes"}
               </Button>
            </div>
          </div>
        );

      case "payment":
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 flex flex-col h-full">
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-1">Payment Settings</h3>
              <p className="text-[13px] text-foreground/50 max-w-2xl leading-relaxed">
                These details will be used to collect invoice payments. Each invoice will have a payment button based on the below configuration. Enable either one Gateway for Both PPPoE and Hotspot or Two gateways for each and not more than two gateways at a time.
              </p>
            </div>
            
            <div className="space-y-1 flex-1">
               {[
                 { label: "Mpesa Business Till or Paybill", state: mpesaBusinessEnabled, setter: setMpesaBusinessEnabled },
                 { label: "Mpesa Personal Paybill", state: mpesaPersonalPaybillEnabled, setter: setMpesaPersonalPaybillEnabled },
                 { label: "Mpesa Personal Till/Buy Goods", state: mpesaPersonalTillEnabled, setter: setMpesaPersonalTillEnabled },
                 { label: "Bank and Sacco", state: bankSaccoEnabled, setter: setBankSaccoEnabled },
               ].map((item, idx) => (
                 <div key={idx} className="flex justify-between items-center py-4 border-b border-border/60 hover:bg-white/5 transition-colors px-3 rounded-xl cursor-pointer" onClick={() => item.setter(!item.state)}>
                   <div className="flex items-center gap-4">
                     <span className="text-[14px] font-semibold text-foreground/90">{item.label}</span>
                     <div className={cn("w-10 h-5 rounded-full relative transition-colors", item.state ? "bg-primary" : "bg-white/10")}>
                       <div className={cn("absolute top-0.5 left-0.5 bg-white w-4 h-4 rounded-full transition-transform", item.state ? "translate-x-5" : "translate-x-0")} />
                     </div>
                   </div>
                   <IconChevronRight size={18} className="text-foreground/40" />
                 </div>
               ))}
            </div>

            <div className="flex justify-end pt-4">
               <Button onClick={handleSave} disabled={isSubmitting} className="bg-primary hover:bg-primary/90 text-white rounded-xl px-6 h-10 shadow-lg shadow-primary/20 cursor-pointer">
                 {isSubmitting ? "Saving..." : "Save Changes"}
               </Button>
            </div>
          </div>
        );

      case "sms":
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 flex flex-col h-full">
             <div>
              <h3 className="text-lg font-semibold text-foreground mb-1">SMS Settings</h3>
              <p className="text-[13px] text-foreground/50">Edit your SMS settings</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-1.5 md:col-span-1">
                <label className="text-xs font-semibold text-foreground/80">SMS Provider</label>
                <input type="text" defaultValue="TextSMS" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground" />
              </div>
              <div className="space-y-1.5 md:col-span-1">
                <label className="text-xs font-semibold text-foreground/80">API Token</label>
                <input type="password" defaultValue="101d5737dad7052a55c28913ff75" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground" />
              </div>
              <div className="space-y-1.5 md:col-span-1">
                <label className="text-xs font-semibold text-foreground/80">Sender ID</label>
                <input type="text" defaultValue="TextSMS" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground" />
              </div>
              <div className="space-y-1.5 md:col-span-1">
                <label className="text-xs font-semibold text-foreground/80">Partner ID</label>
                <input type="text" defaultValue="9218" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground" />
              </div>
            </div>

            <div className="pt-6 border-t border-border/60 flex-1">
              <h4 className="text-[15px] font-semibold text-foreground mb-4">Notification Settings</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-4">
                {['newCustomer', 'newInvoice', 'paymentReminder', 'balanceDeposit', 'newPayment', 'expiryNotification'].map((key) => {
                  const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                  const val = smsNotifications[key as keyof typeof smsNotifications];
                  return (
                    <div key={key} className="flex justify-between items-center py-2 px-4 rounded-xl border border-border/60 bg-background/30 cursor-pointer hover:bg-white/5 transition-colors" onClick={() => setSmsNotifications({...smsNotifications, [key]: !val})}>
                      <span className="text-[13px] font-semibold text-foreground/80">{label}</span>
                      <div className={cn("w-10 h-5 rounded-full relative transition-colors", val ? "bg-primary" : "bg-white/10")}>
                        <div className={cn("absolute top-0.5 left-0.5 bg-white w-4 h-4 rounded-full transition-transform", val ? "translate-x-5" : "translate-x-0")} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end pt-4">
               <Button onClick={handleSave} disabled={isSubmitting} className="bg-primary hover:bg-primary/90 text-white rounded-xl px-6 h-10 shadow-lg shadow-primary/20 cursor-pointer">
                 {isSubmitting ? "Saving..." : "Save Changes"}
               </Button>
            </div>
          </div>
        );

      case "whatsapp":
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 flex flex-col h-full">
             <div>
              <h3 className="text-lg font-semibold text-foreground mb-1">Whatsapp Settings</h3>
              <p className="text-[13px] text-foreground/50">Edit your Whatsapp settings</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground/80">Whatsapp Url</label>
              <input type="url" placeholder="Enter Whatsapp Url" className="w-full bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground" />
            </div>

            <div className="pt-6 border-t border-border/60 flex-1">
              <h4 className="text-[15px] font-semibold text-foreground mb-4">Notification Settings</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-4">
                {['newCustomer', 'newInvoice', 'paymentReminder', 'balanceDeposit', 'newPayment', 'expiryNotification'].map((key) => {
                  const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                  const val = waNotifications[key as keyof typeof waNotifications];
                  return (
                    <div key={key} className="flex justify-between items-center py-2 px-4 rounded-xl border border-border/60 bg-background/30 cursor-pointer hover:bg-white/5 transition-colors" onClick={() => setWaNotifications({...waNotifications, [key]: !val})}>
                      <span className="text-[13px] font-semibold text-foreground/80">{label}</span>
                      <div className={cn("w-10 h-5 rounded-full relative transition-colors", val ? "bg-primary" : "bg-white/10")}>
                        <div className={cn("absolute top-0.5 left-0.5 bg-white w-4 h-4 rounded-full transition-transform", val ? "translate-x-5" : "translate-x-0")} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end pt-4">
               <Button onClick={handleSave} disabled={isSubmitting} className="bg-primary hover:bg-primary/90 text-white rounded-xl px-6 h-10 shadow-lg shadow-primary/20 cursor-pointer">
                 {isSubmitting ? "Saving..." : "Save Changes"}
               </Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const getActiveTabLabel = () => {
    return tabs.find(t => t.id === activeTab)?.label || "Settings";
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 h-full flex flex-col">
        <DashboardHeader title={getActiveTabLabel()} />

        <div className="flex-1 bg-card border border-white/10 dark:border-border/60 rounded-2xl p-8 shadow-sm mb-8">
          {renderTabContent()}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default function SystemSettingsPage() {
  return (
    <Suspense fallback={
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    }>
      <SystemSettingsContent />
    </Suspense>
  );
}
