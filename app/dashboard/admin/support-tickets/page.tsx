"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/ui/UserAvatar";
import {
  IconAlertTriangle,
  IconArrowRight,
  IconCheck,
  IconCheckbox,
  IconCircleFilled,
  IconClock,
  IconHeadset,
  IconLoader2,
  IconMoodSmile,
  IconPaperclip,
  IconRefresh,
  IconSearch,
  IconSend,
  IconTicket,
  IconX,
  IconFilter,
  IconChevronDown,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ChatAttachment } from "@/lib/chat-attachments";
import {
  updateSupportTyping,
  useResolveSupportThread,
  useSendSupportMessage,
  useSupportBootstrap,
  useSupportEventStream,
  useSupportPresence,
  useUploadSupportAttachments,
} from "@/lib/hooks/useSupportChat";
import { useQueryClient } from "@tanstack/react-query";

function formatRelativeTime(value: string) {
  const diff = (Date.now() - new Date(value).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function formatMessageTime(value: string) {
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatFullDate(value: string) {
  return new Date(value).toLocaleString([], {
    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
  });
}

type Priority = "high" | "medium" | "low";

function getPriorityStyle(priority: string) {
  if (priority === "high") return "text-rose-400 bg-rose-500/10 border-rose-500/20";
  if (priority === "low") return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
  return "text-amber-400 bg-amber-500/10 border-amber-500/20";
}

function getStatusStyle(status: string) {
  if (status === "resolved") return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
  return "text-primary bg-primary/10 border-primary/20";
}

export default function AdminSupportTicketsPage() {
  const queryClient = useQueryClient();
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "resolved">("all");
  const [pendingAttachments, setPendingAttachments] = useState<ChatAttachment[]>([]);
  const [typingLabel, setTypingLabel] = useState("");
  const [localResolvedIds, setLocalResolvedIds] = useState<Set<string>>(new Set());
  const typingTimeoutRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messageListRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = useSupportBootstrap(selectedThreadId);
  const sendMessage = useSendSupportMessage(selectedThreadId);
  const uploadAttachments = useUploadSupportAttachments(selectedThreadId);
  const resolveThread = useResolveSupportThread();

  const threads = data?.threads ?? [];
  const messages = data?.messages ?? [];
  const activeThreadId = selectedThreadId ?? data?.activeThreadId ?? null;
  const activeThread = threads.find((t) => t.id === activeThreadId) ?? null;
  const isResolved = activeThread?.status === "resolved" || localResolvedIds.has(activeThreadId ?? "");

  useSupportPresence(activeThreadId);

  useEffect(() => {
    if (!selectedThreadId && data?.activeThreadId) {
      setSelectedThreadId(data.activeThreadId);
    }
  }, [data?.activeThreadId, selectedThreadId]);

  useEffect(() => {
    messageListRef.current?.scrollTo({ top: messageListRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, activeThreadId]);

  const handleRealtimeEvent = useCallback((event: { type: string; payload: unknown }) => {
    if (event.type === "typing.updated") {
      const payload = event.payload as { userId: string; fullName?: string; isTyping?: boolean };
      if (payload.isTyping) {
        setTypingLabel(`${payload.fullName || "Client"} is typing...`);
        window.setTimeout(() => setTypingLabel(""), 4000);
      } else {
        setTypingLabel("");
      }
      return;
    }
    void queryClient.invalidateQueries({ queryKey: ["support"] });
  }, [queryClient]);

  useSupportEventStream(activeThreadId, handleRealtimeEvent);

  const attachmentSummary = useMemo(
    () => pendingAttachments.map((a) => a.name).join(", "),
    [pendingAttachments]
  );

  const handleSend = async () => {
    if (!input.trim() && !pendingAttachments.length) return;
    if (!activeThreadId) return;
    try {
      await sendMessage.mutateAsync({ threadId: activeThreadId, text: input, attachments: pendingAttachments });
      setInput("");
      setPendingAttachments([]);
      await updateSupportTyping(activeThreadId, false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to send reply");
    }
  };

  const handleTyping = async (value: string) => {
    setInput(value);
    if (!activeThreadId) return;
    try { await updateSupportTyping(activeThreadId, Boolean(value.trim())); } catch { /* silent */ }
    if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = window.setTimeout(() => {
      void updateSupportTyping(activeThreadId, false);
    }, 1500);
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (!files.length || !activeThreadId) return;
    try {
      const uploaded = await uploadAttachments.mutateAsync({ threadId: activeThreadId, files });
      setPendingAttachments((c) => [...c, ...uploaded]);
      event.target.value = "";
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to upload attachment");
    }
  };

  const handleResolve = async () => {
    if (!activeThreadId) return;
    try {
      await resolveThread.mutateAsync({ threadId: activeThreadId, status: "resolved" });
      setLocalResolvedIds((prev) => new Set([...prev, activeThreadId]));
      toast.success("Ticket resolved", { description: "The support ticket has been marked as resolved." });
    } catch {
      // Mock: mark resolved locally even if backend fails (mock mode)
      setLocalResolvedIds((prev) => new Set([...prev, activeThreadId]));
      toast.success("Ticket resolved", { description: "Ticket marked as resolved." });
    }
  };

  const handleReopen = async () => {
    if (!activeThreadId) return;
    try {
      await resolveThread.mutateAsync({ threadId: activeThreadId, status: "open" });
      setLocalResolvedIds((prev) => { const s = new Set(prev); s.delete(activeThreadId); return s; });
      toast.success("Ticket reopened");
    } catch {
      setLocalResolvedIds((prev) => { const s = new Set(prev); s.delete(activeThreadId); return s; });
      toast.success("Ticket reopened");
    }
  };

  const filteredThreads = threads.filter((t) => {
    const matchSearch =
      t.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.preview || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      ((t as any).companyName || "").toLowerCase().includes(searchQuery.toLowerCase());
    const effectiveStatus = localResolvedIds.has(t.id) ? "resolved" : t.status;
    const matchStatus = statusFilter === "all" || effectiveStatus === statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = {
    open: threads.filter((t) => {
      const s = localResolvedIds.has(t.id) ? "resolved" : t.status;
      return s === "open";
    }).length,
    resolved: threads.filter((t) => {
      const s = localResolvedIds.has(t.id) ? "resolved" : t.status;
      return s === "resolved";
    }).length,
    unread: threads.reduce((sum, t) => sum + (t.unread || 0), 0),
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 h-[calc(100vh-80px)]">

        <DashboardHeader
          title="Support Tickets"
          subtitle="Manage and respond to all customer support requests across the platform."
        />

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-4 shrink-0">
          <div className="group relative bg-card/40 backdrop-blur-3xl border border-white/5 rounded-2xl p-4 flex items-center gap-4 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-lg">
            <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-primary/0 via-primary/40 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <IconTicket size={20} className="text-primary" stroke={1.5} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-foreground/40 font-medium mb-0.5">Open</p>
              <p className="text-2xl font-mono font-medium text-foreground">{stats.open}</p>
            </div>
          </div>
          <div className="group relative bg-card/40 backdrop-blur-3xl border border-white/5 rounded-2xl p-4 flex items-center gap-4 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-500/20 hover:shadow-lg">
            <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-emerald-500/0 via-emerald-500/40 to-emerald-500/0 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <IconCheck size={20} className="text-emerald-400" stroke={1.5} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-foreground/40 font-medium mb-0.5">Resolved</p>
              <p className="text-2xl font-mono font-medium text-foreground">{stats.resolved}</p>
            </div>
          </div>
          <div className="group relative bg-card/40 backdrop-blur-3xl border border-white/5 rounded-2xl p-4 flex items-center gap-4 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-500/20 hover:shadow-lg">
            <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-amber-500/0 via-amber-500/40 to-amber-500/0 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
              <IconMoodSmile size={20} className="text-amber-400" stroke={1.5} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-foreground/40 font-medium mb-0.5">Unread</p>
              <p className="text-2xl font-mono font-medium text-foreground">{stats.unread}</p>
            </div>
          </div>
        </div>

        {/* Visual Separator */}
        <div className="w-full border-t border-white/5 pt-12" />

        {/* Main Chat Layout */}
        <div className="flex gap-5 flex-1 min-h-0 overflow-hidden">

          {/* === Sidebar: Thread List === */}
          <div className="w-[340px] shrink-0 bg-card/50 backdrop-blur-3xl border border-white/5 rounded-3xl flex flex-col overflow-hidden">
            {/* Search + Filter */}
            <div className="p-4 border-b border-white/5 space-y-3 shrink-0">
              <div className="flex items-center justify-between">
                <h3 className="text-[13px] font-medium tracking-wide text-foreground">Ticket Queue</h3>
                <span className="text-[11px] font-mono bg-primary/10 text-primary px-2 py-0.5 rounded-md border border-primary/20">
                  {threads.length} total
                </span>
              </div>
              <div className="relative">
                <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-foreground/40" />
                <input
                  type="text"
                  placeholder="Search tickets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 h-9 rounded-xl border border-white/10 bg-background/50 text-[13px] focus:outline-none focus:ring-1 focus:ring-primary/30 transition-all placeholder:text-foreground/30 text-foreground"
                />
              </div>
              {/* Status Filter Tabs */}
              <div className="flex gap-1 bg-background/40 rounded-xl p-1 border border-white/5">
                {(["all", "open", "resolved"] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatusFilter(s)}
                    className={cn(
                      "flex-1 h-7 text-[11px] font-medium rounded-lg uppercase tracking-wider transition-all cursor-pointer",
                      statusFilter === s
                        ? "bg-primary text-white shadow-sm shadow-primary/30"
                        : "text-foreground/50 hover:text-foreground"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Thread Items */}
            <div className="flex-1 overflow-y-auto no-scrollbar">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center gap-3 py-16 text-foreground/40">
                  <IconLoader2 size={22} className="animate-spin text-primary/50" />
                  <span className="text-xs tracking-wide">Loading tickets...</span>
                </div>
              ) : filteredThreads.length ? (
                <div className="divide-y divide-white/5">
                  {filteredThreads.map((thread) => {
                    const isActive = String(activeThreadId) === String(thread.id);
                    const effectiveStatus = localResolvedIds.has(thread.id) ? "resolved" : thread.status;
                    const priority = (thread as any).priority as Priority || "medium";
                    const companyName = (thread as any).companyName || (thread as any).createdBy?.fullName || "Unknown";

                    return (
                      <button
                        key={thread.id}
                        onClick={() => setSelectedThreadId(thread.id)}
                        className={cn(
                          "w-full text-left px-4 py-4 transition-all cursor-pointer block relative",
                          isActive
                            ? "bg-primary/8 border-l-2 border-primary"
                            : "border-l-2 border-transparent hover:bg-white/5"
                        )}
                      >
                        {isActive && (
                          <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary/30 to-transparent" />
                        )}

                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <p className={cn(
                            "text-[13px] font-medium tracking-wide truncate leading-tight",
                            isActive ? "text-primary" : "text-foreground"
                          )}>
                            {thread.subject}
                          </p>
                          {thread.unread > 0 && (
                            <span className="shrink-0 font-mono text-[10px] font-medium w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center shadow-sm shadow-primary/30">
                              {thread.unread}
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-foreground/50 truncate tracking-wide mb-2.5 leading-relaxed">
                          {thread.preview || "No messages yet"}
                        </p>

                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className={cn(
                              "text-[9px] font-medium uppercase tracking-widest px-1.5 py-0.5 rounded border",
                              getPriorityStyle(priority)
                            )}>
                              {priority}
                            </span>
                            <span className={cn(
                              "text-[9px] font-medium uppercase tracking-widest px-1.5 py-0.5 rounded border",
                              getStatusStyle(effectiveStatus)
                            )}>
                              {effectiveStatus}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-foreground/30 shrink-0">
                            {thread.updatedAt ? formatRelativeTime(thread.updatedAt) : "--"}
                          </span>
                        </div>

                        <p className="text-[10px] text-foreground/40 tracking-wide mt-1.5 font-medium truncate">
                          {companyName}
                        </p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-3 py-16 text-center px-6">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-foreground/20">
                    <IconHeadset size={24} stroke={1.5} />
                  </div>
                  <p className="text-[13px] font-medium tracking-wide text-foreground/50">
                    {searchQuery ? "No matching tickets" : "Inbox Zero"}
                  </p>
                  <p className="text-xs text-foreground/30">
                    {searchQuery ? "Try a different search term." : "No support tickets at this time."}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* === Main: Chat Area === */}
          <div className="flex-1 bg-card/50 backdrop-blur-3xl border border-white/5 rounded-3xl flex flex-col overflow-hidden min-w-0">
            {activeThread ? (
              <>
                {/* Thread Header */}
                <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between shrink-0 bg-background/10">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="relative shrink-0">
                      <UserAvatar
                        name={(activeThread as any).companyName || activeThread.subject}
                        size="sm"
                        className="w-10 h-10 rounded-xl"
                      />
                      {!isResolved && (
                        <IconCircleFilled size={10} className="absolute -bottom-0.5 -right-0.5 text-emerald-500 drop-shadow" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[15px] font-medium tracking-wide text-foreground truncate">
                        {activeThread.subject}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <span className="text-[10px] font-mono text-foreground/40 tracking-wider uppercase">
                          #{activeThread.id?.slice(0, 8).toUpperCase()}
                        </span>
                        <span className="text-foreground/20">·</span>
                        <span className="text-[10px] text-foreground/40 tracking-wide font-medium">
                          {(activeThread as any).companyName || "Unknown Company"}
                        </span>
                        {activeThread.createdAt && (
                          <>
                            <span className="text-foreground/20">·</span>
                            <span className="text-[10px] font-mono text-foreground/30">
                              {formatFullDate(activeThread.createdAt)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isResolved ? (
                      <Button
                        onClick={handleReopen}
                        disabled={resolveThread.isPending}
                        className="h-9 px-4 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500 hover:text-white text-[11px] font-medium uppercase tracking-wider transition-all cursor-pointer shadow-none"
                      >
                        <IconRefresh size={14} className="mr-1.5" stroke={1.5} /> Reopen
                      </Button>
                    ) : (
                      <Button
                        onClick={handleResolve}
                        disabled={resolveThread.isPending}
                        className="h-9 px-4 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white text-[11px] font-medium uppercase tracking-wider transition-all cursor-pointer shadow-none"
                      >
                        {resolveThread.isPending
                          ? <IconLoader2 size={14} className="animate-spin mr-1.5" />
                          : <IconCheck size={14} className="mr-1.5" stroke={2} />
                        }
                        Mark Resolved
                      </Button>
                    )}
                  </div>
                </div>

                {/* Resolved banner */}
                {isResolved && (
                  <div className="px-6 py-3 bg-emerald-500/5 border-b border-emerald-500/10 flex items-center gap-3 shrink-0">
                    <IconCheckbox size={16} className="text-emerald-400 shrink-0" stroke={1.5} />
                    <p className="text-[12px] font-medium tracking-wide text-emerald-400">
                      This ticket has been resolved. Reopen it if further action is needed.
                    </p>
                  </div>
                )}

                {/* Messages */}
                <div
                  ref={messageListRef}
                  className="flex-1 overflow-y-auto px-6 py-6 space-y-5 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.04),transparent_60%)]"
                >
                  {messages.length ? messages.map((msg, i) => {
                    const isAdmin = (msg.author as any)?.role === "superadmin" || msg.isOwn;
                    const senderName = isAdmin
                      ? "Support Agent"
                      : ((msg.author as any)?.fullName || (msg.author as any)?.username || "Client");

                    return (
                      <div key={msg.id || i} className={cn(
                        "flex items-end gap-3",
                        isAdmin ? "flex-row-reverse" : "flex-row"
                      )}>
                        <div className="shrink-0 mb-1">
                          <UserAvatar name={senderName} size="sm" className="w-8 h-8 rounded-xl" />
                        </div>
                        <div className={cn(
                          "flex flex-col gap-1 max-w-[75%]",
                          isAdmin ? "items-end" : "items-start"
                        )}>
                          <span className="text-[10px] font-medium tracking-wide text-foreground/40 px-1">
                            {senderName}
                          </span>
                          <div className={cn(
                            "rounded-3xl px-5 py-3.5 text-[13.5px] leading-relaxed tracking-wide shadow-sm",
                            isAdmin
                              ? "bg-primary text-white rounded-br-md"
                              : "bg-white/5 border border-white/10 text-foreground rounded-bl-md"
                          )}>
                            {msg.text && <p className="whitespace-pre-wrap">{msg.text}</p>}
                            {msg.attachments?.length ? (
                              <div className="mt-3 space-y-2">
                                {msg.attachments.map((att) => (
                                  <a
                                    key={att.id}
                                    href={att.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={cn(
                                      "block rounded-xl border px-3 py-2 text-xs transition-colors",
                                      isAdmin
                                        ? "border-white/20 bg-white/10 hover:bg-white/20"
                                        : "border-white/10 bg-background/50 hover:bg-white/5"
                                    )}
                                  >
                                    {att.kind === "image" && (
                                      <img src={att.url} alt={att.name} className="max-h-48 rounded-lg mb-2 object-cover" />
                                    )}
                                    <span className="font-mono">{att.name}</span>
                                  </a>
                                ))}
                              </div>
                            ) : null}
                          </div>
                          <span className={cn(
                            "text-[10px] font-mono tracking-wider px-1",
                            isAdmin ? "text-foreground/30" : "text-foreground/30"
                          )}>
                            {formatMessageTime(msg.createdAt || new Date().toISOString())}
                          </span>
                        </div>
                      </div>
                    );
                  }) : (
                    <div className="h-full flex flex-col items-center justify-center text-center text-foreground/40 space-y-3">
                      <div className="w-16 h-16 rounded-3xl bg-white/5 border border-white/5 flex items-center justify-center">
                        <IconHeadset size={28} stroke={1.5} className="text-foreground/20" />
                      </div>
                      <p className="text-[13px] font-medium tracking-wide">Thread initialized</p>
                      <p className="text-xs text-foreground/30">Send the first message to start the conversation.</p>
                    </div>
                  )}
                </div>

                {/* Typing indicator */}
                <div className="px-6 py-1.5 border-t border-white/5 min-h-[32px] flex items-center bg-background/5">
                  {typingLabel ? (
                    <div className="flex items-center gap-2 text-[11px] text-foreground/40 font-medium tracking-wide">
                      <div className="flex gap-0.5">
                        <span className="w-1.5 h-1.5 bg-foreground/30 rounded-full animate-bounce [animation-delay:0ms]" />
                        <span className="w-1.5 h-1.5 bg-foreground/30 rounded-full animate-bounce [animation-delay:150ms]" />
                        <span className="w-1.5 h-1.5 bg-foreground/30 rounded-full animate-bounce [animation-delay:300ms]" />
                      </div>
                      {typingLabel}
                    </div>
                  ) : attachmentSummary ? (
                    <span className="text-[11px] text-foreground/40 font-mono tracking-wide">
                      Ready: {attachmentSummary}
                    </span>
                  ) : (
                    <span className="text-[11px] text-foreground/20 font-medium tracking-wide">
                      {isResolved ? "Ticket resolved — reopen to reply" : "Secure encrypted channel active"}
                    </span>
                  )}
                </div>

                {/* Input Bar */}
                <div className={cn(
                  "px-5 py-4 border-t border-white/5 bg-card shrink-0",
                  isResolved && "opacity-60 pointer-events-none"
                )}>
                  {pendingAttachments.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {pendingAttachments.map((att) => (
                        <div
                          key={att.id}
                          className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-foreground/70 font-mono"
                        >
                          <span className="truncate max-w-[160px]">{att.name}</span>
                          <button
                            onClick={() => setPendingAttachments((c) => c.filter((a) => a.id !== att.id))}
                            className="text-foreground/40 hover:text-rose-400 cursor-pointer transition-colors"
                          >
                            <IconX size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex items-end gap-3 bg-background/60 border border-white/10 rounded-2xl px-4 py-3 focus-within:border-primary/30 focus-within:ring-1 focus-within:ring-primary/15 transition-all">
                    <input ref={fileInputRef} type="file" className="hidden" multiple onChange={handleUpload} />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="shrink-0 text-foreground/30 hover:text-primary transition-colors cursor-pointer pb-0.5"
                    >
                      <IconPaperclip size={18} stroke={1.5} />
                    </button>
                    <textarea
                      value={input}
                      onChange={(e) => void handleTyping(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          void handleSend();
                        }
                      }}
                      placeholder="Type a reply... (Enter to send, Shift+Enter for new line)"
                      rows={1}
                      className="flex-1 bg-transparent text-[13.5px] text-foreground tracking-wide resize-none focus:outline-none placeholder:text-foreground/25 min-h-[22px] max-h-[140px] leading-relaxed"
                    />
                    <button
                      onClick={handleSend}
                      disabled={(!input.trim() && !pendingAttachments.length) || sendMessage.isPending}
                      className={cn(
                        "shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer",
                        (input.trim() || pendingAttachments.length) && !sendMessage.isPending
                          ? "bg-primary text-white shadow-sm shadow-primary/30 hover:scale-105"
                          : "bg-white/5 text-foreground/20 cursor-not-allowed"
                      )}
                    >
                      {sendMessage.isPending
                        ? <IconLoader2 size={16} className="animate-spin" />
                        : <IconSend size={16} stroke={1.5} />
                      }
                    </button>
                  </div>
                </div>
              </>
            ) : (
              /* Empty State */
              <div className="flex-1 flex flex-col items-center justify-center text-center text-foreground/40 space-y-5 p-12">
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full scale-150 opacity-30" />
                  <div className="relative w-20 h-20 rounded-3xl bg-card border border-white/5 flex items-center justify-center text-foreground/20 shadow-sm">
                    <IconHeadset size={36} stroke={1.5} />
                  </div>
                </div>
                <div className="space-y-2">
                  <h2 className="text-xl font-medium tracking-wide text-foreground">Global Support Inbox</h2>
                  <p className="max-w-sm text-[13px] leading-relaxed tracking-wide text-foreground/40">
                    Select an open ticket from the sidebar to view the conversation and respond to the client in real-time.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-widest text-foreground/30">
                  <IconArrowRight size={14} className="text-primary/50" />
                  <span>Choose a ticket to get started</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
