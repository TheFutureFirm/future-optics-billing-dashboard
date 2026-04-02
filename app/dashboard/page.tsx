"use client";

import React from "react";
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
import { IconLoader2 } from "@tabler/icons-react";
import { Skeleton } from "@/components/ui/skeleton";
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

  if (hasError) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
          <div className="text-center space-y-4 max-w-md">
            <h2 className="text-xl font-medium text-red-400">
              Failed to Load Dashboard Data
            </h2>
            <p className="text-sm text-foreground/60">
              {analyticsError
                ? `Analytics Error: ${(analyticsError as Error).message}`
                : ""}
              {customersError
                ? ` Customers Error: ${(customersError as Error).message}`
                : ""}
              {transactionsError
                ? ` Transactions Error: ${(transactionsError as Error).message}`
                : ""}
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
          <IconLoader2 className="w-12 h-12 text-primary animate-spin" />
          <p className="text-sm font-medium opacity-60 animate-pulse">
            Initializing Dashboard...
          </p>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 opacity-20 pointer-events-none">
          <div className="xl:col-span-7">
            <Skeleton className="h-55 w-full rounded-xl" />
          </div>
          <div className="xl:col-span-5">
            <Skeleton className="h-55 w-full rounded-xl" />
          </div>
          <div className="xl:col-span-12">
            <Skeleton className="h-100 w-full rounded-xl" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3 mt-10">
        <div className="xl:col-span-7">
          <WelcomeCard />
        </div>
        <div className="xl:col-span-5">
          <QuickActionsCard />
        </div>

        <div className="xl:col-span-8 h-full">
          <ClientsStatistics
            customers={customers || []}
            analytics={analytics}
          />
        </div>
        <div className="xl:col-span-4 h-full">
          <SiteStatistics sites={sites || []} />
        </div>

        <div className="xl:col-span-3 h-full min-h-87.5">
          <DailyEntries data={dailyEntriesData} />
        </div>
        <div className="xl:col-span-3 h-full min-h-87.5">
          <div className="bg-card/40 backdrop-blur-xl border border-white/10 rounded-4xl h-full p-8 flex flex-col justify-center items-center text-center space-y-6 shadow-xl relative group overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 blur-3xl -mr-16 -mt-16 group-hover:bg-orange-500/10 transition-colors" />
            <p className="text-[11px] font-medium text-foreground/40 uppercase tracking-[0.2em] w-full text-left absolute top-8 left-8">
              Active Clients
            </p>
            <div
              className="relative flex items-center justify-center mt-4"
              style={{ width: 168, height: 168 }}
            >
              <svg
                viewBox="0 0 180 180"
                className="w-full h-full transform -rotate-90 overflow-visible"
              >
                <circle
                  cx="90"
                  cy="90"
                  r="72"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="transparent"
                  className="text-white/5"
                />
                <circle
                  cx="90"
                  cy="90"
                  r="72"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="transparent"
                  className="text-orange-500"
                  strokeDasharray="452"
                  strokeDashoffset={
                    452 -
                    (452 * (analytics?.activeCustomers || 0)) /
                      (analytics?.totalCustomers || 1)
                  }
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-mono tracking-tighter">
                  {analytics?.totalCustomers
                    ? Math.round(
                        ((analytics?.activeCustomers || 0) /
                          analytics.totalCustomers) *
                          100,
                      )
                    : 0}
                  %
                </span>
                <span className="text-[9px] font-medium text-foreground/20 uppercase tracking-wide mt-1">
                  Retention
                </span>
              </div>
            </div>
            <div className="space-y-4 w-full">
              <div className="h-px w-full bg-linear-to-r from-transparent via-white/5 to-transparent" />
              <p className="text-[12px] font-medium text-foreground/40 leading-relaxed px-4">
                <span className="text-foreground font-mono">
                  {analytics?.totalCustomers
                    ? Math.round(
                        ((analytics?.activeCustomers || 0) /
                          analytics.totalCustomers) *
                          100,
                      )
                    : 0}
                  %
                </span>{" "}
                active clients out of{" "}
                <span className="text-foreground font-mono">
                  {analytics?.totalCustomers || 0}
                </span>{" "}
                total database records.
              </p>
            </div>
          </div>
        </div>
        <div className="xl:col-span-3 h-full min-h-87.5">
          <DailyIncome data={dailyIncomeData} total={totalRevenue} />
        </div>
        <div className="xl:col-span-3 h-full min-h-87.5">
          <EarningsDonut
            earnings={totalRevenue}
            total={Math.max(totalRevenue + totalExpenses, 1)}
          />
        </div>

        <div className="xl:col-span-12">
          <YearlyReport data={yearlyReportData} />
        </div>

        <div className="xl:col-span-8">
          <PackageTable data={packageTableData} />
        </div>
        <div className="xl:col-span-4">
          <AccountUsage data={[]} />
        </div>
      </div>
    </DashboardLayout>
  );
}
