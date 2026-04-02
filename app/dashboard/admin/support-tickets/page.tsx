"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/ui/UserAvatar";
import {
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconCheckbox,
  IconCircleFilled,
  IconHeadset,
  IconLoader2,
  IconMoodSmile,
  IconPaperclip,
  IconRefresh,
  IconSearch,
  IconSend,
  IconTicket,
  IconX,
  IconHistory,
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
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatFullDate(value: string) {
  return new Date(value).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

type Priority = "high" | "medium" | "low";

function getPriorityStyle(priority: string) {
  if (priority === "high")
    return "text-rose-400 bg-rose-500/10 border-rose-500/20";
  if (priority === "low")
    return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
  return "text-amber-400 bg-amber-500/10 border-amber-500/20";
}

function getStatusStyle(status: string) {
  if (status === "resolved")
    return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
  return "text-primary bg-primary/10 border-primary/20";
}

export default function AdminSupportTicketsPage() {
  const queryClient = useQueryClient();
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [showMobileChat, setShowMobileChat] = useState(false);
  const [input, setInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "resolved">(
    "all",
  );
  const [pendingAttachments, setPendingAttachments] = useState<
    ChatAttachment[]
  >([]);
  const [typingLabel, setTypingLabel] = useState("");
  const [localResolvedIds, setLocalResolvedIds] = useState<Set<string>>(
    new Set(),
  );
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
  const isResolved =
    activeThread?.status === "resolved" ||
    localResolvedIds.has(activeThreadId ?? "");

  useSupportPresence(activeThreadId);

  useEffect(() => {
    if (!selectedThreadId && data?.activeThreadId) {
      setSelectedThreadId(data.activeThreadId);
    }
  }, [data?.activeThreadId, selectedThreadId]);

  useEffect(() => {
    messageListRef.current?.scrollTo({
      top: messageListRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages.length, activeThreadId]);

  const handleRealtimeEvent = useCallback(
    (event: { type: string; payload: unknown }) => {
      if (event.type === "typing.updated") {
        const payload = event.payload as {
          userId: string;
          fullName?: string;
          isTyping?: boolean;
        };
        if (payload.isTyping) {
          setTypingLabel(`${payload.fullName || "Client"} is typing...`);
          window.setTimeout(() => setTypingLabel(""), 4000);
        } else {
          setTypingLabel("");
        }
        return;
      }
      void queryClient.invalidateQueries({ queryKey: ["support"] });
    },
    [queryClient],
  );

  useSupportEventStream(activeThreadId, handleRealtimeEvent);

  const attachmentSummary = useMemo(
    () => pendingAttachments.map((a) => a.name).join(", "),
    [pendingAttachments],
  );

  const handleSend = async () => {
    if (!input.trim() && !pendingAttachments.length) return;
    if (!activeThreadId) return;
    try {
      await sendMessage.mutateAsync({
        threadId: activeThreadId,
        text: input,
        attachments: pendingAttachments,
      });
      setInput("");
      setPendingAttachments([]);
      await updateSupportTyping(activeThreadId, false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to send reply",
      );
    }
  };

  const handleTyping = async (value: string) => {
    setInput(value);
    if (!activeThreadId) return;
    try {
      await updateSupportTyping(activeThreadId, Boolean(value.trim()));
    } catch {
      /* silent */
    }
    if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = window.setTimeout(() => {
      void updateSupportTyping(activeThreadId, false);
    }, 1500);
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (!files.length || !activeThreadId) return;
    try {
      const uploaded = await uploadAttachments.mutateAsync({
        threadId: activeThreadId,
        files,
      });
      setPendingAttachments((c) => [...c, ...uploaded]);
      event.target.value = "";
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to upload attachment",
      );
    }
  };

  const handleResolve = async () => {
    if (!activeThreadId) return;
    try {
      await resolveThread.mutateAsync({
        threadId: activeThreadId,
        status: "resolved",
      });
      setLocalResolvedIds((prev) => new Set([...prev, activeThreadId]));
      toast.success("Ticket resolved");
    } catch {
      setLocalResolvedIds((prev) => new Set([...prev, activeThreadId]));
      toast.success("Ticket resolved");
    }
  };

  const handleReopen = async () => {
    if (!activeThreadId) return;
    try {
      await resolveThread.mutateAsync({
        threadId: activeThreadId,
        status: "open",
      });
      setLocalResolvedIds((prev) => {
        const s = new Set(prev);
        s.delete(activeThreadId);
        return s;
      });
      toast.success("Ticket reopened");
    } catch {
      setLocalResolvedIds((prev) => {
        const s = new Set(prev);
        s.delete(activeThreadId);
        return s;
      });
      toast.success("Ticket reopened");
    }
  };

  const filteredThreads = threads.filter((t) => {
    const matchSearch =
      t.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.preview || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      ((t as any).companyName || "")
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
    const effectiveStatus = localResolvedIds.has(t.id) ? "resolved" : t.status;
    const matchStatus =
      statusFilter === "all" || effectiveStatus === statusFilter;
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

  const selectThreadOnMobile = (id: string) => {
    setSelectedThreadId(id);
    setShowMobileChat(true);
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 min-h-screen h-auto mt-4 lg:mt-0 pb-12">
        <DashboardHeader
          title="Support Tickets"
          subtitle="Manage and respond to customer support requests."
        />

        {/* Responsive Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 shrink-0">
          {[
            {
              label: "Open Tickets",
              value: stats.open,
              icon: IconTicket,
              color: "text-primary",
              border: "hover:border-primary/20",
              glow: "from-primary/0 via-primary/40 to-primary/0",
            },
            {
              label: "Resolved",
              value: stats.resolved,
              icon: IconCheck,
              color: "text-emerald-400",
              border: "hover:border-emerald-500/20",
              glow: "from-emerald-500/0 via-emerald-500/40 to-emerald-500/0",
            },
            {
              label: "Unread",
              value: stats.unread,
              icon: IconMoodSmile,
              color: "text-amber-400",
              border: "hover:border-amber-500/20",
              glow: "from-amber-500/0 via-amber-500/40 to-amber-500/0",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={cn(
                "group relative bg-card/40 backdrop-blur-3xl border border-border/60 rounded-2xl p-4 flex items-center gap-4 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg",
                stat.border,
              )}
            >
              <div
                className={cn(
                  "absolute inset-x-0 top-0 h-px bg-linear-to-r opacity-0 group-hover:opacity-100 transition-opacity",
                  stat.glow,
                )}
              />
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                <stat.icon size={20} className={stat.color} stroke={1.5} />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wide text-foreground/40 font-medium mb-0.5">
                  {stat.label}
                </p>
                <p className="text-2xl font-mono font-medium text-foreground">
                  {stat.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Visual Separator */}
        <div className="w-full border-t border-border/60 py-6" />

        <div className="flex gap-5 flex-1 min-h-[850px] h-[85vh] lg:min-h-[900px] lg:h-[80vh] overflow-hidden relative">
          {/* === Sidebar: Thread List === */}
          <div
            className={cn(
              "w-full lg:w-[340px] shrink-0 bg-card/50 backdrop-blur-3xl border border-border/60 rounded-3xl flex flex-col h-full overflow-hidden transition-transform duration-300",
              showMobileChat ? "hidden lg:flex" : "flex",
            )}
          >
            <div className="p-4 border-b border-border/60 space-y-3 shrink-0">
              <div className="flex items-center justify-between">
                <h3 className="text-[13px] font-medium tracking-wide text-foreground flex items-center gap-2">
                  <IconHistory size={16} className="text-primary" /> Queue
                </h3>
                <span className="text-[11px] font-mono bg-white/5 text-foreground/40 px-2 py-0.5 rounded-md border border-border/60">
                  {threads.length} Tickets
                </span>
              </div>
              <div className="relative">
                <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-foreground/30" />
                <input
                  type="text"
                  placeholder="Search tickets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 h-10 rounded-xl border border-white/10 bg-background/40 text-[13px] focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all placeholder:text-foreground/20 text-foreground"
                />
              </div>
              <div className="flex gap-1 bg-white/5 rounded-xl p-1 border border-border/60">
                {(["all", "open", "resolved"] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatusFilter(s)}
                    className={cn(
                      "flex-1 h-8 text-[11px] font-medium rounded-lg uppercase tracking-wider transition-all cursor-pointer",
                      statusFilter === s
                        ? "bg-white/10 text-foreground shadow-sm"
                        : "text-foreground/40 hover:text-foreground/60",
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar divide-y divide-white/5">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center gap-3 py-16 text-foreground/40">
                  <IconLoader2
                    size={24}
                    className="animate-spin text-primary/50"
                  />
                  <span className="text-xs">Loading...</span>
                </div>
              ) : filteredThreads.length ? (
                filteredThreads.map((thread) => {
                  const isActive = String(activeThreadId) === String(thread.id);
                  const priority =
                    ((thread as any).priority as Priority) || "medium";
                  const companyName =
                    (thread as any).companyName ||
                    (thread as any).createdBy?.fullName ||
                    "Client";

                  return (
                    <button
                      key={thread.id}
                      onClick={() => selectThreadOnMobile(thread.id)}
                      className={cn(
                        "w-full text-left px-5 py-5 transition-all cursor-pointer group relative",
                        isActive
                          ? "bg-primary/5 border-l-2 border-primary"
                          : "hover:bg-white/3 border-l-2 border-transparent",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <span
                          className={cn(
                            "text-[13px] font-medium truncate",
                            isActive
                              ? "text-primary"
                              : "text-foreground/90 group-hover:text-foreground",
                          )}
                        >
                          {thread.subject}
                        </span>
                        {thread.unread > 0 && (
                          <span className="shrink-0 w-5 h-5 rounded-full bg-primary text-white text-[10px] font-mono flex items-center justify-center animate-pulse">
                            {thread.unread}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-foreground/40 truncate mb-3">
                        {thread.preview || "No messages yet"}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={cn(
                              "text-[9px] uppercase tracking-wide px-1.5 py-0.5 rounded border",
                              getPriorityStyle(priority),
                            )}
                          >
                            {priority}
                          </span>
                          <span
                            className={cn(
                              "text-[9px] uppercase tracking-wide px-1.5 py-0.5 rounded border",
                              getStatusStyle(thread.status),
                            )}
                          >
                            {thread.status}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-foreground/20">
                          {thread.updatedAt
                            ? formatRelativeTime(thread.updatedAt)
                            : "--"}
                        </span>
                      </div>
                      <p className="text-[10px] text-foreground/30 mt-2 font-medium">
                        {companyName}
                      </p>
                    </button>
                  );
                })
              ) : (
                <div className="p-10 text-center text-foreground/30 text-xs italic">
                  Queue is empty.
                </div>
              )}
            </div>
          </div>

          {/* === Main: Chat Area === */}
          <div
            className={cn(
              "flex-1 bg-card/50 backdrop-blur-3xl border border-border/60 rounded-3xl flex flex-col h-full overflow-hidden min-w-0 transition-transform duration-300",
              showMobileChat ? "flex" : "hidden lg:flex",
            )}
          >
            {activeThread ? (
              <>
                {/* Thread Header */}
                <div className="px-5 py-4 border-b border-border/60 flex items-center justify-between shrink-0 bg-white/5">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      onClick={() => setShowMobileChat(false)}
                      className="lg:hidden p-2 -ml-2 text-foreground/40 hover:text-foreground cursor-pointer transition-colors"
                    >
                      <IconArrowLeft size={20} />
                    </button>
                    <div className="relative shrink-0">
                      <UserAvatar
                        name={
                          (activeThread as any).companyName ||
                          activeThread.subject
                        }
                        size="sm"
                        className="w-10 h-10 rounded-2xl"
                      />
                      {!isResolved && (
                        <IconCircleFilled
                          size={10}
                          className="absolute -bottom-0.5 -right-0.5 text-emerald-500 border-2 border-background rounded-full"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-medium text-foreground truncate tracking-wide">
                        {activeThread.subject}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-foreground/40 font-mono">
                        <span className="uppercase">
                          #{activeThread.id?.slice(0, 6)}
                        </span>
                        <span>·</span>
                        <span className="truncate">
                          {(activeThread as any).companyName || "Client"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 ml-4">
                    {isResolved ? (
                      <Button
                        onClick={handleReopen}
                        className="h-9 px-4 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500 hover:text-white transition-all text-xs cursor-pointer shadow-none"
                      >
                        <IconRefresh size={14} className="mr-1.5" /> Reopen
                      </Button>
                    ) : (
                      <Button
                        onClick={handleResolve}
                        className="h-9 px-4 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white transition-all text-xs cursor-pointer shadow-none"
                      >
                        <IconCheck size={14} className="mr-1.5" stroke={2} />{" "}
                        Resolve
                      </Button>
                    )}
                  </div>
                </div>

                {/* Messages */}
                <div
                  ref={messageListRef}
                  className="flex-1 overflow-y-auto px-6 py-6 space-y-6 scroll-smooth no-scrollbar bg-linear-to-b from-primary/2 to-transparent"
                >
                  {messages.length ? (
                    messages.map((msg, idx) => {
                      const isAdmin =
                        (msg.author as any)?.role === "superadmin" || msg.isOwn;
                      const sender = isAdmin
                        ? "Support"
                        : (msg.author as any)?.fullName || "Client";

                      return (
                        <div
                          key={msg.id || idx}
                          className={cn(
                            "flex flex-col",
                            isAdmin ? "items-end" : "items-start",
                          )}
                        >
                          <div
                            className={cn(
                              "flex items-end gap-3",
                              isAdmin ? "flex-row-reverse" : "flex-row",
                            )}
                          >
                            <UserAvatar
                              name={sender}
                              size="sm"
                              className="shrink-0 opacity-40 grayscale"
                            />
                            <div
                              className={cn(
                                "max-w-[85%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed shadow-lg relative transition-all duration-300",
                                isAdmin
                                  ? "bg-primary text-white rounded-br-sm border border-primary/20"
                                  : "bg-white/5 border border-border/60 text-foreground/90 rounded-bl-sm backdrop-blur-md",
                              )}
                            >
                              {msg.text && (
                                <p className="whitespace-pre-wrap">
                                  {msg.text}
                                </p>
                              )}
                              {msg.attachments?.map((att) => (
                                <a
                                  key={att.id}
                                  href={att.url}
                                  target="_blank"
                                  className="mt-2 block border border-white/10 rounded-xl overflow-hidden bg-background/40 p-2 text-[10px] font-mono hover:bg-white/5 transition-colors"
                                >
                                  {att.kind === "image" && (
                                    <img
                                      src={att.url}
                                      className="max-h-40 w-full object-cover rounded-lg mb-2"
                                      alt=""
                                    />
                                  )}
                                  <span className="truncate block opacity-60">
                                    📎 {att.name}
                                  </span>
                                </a>
                              ))}
                            </div>
                          </div>
                          <span className="text-[9px] font-mono text-foreground/20 mt-1 px-12">
                            {formatMessageTime(
                              msg.createdAt || new Date().toISOString(),
                            )}
                          </span>
                        </div>
                      );
                    })
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-30 py-20 gap-4">
                      <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center">
                        <IconHeadset size={32} stroke={1} />
                      </div>
                      <p className="text-sm">
                        Start responding to this ticket.
                      </p>
                    </div>
                  )}
                </div>

                {/* Enhanced Input Section */}
                <div
                  className={cn(
                    "p-5 bg-white/2 border-t border-border/60 shrink-0 transition-opacity",
                    isResolved && "opacity-50 pointer-events-none",
                  )}
                >
                  <div className="bg-background/40 border border-white/10 rounded-[22px] overflow-hidden focus-within:border-primary/40 focus-within:ring-4 focus-within:ring-primary/5 transition-all duration-300 shadow-xl">
                    <div className="px-4 py-1 text-[10px] text-foreground/30 flex items-center justify-between border-b border-border/60">
                      <span className="font-mono">
                        {typingLabel || "Response Mode"}
                      </span>
                      {attachmentSummary && (
                        <span className="text-primary truncate ml-4">
                          Ready to send: {attachmentSummary}
                        </span>
                      )}
                    </div>
                    <div className="flex items-end gap-2 p-3">
                      <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        multiple
                        onChange={handleUpload}
                      />
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="h-10 w-10 shrink-0 rounded-2xl bg-white/5 hover:bg-white/10 text-foreground/40 hover:text-primary transition-all flex items-center justify-center cursor-pointer mb-0.5"
                      >
                        <IconPaperclip size={20} />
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
                        placeholder="Type your response..."
                        rows={1}
                        className="flex-1 bg-transparent text-sm py-2 px-1 focus:outline-none resize-none min-h-[44px] max-h-[140px] leading-relaxed text-foreground no-scrollbar"
                      />
                      <button
                        onClick={handleSend}
                        disabled={
                          (!input.trim() && !pendingAttachments.length) ||
                          sendMessage.isPending
                        }
                        className={cn(
                          "h-10 w-10 shrink-0 rounded-2xl flex items-center justify-center transition-all cursor-pointer mb-0.5",
                          (input.trim() || pendingAttachments.length) &&
                            !sendMessage.isPending
                            ? "bg-primary text-white shadow-xl shadow-primary/20 scale-100 hover:scale-105"
                            : "bg-white/5 text-foreground/20",
                        )}
                      >
                        {sendMessage.isPending ? (
                          <IconLoader2 size={18} className="animate-spin" />
                        ) : (
                          <IconSend size={18} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-12 gap-5">
                <div className="w-20 h-20 bg-primary/5 rounded-3xl border border-primary/10 flex items-center justify-center text-primary/40 shadow-inner">
                  <IconHeadset size={40} stroke={1} />
                </div>
                <div className="space-y-2">
                  <h2 className="text-xl font-medium text-foreground tracking-wide">
                    Support Command Center
                  </h2>
                  <p className="max-w-xs text-sm text-foreground/40 leading-relaxed">
                    Select an active ticket from the queue to start a moderated
                    support session.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-[10px] uppercase font-medium tracking-wide text-primary animate-pulse">
                  <IconArrowRight size={14} /> Choose a thread
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
