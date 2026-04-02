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
  IconBrandWhatsapp,
  IconCircleFilled,
  IconHeadset,
  IconLoader2,
  IconPaperclip,
  IconPhone,
  IconPlus,
  IconSend,
  IconX,
  IconSearch,
  IconCheck,
  IconClock,
  IconHistory,
  IconEye,
  IconArrowLeft,
  IconChevronRight,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ChatAttachment } from "@/lib/chat-attachments";
import {
  updateSupportTyping,
  useCreateSupportThread,
  useSendSupportMessage,
  useSupportBootstrap,
  useSupportEventStream,
  useSupportPresence,
  useUploadSupportAttachments,
  useResolveSupportThread,
} from "@/lib/hooks/useSupportChat";
import { useQueryClient } from "@tanstack/react-query";

function formatMessageTime(value: string) {
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TalkToSupportPage() {
  const queryClient = useQueryClient();
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [showMobileList, setShowMobileList] = useState(true);
  const [subject, setSubject] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "resolved">(
    "all",
  );
  const [input, setInput] = useState("");
  const [pendingAttachments, setPendingAttachments] = useState<
    ChatAttachment[]
  >([]);
  const [typingLabel, setTypingLabel] = useState("");
  const [showNewThread, setShowNewThread] = useState(false);
  const typingTimeoutRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messageListRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = useSupportBootstrap(selectedThreadId);
  const createThread = useCreateSupportThread();
  const sendMessage = useSendSupportMessage(selectedThreadId);
  const uploadAttachments = useUploadSupportAttachments(selectedThreadId);
  const resolveThread = useResolveSupportThread();

  const threads = data?.threads ?? [];
  const messages = data?.messages ?? [];
  const activeThreadId = selectedThreadId ?? data?.activeThreadId ?? null;
  const activeThread =
    threads.find((thread) => thread.id === activeThreadId) ?? null;

  useSupportPresence(activeThreadId);

  useEffect(() => {
    if (!selectedThreadId && data?.activeThreadId) {
      setSelectedThreadId(data.activeThreadId);
    }
  }, [data?.activeThreadId, selectedThreadId]);

  useEffect(() => {
    if (activeThreadId) {
      messageListRef.current?.scrollTo({
        top: messageListRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages.length, activeThreadId]);

  const handleRealtimeEvent = useCallback(
    (event: { type: string; payload: any }) => {
      if (event.type === "typing.updated") {
        const payload = event.payload;
        if (payload.isTyping) {
          setTypingLabel(
            `${payload.fullName || payload.username || "Support"} is typing...`,
          );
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

  const handleSend = async () => {
    if (!input.trim() && !pendingAttachments.length) return;
    try {
      let threadId = activeThreadId;
      if (!threadId) {
        const thread = await createThread.mutateAsync({
          subject: subject.trim() || "Support Request",
        });
        threadId = thread.id;
        setSelectedThreadId(threadId);
      }
      if (!threadId) return;
      await sendMessage.mutateAsync({
        threadId,
        text: input,
        attachments: pendingAttachments,
      });
      setInput("");
      setPendingAttachments([]);
      await updateSupportTyping(threadId, false);
    } catch (error) {
      toast.error("Failed to send message");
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
    if (!files.length) return;
    try {
      let threadId = activeThreadId;
      if (!threadId) {
        const thread = await createThread.mutateAsync({
          subject: "File Upload Request",
        });
        threadId = thread.id;
        setSelectedThreadId(threadId);
      }
      if (!threadId) return;
      const uploaded = await uploadAttachments.mutateAsync({ threadId, files });
      setPendingAttachments((current) => [...current, ...uploaded]);
      event.target.value = "";
    } catch (error) {
      toast.error("Failed to upload attachment");
    }
  };

  const selectThreadOnMobile = (id: string) => {
    setSelectedThreadId(id);
    setShowMobileList(false);
  };

  const filteredThreads = threads.filter((t) => {
    const matchesSearch =
      t.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.preview || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    open: threads.filter((t) => t.status === "open").length,
    resolved: threads.filter((t) => t.status === "resolved").length,
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 min-h-screen h-auto mt-10 lg:mt-0 pb-12">
        <DashboardHeader
          title="Talk to Support"
          subtitle="Get real-time assistance from our support team. View historical logs and active requests."
        />

        {/* Premium Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 shrink-0 px-1 lg:px-0">
          {[
            {
              label: "Open Tickets",
              value: stats.open,
              icon: IconClock,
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
              label: "Phone Support",
              value: "+254 742 808 580",
              icon: IconPhone,
              color: "text-amber-400",
              border: "hover:border-amber-500/20",
              glow: "from-amber-500/0 via-amber-500/40 to-amber-500/0",
            },
            {
              label: "WhatsApp",
              value: "Open WhatsApp",
              icon: IconBrandWhatsapp,
              color: "text-green-400",
              border: "hover:border-green-500/20",
              glow: "from-green-500/0 via-green-500/40 to-green-500/0",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={cn(
                "group relative bg-card/40 backdrop-blur-3xl border border-border/60 rounded-2xl p-4 flex items-center gap-4 transition-all duration-300 hover:-translate-y-0.5 shadow-lg",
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
                <stat.icon size={20} className={stat.color} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wide text-foreground/40 font-medium truncate">
                  {stat.label}
                </p>
                <p className="text-xl font-mono font-medium text-foreground truncate">
                  {stat.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Visual Separator */}
        <div className="w-full border-t border-border/60 pt-12" />

        <div className="flex gap-5 flex-1 min-h-[800px] h-[80vh] lg:min-h-[850px] lg:h-[80vh] overflow-hidden relative">
          {/* Thread List Sidebar */}
          <aside
            className={cn(
              "w-full lg:w-[320px] shrink-0 bg-card/50 backdrop-blur-3xl border border-border/60 lg:rounded-3xl flex flex-col h-full overflow-hidden transition-all duration-300",
              showMobileList
                ? "translate-x-0"
                : "-translate-x-full lg:translate-x-0 hidden lg:flex",
            )}
          >
            <div className="p-5 border-b border-border/60 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium tracking-wide flex items-center gap-2">
                  <IconHistory size={16} className="text-primary" /> Active
                  Threads
                </h3>
                <Button
                  onClick={() => setShowNewThread(!showNewThread)}
                  size="sm"
                  className="h-8 px-3 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all text-[10px] font-medium uppercase tracking-wide"
                >
                  {showNewThread ? <IconX size={14} /> : <IconPlus size={14} />}
                </Button>
              </div>

              {showNewThread && (
                <div className="space-y-2 bg-white/5 p-3 rounded-2xl border border-border/60 animate-in slide-in-from-top-2">
                  <input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Subject..."
                    className="w-full h-8 rounded-lg bg-background/50 border border-white/10 px-3 text-xs focus:outline-none"
                  />
                  <Button
                    onClick={async () => {
                      const t = await createThread.mutateAsync({ subject });
                      setSelectedThreadId(t.id);
                      setSubject("");
                      setShowNewThread(false);
                      setShowMobileList(false);
                    }}
                    className="w-full h-8 rounded-lg bg-primary text-white text-xs"
                  >
                    Start
                  </Button>
                </div>
              )}

              <div className="relative">
                <IconSearch
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground/30"
                />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search..."
                  className="w-full h-9 bg-white/5 border border-border/60 rounded-xl pl-9 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-primary/20"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar divide-y divide-white/5">
              {isLoading ? (
                <div className="p-10 text-center opacity-30 animate-spin">
                  <IconLoader2 size={24} className="mx-auto" />
                </div>
              ) : (
                filteredThreads.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => selectThreadOnMobile(t.id)}
                    className={cn(
                      "w-full text-left p-5 transition-all group relative",
                      activeThreadId === t.id
                        ? "bg-primary/5 border-l-2 border-primary"
                        : "hover:bg-white/3 border-l-2 border-transparent",
                    )}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className={cn(
                          "text-xs font-medium truncate",
                          activeThreadId === t.id
                            ? "text-primary"
                            : "text-foreground/80",
                        )}
                      >
                        {t.subject}
                      </span>
                      <span className="text-[9px] font-mono text-foreground/20 italic">
                        {t.updatedAt ? formatMessageTime(t.updatedAt) : "--"}
                      </span>
                    </div>
                    <p className="text-[11px] text-foreground/40 line-clamp-1 mb-2">
                      {t.preview || "No messages"}
                    </p>
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          "text-[9px] uppercase px-1.5 py-0.5 rounded border font-mono",
                          t.status === "open"
                            ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                            : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
                        )}
                      >
                        {t.status}
                      </span>
                      <IconChevronRight
                        size={14}
                        className="text-foreground/10 group-hover:text-primary transition-colors"
                      />
                    </div>
                  </button>
                ))
              )}
            </div>
          </aside>

          {/* Main Chat Interface */}
          <section
            className={cn(
              "flex-1 bg-card/50 backdrop-blur-3xl border border-border/60 lg:rounded-3xl flex flex-col overflow-hidden min-w-0 h-full transition-all duration-300",
              !showMobileList
                ? "translate-x-0"
                : "translate-x-full lg:translate-x-0 hidden lg:flex",
            )}
          >
            {activeThread ? (
              <>
                {/* Chat Header */}
                <header className="px-5 py-4 border-b border-border/60 bg-white/5 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      onClick={() => setShowMobileList(true)}
                      className="lg:hidden p-2 -ml-2 text-foreground/40 hover:text-foreground cursor-pointer transition-colors"
                    >
                      <IconArrowLeft size={20} />
                    </button>
                    <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0 border border-primary/20">
                      <IconHeadset size={20} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-medium text-foreground truncate uppercase tracking-wider">
                        {activeThread.subject}
                      </h4>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <IconCircleFilled
                          size={8}
                          className="text-green-400 animate-pulse"
                        />
                        <span className="text-[10px] text-foreground/30 font-mono tracking-wide uppercase">
                          Support Online
                        </span>
                      </div>
                    </div>
                  </div>
                  {activeThread.status !== "resolved" && (
                    <Button
                      onClick={() =>
                        resolveThread.mutateAsync({
                          threadId: activeThread.id,
                          status: "resolved",
                        })
                      }
                      className="h-8 px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all text-[10px] font-bold uppercase tracking-wide cursor-pointer"
                    >
                      Resolve
                    </Button>
                  )}
                </header>

                {/* Message Feed */}
                <div
                  ref={messageListRef}
                  className="flex-1 overflow-y-auto px-6 py-6 space-y-6 scroll-smooth scrollbar-hide bg-linear-to-b from-primary/3 to-transparent"
                >
                  {messages.length ? (
                    messages.map((m, i) => (
                      <div
                        key={m.id || i}
                        className={cn(
                          "flex flex-col animate-in fade-in slide-in-from-bottom-2 duration-500",
                          m.isOwn ? "items-end" : "items-start",
                        )}
                      >
                        <div
                          className={cn(
                            "flex items-end gap-3",
                            m.isOwn ? "flex-row-reverse" : "flex-row",
                          )}
                        >
                          <UserAvatar
                            name={
                              m.author?.fullName ||
                              (m.from === "support" ? "Support" : "Me")
                            }
                            size="sm"
                            className="shrink-0 mb-1 opacity-60"
                          />
                          <div className="max-w-[85%] space-y-1.5">
                            <div
                              className={cn(
                                "rounded-2xl px-4 py-3 shadow-2xl relative transition-all duration-300",
                                m.isOwn
                                  ? "bg-primary text-white rounded-br-sm shadow-primary/20"
                                  : "bg-white/5 border border-border/60 text-foreground/90 rounded-bl-sm backdrop-blur-2xl",
                              )}
                            >
                              <p className="text-[13.5px] leading-relaxed whitespace-pre-wrap">
                                {m.text}
                              </p>
                              {m.attachments?.map((a) => (
                                <a
                                  key={a.id}
                                  href={a.url}
                                  target="_blank"
                                  className="mt-3 block border border-white/10 rounded-xl overflow-hidden bg-background/40"
                                >
                                  {a.kind === "image" && (
                                    <img
                                      src={a.url}
                                      className="max-h-60 w-full object-cover"
                                    />
                                  )}
                                  <div className="p-3 flex items-center gap-2 text-[10px] font-mono text-foreground/50 truncate">
                                    📎 {a.name}
                                  </div>
                                </a>
                              ))}
                            </div>
                          </div>
                        </div>
                        <span className="text-[9px] font-mono text-foreground/20 mt-1 px-12 tracking-wide uppercase">
                          {formatMessageTime(m.createdAt)}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center opacity-30 gap-4 py-20">
                      <IconHeadset size={48} stroke={1} />
                      <p className="text-xs uppercase tracking-[0.2em]">
                        Awaiting support interaction
                      </p>
                    </div>
                  )}
                </div>

                {/* PREMIUM INPUT BAR */}
                <div className="p-5 bg-white/2 border-t border-border/60 shrink-0">
                  <div className="bg-background/40 border border-border/60 rounded-[24px] overflow-hidden focus-within:border-primary/40 focus-within:ring-4 focus-within:ring-primary/10 transition-all duration-500 shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
                    <div className="px-5 py-1.5 text-[10px] font-mono text-foreground/20 border-b border-border/60 flex items-center justify-between uppercase tracking-wide">
                      <span>{typingLabel || "Encryption Active"}</span>
                    </div>
                    <div className="flex items-end gap-2 p-3.5">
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
                        onChange={(e) => handleTyping(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            void handleSend();
                          }
                        }}
                        placeholder="Describe your issue..."
                        rows={1}
                        className="flex-1 bg-transparent text-[14px] py-2.5 px-1 focus:outline-none resize-none min-h-[44px] max-h-[160px] leading-relaxed text-foreground no-scrollbar placeholder:text-foreground/20"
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
                            ? "bg-primary text-white shadow-xl shadow-primary/30 scale-100 hover:scale-105"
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
                  <p className="text-center text-[9px] text-foreground/20 mt-3 tracking-wide uppercase">
                    Secured Socket v1 &bull; 256-bit Encryption
                  </p>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-12 gap-5 opacity-40">
                <IconHeadset size={48} stroke={1} />
                <p className="text-sm">
                  Select or create a thread to chat with support.
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
