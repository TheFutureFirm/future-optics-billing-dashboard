"use client";

import React, { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import WelcomeCard from "@/components/dashboard/WelcomeCard";
import QuickActionsCard from "@/components/dashboard/QuickActionsCard";
import {
  ClientsStatistics,
  SiteStatistics,
} from "@/components/dashboard/StatsGrid";
import {
  DailyEntries,
  DailyIncome,
  EarningsDonut,
} from "@/components/dashboard/ChartCards";
import { YearlyReport } from "@/components/dashboard/YearlyReport";
import {
  PackageTable,
  AccountUsage,
} from "@/components/dashboard/FinancialTable";
import { IconAlertTriangle } from "@tabler/icons-react";
import {
  useAnalytics,
  useCustomers,
  usePackages,
  useSites,
  useTransactions,
  useDashboardCollection,
} from "@/lib/hooks/useApi";

function formatDayLabel(dateValue: string) {
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime())
    ? "N/A"
    : date.toLocaleDateString(undefined, { weekday: "short" });
}

function formatMonthLabel(dateValue: string) {
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime())
    ? "N/A"
    : date.toLocaleDateString(undefined, { month: "short" });
}

export default function DashboardPage() {
  const {
    data: analytics,
    isLoading: analyticsLoading,
    error: analyticsError,
  } = useAnalytics();
  const {
    data: customers,
    isLoading: customersLoading,
    error: customersError,
  } = useCustomers({ limit: 500 });
  const { data: packages } = usePackages();
  const { data: sites } = useSites();
  const {
    data: transactions,
    isLoading: transactionsLoading,
    error: transactionsError,
  } = useTransactions();
  const { data: expenses } = useDashboardCollection<any>("expense-items", {
    limit: 500,
  });

  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const isLoading = analyticsLoading || customersLoading || transactionsLoading;
  const hasError = analyticsError || customersError || transactionsError;

  const dailyEntriesData = React.useMemo(() => {
    const bucket = new Map<string, number>();
    (transactions || []).forEach((transaction: any) => {
      const label = formatDayLabel(
        transaction.date ||
          transaction.createdAt ||
          transaction.transactionDate ||
          "",
      );
      bucket.set(label, (bucket.get(label) || 0) + 1);
    });
    return [...bucket.entries()]
      .map(([day, value]) => ({ day, value }))
      .slice(-7);
  }, [transactions]);

  const dailyIncomeData = React.useMemo(() => {
    const bucket = new Map<string, number>();
    (transactions || []).forEach((transaction: any) => {
      const label = formatDayLabel(
        transaction.date ||
          transaction.createdAt ||
          transaction.transactionDate ||
          "",
      );
      const amount = Number(transaction.amount || transaction.amountPaid || 0);
      bucket.set(label, (bucket.get(label) || 0) + amount);
    });
    return [...bucket.entries()]
      .map(([name, value]) => ({ name, value }))
      .slice(-7);
  }, [transactions]);

  const totalRevenue = React.useMemo(
    () =>
      (transactions || []).reduce(
        (sum: number, transaction: any) =>
          sum + Number(transaction.amount || transaction.amountPaid || 0),
        0,
      ),
    [transactions],
  );

  const totalExpenses = React.useMemo(
    () =>
      (expenses || []).reduce(
        (sum: number, expense: any) => sum + Number(expense.amount || 0),
        0,
      ),
    [expenses],
  );

  const yearlyReportData = React.useMemo(() => {
    const bucket = new Map<
      string,
      { month: string; earning: number; expense: number }
    >();

    (transactions || []).forEach((transaction: any) => {
      const month = formatMonthLabel(
        transaction.date ||
          transaction.createdAt ||
          transaction.transactionDate ||
          "",
      );
      const current = bucket.get(month) || { month, earning: 0, expense: 0 };
      current.earning += Number(
        transaction.amount || transaction.amountPaid || 0,
      );
      bucket.set(month, current);
    });

    (expenses || []).forEach((expense: any) => {
      const month = formatMonthLabel(expense.date || expense.createdAt || "");
      const current = bucket.get(month) || { month, earning: 0, expense: 0 };
      current.expense += Number(expense.amount || 0);
      bucket.set(month, current);
    });

    return [...bucket.values()];
  }, [expenses, transactions]);

  const packageTableData = React.useMemo(() => {
    const bucket = new Map<
      string,
      {
        package: string;
        serviceType: string;
        subscription: number;
        revenue: number;
      }
    >();

    (transactions || []).forEach((transaction: any) => {
      const packageName =
        transaction.packageTitle || transaction.packageName || "Unclassified";
      const current = bucket.get(packageName) || {
        package: packageName,
        serviceType: transaction.serviceType || "Transactions",
        subscription: 0,
        revenue: 0,
      };
      current.subscription += 1;
      current.revenue += Number(
        transaction.amount || transaction.amountPaid || 0,
      );
      bucket.set(packageName, current);
    });

    return [...bucket.values()]
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [transactions]);

  const activePercentage = analytics?.totalCustomers
    ? ((analytics?.activeCustomers || 0) / analytics.totalCustomers) * 100
    : 0;
  const strokeDashoffset = isMounted
    ? 452 - (452 * activePercentage) / 100
    : 452;

  if (hasError) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <div className="rounded-3xl border border-red-500/20 bg-card/40 p-8 max-w-md text-center shadow-sm">
            <div className="mx-auto w-12 h-12 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-400 mb-4">
              <IconAlertTriangle size={24} />
            </div>
            <h2 className="text-lg text-foreground">
              Failed to Load Dashboard
            </h2>
            <div className="mt-3 text-[12px] text-foreground/55 space-y-1">
              {analyticsError && <p>Analytics: {(analyticsError as Error).message}</p>}
              {customersError && <p>Customers: {(customersError as Error).message}</p>}
              {transactionsError && <p>Transactions: {(transactionsError as Error).message}</p>}
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 mt-10 lg:mt-0">
        
        {/* Row 1: Header / Welcome Actions */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-7">
            <WelcomeCard />
          </div>
          <div className="xl:col-span-5">
            <QuickActionsCard />
          </div>
        </div>

        {/* Row 2: Main Statistics */}
        {isLoading ? (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-8 h-96 rounded-3xl bg-card/40 animate-pulse border border-white/10" />
            <div className="xl:col-span-4 h-96 rounded-3xl bg-card/40 animate-pulse border border-white/10" />
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-8">
              <ClientsStatistics customers={customers || []} analytics={analytics} />
            </div>
            <div className="xl:col-span-4">
              <SiteStatistics sites={sites || []} />
            </div>
          </div>
        )}

        {/* Divider matching super admin theme */}
        <div className="w-full border-t border-border/60 pt-6" />

        {/* Row 3: Micro Metrics & Visuals */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-80 rounded-3xl bg-card/40 animate-pulse border border-white/10" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="h-full">
              <DailyEntries data={dailyEntriesData} />
            </div>
            
            {/* Glassmorphic Custom Stat Card */}
            <div className="h-full">
              <div className="rounded-3xl border border-white/10 bg-card/40 backdrop-blur-2xl p-6 shadow-sm h-full flex flex-col justify-between items-center text-center relative overflow-hidden group transition-colors hover:bg-card/60">
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 blur-3xl -mr-16 -mt-16 group-hover:bg-orange-500/15 transition-colors rounded-full" />
                
                <div className="w-full text-left z-10">
                  <p className="text-[10px] uppercase text-foreground/40">Active Clients</p>
                </div>

                <div className="relative flex items-center justify-center mt-4 z-10" style={{ width: 150, height: 150 }}>
                  <svg viewBox="0 0 180 180" className="w-full h-full transform -rotate-90 overflow-visible">
                    <circle cx="90" cy="90" r="72" stroke="currentColor" strokeWidth="10" fill="transparent" className="text-white/5" />
                    <circle 
                      cx="90" cy="90" r="72" 
                      stroke="currentColor" strokeWidth="10" fill="transparent" 
                      className="text-orange-500 transition-all duration-1000 ease-out"
                      strokeDasharray="452" strokeDashoffset={strokeDashoffset} strokeLinecap="round" 
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-mono text-foreground">
                      {Math.round(activePercentage)}%
                    </span>
                  </div>
                </div>

                <div className="mt-4 w-full z-10">
                  <p className="text-[12px] text-foreground/55">
                    <span className="text-foreground font-mono">{analytics?.activeCustomers || 0}</span> active out of{" "}
                    <span className="text-foreground font-mono">{analytics?.totalCustomers || 0}</span> total records
                  </p>
                </div>
              </div>
            </div>

            <div className="h-full">
              <DailyIncome data={dailyIncomeData} total={totalRevenue} />
            </div>
            <div className="h-full">
              <EarningsDonut earnings={totalRevenue} total={Math.max(totalRevenue + totalExpenses, 1)} />
            </div>
          </div>
        )}

        {/* Row 4: Complex Reporting */}
        {isLoading ? (
          <div className="h-96 w-full rounded-3xl bg-card/40 animate-pulse border border-white/10" />
        ) : (
          <div className="w-full">
            <YearlyReport data={yearlyReportData} />
          </div>
        )}

        {/* Row 5: Detailed Lists */}
        {isLoading ? (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-8 h-80 rounded-3xl bg-card/40 animate-pulse border border-white/10" />
            <div className="xl:col-span-4 h-80 rounded-3xl bg-card/40 animate-pulse border border-white/10" />
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-8">
              <PackageTable data={packageTableData} />
            </div>
            <div className="xl:col-span-4">
              <AccountUsage data={[]} />
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}