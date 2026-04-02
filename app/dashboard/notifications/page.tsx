"use client";

import React, { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import {
  IconBell,
  IconCheck,
  IconTrash,
  IconInfoCircle,
  IconAlertTriangle,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import {
  useDashboardCollection,
  useDeleteDashboardItem,
  useUpdateDashboardItem,
} from "@/lib/hooks/useApi";

type NotificationItem = {
  _id?: string;
  id?: string | number;
  read?: boolean;
  type?: string;
  title?: string;
  message?: string;
  time?: string;
  createdAt?: string;
};

export default function NotificationsPage() {
  const [activeTab, setActiveTab] = useState<"all" | "unread">("all");
  const { data: notifications = [], isLoading } = useDashboardCollection<NotificationItem>(
    "notifications",
    { limit: 200 },
  );
  const updateMutation = useUpdateDashboardItem<NotificationItem>("notifications");
  const deleteMutation = useDeleteDashboardItem("notifications");

  const filteredNotifications = useMemo(
    () =>
      notifications.filter(
        (notification) => activeTab === "all" || !notification.read,
      ),
    [activeTab, notifications],
  );
  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  const markAllRead = async () => {
    await Promise.all(
      notifications
        .filter((notification) => !notification.read && (notification._id || notification.id))
        .map((notification) =>
          updateMutation.mutateAsync({
            id: (notification._id || notification.id) as string | number,
            payload: { read: true },
          }),
        ),
    );
  };

  const clearAll = async () => {
    await Promise.all(
      notifications
        .filter((notification) => notification._id || notification.id)
        .map((notification) =>
          deleteMutation.mutateAsync((notification._id || notification.id) as string | number),
        ),
    );
  };

  const markRead = async (notification: NotificationItem) => {
    if (!notification.read && (notification._id || notification.id)) {
      await updateMutation.mutateAsync({
        id: (notification._id || notification.id) as string | number,
        payload: { read: true },
      });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <DashboardHeader
            title="Notifications"
            subtitle="Review workspace alerts, system notices, and account activity."
          />
          <div className="flex bg-background/50 border border-white/10 rounded-xl p-1 w-fit">
            <button
              onClick={() => setActiveTab("all")}
              className={cn(
                "px-4 py-1.5 rounded-lg text-sm font-normal tracking-[0.08em] transition-all cursor-pointer",
                activeTab === "all"
                  ? "bg-white/10 text-foreground"
                  : "text-foreground/50 hover:text-foreground/80",
              )}
            >
              All
            </button>
            <button
              onClick={() => setActiveTab("unread")}
              className={cn(
                "px-4 py-1.5 rounded-lg text-sm font-normal tracking-[0.08em] transition-all flex items-center gap-2 cursor-pointer",
                activeTab === "unread"
                  ? "bg-white/10 text-foreground"
                  : "text-foreground/50 hover:text-foreground/80",
              )}
            >
              Unread
              {unreadCount > 0 && (
                <span className="bg-primary/20 text-primary px-1.5 py-0.5 rounded text-[10px]">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>
        <div className="bg-card border border-white/10 rounded-2xl p-6 shadow-sm min-h-[60vh]">
          <div className="flex items-center justify-between pb-4 border-b border-border/60 mb-6">
            <h2 className="text-lg font-normal tracking-[0.12em] text-foreground flex items-center gap-2">
              <IconBell size={20} className="text-primary" /> Recent Alerts
            </h2>
            <div className="flex items-center gap-3">
              <button
                onClick={markAllRead}
                className="text-xs font-normal uppercase tracking-[0.18em] text-foreground/50 hover:text-foreground flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <IconCheck size={16} /> Mark all read
              </button>
              <button
                onClick={clearAll}
                className="text-xs font-normal uppercase tracking-[0.18em] text-red-500/70 hover:text-red-500 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <IconTrash size={16} /> Clear all
              </button>
            </div>
          </div>
          {isLoading ? (
            <div className="text-sm text-foreground/50">
              Loading notifications...
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-foreground/40 h-64 border border-dashed border-border/60 rounded-xl">
              <IconBell size={48} className="mb-4 opacity-20" />
              <p>
                {activeTab === "unread"
                  ? "No unread notifications right now"
                  : "No new notifications"}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification._id || notification.id}
                  onClick={() => markRead(notification)}
                  className={cn(
                    "flex items-start p-4 rounded-xl border transition-all cursor-pointer group",
                    notification.read
                      ? "bg-background/20 border-transparent hover:bg-background/40"
                      : "bg-background/60 border-primary/20 hover:border-primary/40 shadow-sm",
                  )}
                >
                  <div
                    className={cn(
                      "p-2 rounded-lg shrink-0 mt-0.5 mr-4",
                      notification.type === "info"
                        ? "bg-blue-500/10 text-blue-500"
                        : notification.type === "alert"
                          ? "bg-red-500/10 text-red-500"
                          : "bg-green-500/10 text-green-500",
                    )}
                  >
                    {notification.type === "alert" ? (
                      <IconAlertTriangle size={20} />
                    ) : notification.type === "info" ? (
                      <IconInfoCircle size={20} />
                    ) : (
                      <IconCheck size={20} />
                    )}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-start justify-between">
                      <h4
                        className={cn(
                          "text-sm font-normal tracking-[0.08em]",
                          notification.read
                            ? "text-foreground/70"
                            : "text-foreground",
                        )}
                      >
                        {notification.title}
                      </h4>
                      <span className="text-[11px] font-mono text-foreground/40">
                        {notification.time || notification.createdAt || ""}
                      </span>
                    </div>
                    <p className="text-xs text-foreground/50">
                      {notification.message}
                    </p>
                  </div>
                  {!notification.read && (
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 ml-4 shrink-0 shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
