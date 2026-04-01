"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  IconFilter,
  IconCheck,
  IconClock,
  IconHistory,
  IconEye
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
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function TalkToSupportPage() {
  const queryClient = useQueryClient();
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "resolved">("all");
  const [input, setInput] = useState("");
  const [pendingAttachments, setPendingAttachments] = useState<ChatAttachment[]>([]);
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
  const activeThread = threads.find((thread) => thread.id === activeThreadId) ?? null;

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
      const payload = event.payload as { userId: string; fullName?: string; username?: string; isTyping?: boolean };
      if (payload.isTyping) {
        setTypingLabel(`${payload.fullName || payload.username || "Support"} is typing...`);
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
    () => pendingAttachments.map((attachment) => attachment.name).join(", "),
    [pendingAttachments]
  );

  const ensureThread = async () => {
    if (activeThreadId) return activeThreadId;
    const thread = await createThread.mutateAsync({ subject: subject.trim() || "Support Request" });
    setSelectedThreadId(thread.id);
    setSubject("");
    return thread.id;
  };

  const handleSend = async () => {
    if (!input.trim() && !pendingAttachments.length) return;
    try {
      const threadId = await ensureThread();
      if (!threadId) return;
      await sendMessage.mutateAsync({ threadId, text: input, attachments: pendingAttachments });
      setInput("");
      setPendingAttachments([]);
      await updateSupportTyping(threadId, false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to send message");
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
    if (!files.length) return;
    try {
      const threadId = await ensureThread();
      if (!threadId) return;
      const uploaded = await uploadAttachments.mutateAsync({ threadId, files });
      setPendingAttachments((current) => [...current, ...uploaded]);
      event.target.value = "";
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to upload attachment");
    }
  };

  const handleCloseTicket = async () => {
    if (!activeThreadId) return;
    try {
      await resolveThread.mutateAsync({ threadId: activeThreadId, status: "resolved" });
      toast.success("Ticket closed successfully");
    } catch (error) {
      toast.error("Failed to close ticket");
    }
  };

  const filteredThreads = threads.filter(t => {
    const matchesSearch = t.subject.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (t.preview || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    open: threads.filter(t => t.status === "open").length,
    resolved: threads.filter(t => t.status === "resolved").length,
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 h-[calc(100vh-80px)]">
        <DashboardHeader 
          title="Talk to Support" 
          subtitle="Get real-time assistance from our support team. View historical logs and active requests." 
        />

        {/* Premium Stats & Actions Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
          <div className="group relative bg-card/40 backdrop-blur-3xl border border-white/5 rounded-2xl p-4 flex items-center gap-4 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-lg">
            <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-primary/0 via-primary/40 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <IconClock size={20} className="text-primary" stroke={1.5} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-foreground/40 font-medium mb-0.5">Open Tickets</p>
              <p className="text-2xl font-mono font-medium text-foreground">{stats.open}</p>
            </div>
          </div>

          <div className="group relative bg-card/40 backdrop-blur-3xl border border-white/5 rounded-2xl p-4 flex items-center gap-4 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-500/20 hover:shadow-lg">
            <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-emerald-500/0 via-emerald-500/40 to-emerald-500/0 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <IconCheck size={20} className="text-emerald-400" stroke={1.5} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-foreground/40 font-medium mb-0.5">Archive</p>
              <p className="text-2xl font-mono font-medium text-foreground">{stats.resolved}</p>
            </div>
          </div>

          <button className="group relative bg-card/40 backdrop-blur-3xl border border-white/5 rounded-2xl p-4 flex items-center gap-4 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-500/20 hover:shadow-lg text-left cursor-pointer">
            <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-amber-500/0 via-amber-500/40 to-amber-500/0 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0 text-amber-400">
              <IconPhone size={20} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-foreground/40 font-medium mb-0.5">Phone Support</p>
              <p className="text-sm font-medium text-foreground">+254 742 808 580</p>
            </div>
          </button>

          <button className="group relative bg-card/40 backdrop-blur-3xl border border-white/5 rounded-2xl p-4 flex items-center gap-4 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-green-500/20 hover:shadow-lg text-left cursor-pointer">
            <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-green-500/0 via-green-500/40 to-green-500/0 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="w-10 h-10 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center shrink-0 text-green-400">
              <IconBrandWhatsapp size={20} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-foreground/40 font-medium mb-0.5">WhatsApp</p>
              <p className="text-sm font-medium text-foreground">Open WhatsApp</p>
            </div>
          </button>
        </div>

        {/* Visual Separator */}
        <div className="w-full border-t border-white/5 pt-2" />

        <div className="flex flex-col md:flex-row gap-6 flex-1 min-h-0">
          {/* Thread List Sidebar */}
          <aside className="w-full md:w-80 bg-card/40 backdrop-blur-3xl border border-white/5 rounded-3xl overflow-hidden flex flex-col shrink-0">
            <div className="p-5 border-b border-white/5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                  <IconHistory size={16} className="text-primary" /> Threads
                </h3>
                <span className="text-[11px] font-mono bg-white/5 text-foreground/50 px-2 py-0.5 rounded-full border border-white/5">
                  {stats.open} Active
                </span>
              </div>

              {showNewThread ? (
                <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                  <input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Enter subject..."
                    className="w-full rounded-xl border border-white/10 bg-background/50 px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <Button
                      onClick={async () => {
                        try {
                          const thread = await createThread.mutateAsync({ subject });
                          setSelectedThreadId(thread.id);
                          setSubject("");
                          setShowNewThread(false);
                        } catch (error) {
                          toast.error("Failed to create thread");
                        }
                      }}
                      className="flex-1 h-9 rounded-xl bg-primary text-white text-xs cursor-pointer"
                    >
                      Create
                    </Button>
                    <Button variant="outline" onClick={() => setShowNewThread(false)} className="h-9 rounded-xl border-white/10 text-xs cursor-pointer">
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <Button 
                  onClick={() => setShowNewThread(true)} 
                  className="w-full h-10 rounded-xl bg-white/5 hover:bg-white/10 text-foreground border border-white/5 gap-2 transition-all cursor-pointer text-xs font-medium uppercase tracking-wider"
                >
                  <IconPlus size={16} /> New Support Request
                </Button>
              )}

              <div className="relative">
                <IconSearch size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground/30" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tickets..."
                  className="w-full bg-white/5 border border-white/5 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary/30 text-foreground"
                />
              </div>

              <div className="flex p-0.5 bg-white/5 rounded-lg border border-white/5">
                {(["all", "open", "resolved"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setStatusFilter(tab)}
                    className={cn(
                      "flex-1 py-1 text-[10px] uppercase tracking-widest font-medium rounded-md transition-all cursor-pointer",
                      statusFilter === tab ? "bg-white/10 text-foreground shadow-sm" : "text-foreground/40 hover:text-foreground/60"
                    )}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar divide-y divide-white/5">
              {isLoading ? (
                <div className="p-8 text-center space-y-4">
                  <IconLoader2 size={24} className="mx-auto animate-spin text-primary/50" />
                  <p className="text-xs text-foreground/40">Loading messages...</p>
                </div>
              ) : filteredThreads.length ? (
                filteredThreads.map((thread) => (
                  <button
                    key={thread.id}
                    onClick={() => setSelectedThreadId(thread.id)}
                    className={cn(
                      "w-full text-left px-5 py-5 transition-all cursor-pointer group",
                      activeThreadId === thread.id ? "bg-primary/5 border-r-2 border-primary" : "hover:bg-white/3"
                    )}
                  >
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <span className={cn(
                        "text-[13px] font-medium truncate",
                        activeThreadId === thread.id ? "text-primary" : "text-foreground/90 group-hover:text-foreground"
                      )}>{thread.subject}</span>
                      {thread.unread > 0 && (
                        <span className="shrink-0 w-5 h-5 rounded-full bg-primary text-white text-[10px] font-mono flex items-center justify-center animate-pulse">
                          {thread.unread}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-foreground/40 truncate group-hover:text-foreground/60 transition-colors">
                      {thread.preview || "No messages yet"}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                       <span className={cn(
                         "text-[9px] uppercase font-mono px-1.5 py-0.5 rounded border",
                         thread.status === "open" ? "bg-blue-500/10 text-blue-400 border-blue-500/20" : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                       )}>
                         {thread.status}
                       </span>
                       <span className="text-[10px] font-mono text-foreground/20 italic">{thread.updatedAt ? formatMessageTime(thread.updatedAt) : "--"}</span>
                    </div>
                  </button>
                ))
              ) : (
                <div className="p-8 text-center text-foreground/30 text-xs italic">
                  No tickets found matching filters.
                </div>
              )}
            </div>
          </aside>

          {/* Main Chat Interface */}
          <section className="flex-1 bg-card/40 backdrop-blur-3xl border border-white/5 rounded-3xl shadow-sm flex flex-col overflow-hidden min-h-[500px]">
            {/* Chat Header */}
            <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between bg-white/5 shrink-0">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                    <IconHeadset size={20} stroke={2} />
                  </div>
                  <IconCircleFilled size={10} className="absolute -bottom-0.5 -right-0.5 text-green-400 border-2 border-background rounded-full" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-foreground tracking-wide">{activeThread?.subject || "Select a Thread"}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                    <p className="text-[11px] text-foreground/40">Support Response Active</p>
                  </div>
                </div>
              </div>

              {activeThread && activeThread.status !== "resolved" && (
                 <Button 
                   onClick={handleCloseTicket}
                   className="h-9 px-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all text-xs font-medium cursor-pointer"
                 >
                   Mark as Satisfied
                 </Button>
              )}
            </div>

            {/* Message Feed */}
            <div ref={messageListRef} className="flex-1 overflow-y-auto px-6 py-6 space-y-6 scroll-smooth no-scrollbar">
              {messages.length ? messages.map((msg, idx) => {
                const isOwn = msg.isOwn;
                return (
                  <div key={msg.id} className={cn("flex flex-col", isOwn ? "items-end" : "items-start")}>
                    <div className={cn("flex items-end gap-3", isOwn ? "flex-row-reverse" : "flex-row")}>
                      <UserAvatar name={msg.author?.fullName || msg.author?.username || (msg.from === "support" ? "Support Tech" : "Me")} size="sm" className="shrink-0 grayscale opacity-80" />
                      <div className={cn(
                        "max-w-[85%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed shadow-lg relative transition-all duration-300",
                        isOwn 
                          ? "bg-primary text-white rounded-br-sm shadow-primary/10 border border-primary/20" 
                          : "bg-white/5 border border-white/5 text-foreground/90 rounded-bl-sm backdrop-blur-md"
                      )}>
                        {msg.text && <p className="whitespace-pre-wrap">{msg.text}</p>}
                        
                        {msg.attachments?.map((att) => (
                           <div key={att.id} className="mt-2 group/att relative border border-white/10 rounded-xl overflow-hidden bg-background/40">
                             {att.kind === "image" ? (
                               <img src={att.url} alt={att.name} className="max-h-60 w-full object-cover" />
                             ) : (
                               <div className="p-3 flex items-center gap-2">
                                 <IconPaperclip size={16} />
                                 <span className="text-[11px] truncate">{att.name}</span>
                               </div>
                             )}
                             <a href={att.url} target="_blank" className="absolute inset-0 bg-black/40 opacity-0 group-hover/att:opacity-100 flex items-center justify-center transition-opacity">
                               <IconEye size={20} className="text-white" />
                             </a>
                           </div>
                        ))}
                      </div>
                    </div>
                    <span className="text-[9px] font-mono text-foreground/20 mt-1 opacity-0 hover:opacity-100 transition-opacity">
                       {formatMessageTime(msg.createdAt)}
                    </span>
                  </div>
                );
              }) : (
                <div className="h-full flex items-center justify-center flex-col text-center opacity-40 py-20">
                   <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                      <IconHeadset size={32} stroke={1} />
                   </div>
                   <p className="text-sm">Start the conversation below.</p>
                </div>
              )}
            </div>

            {/* Enhanced Input Section */}
            <div className="p-5 bg-white/5 border-t border-white/5 shrink-0">
               <div className="bg-background/40 border border-white/10 rounded-[24px] overflow-hidden focus-within:border-primary/40 focus-within:ring-4 focus-within:ring-primary/5 transition-all duration-300 shadow-2xl">
                  <div className="px-4 py-1 text-[10px] text-foreground/30 flex items-center justify-between bg-white/2">
                     <span className="font-mono">{typingLabel || "Ready for instant support"}</span>
                     {attachmentSummary && <span className="text-primary truncate ml-4">{attachmentSummary}</span>}
                  </div>
                  
                  <div className="flex items-end gap-2 p-3">
                    <input ref={fileInputRef} type="file" className="hidden" multiple onChange={handleUpload} />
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
                      placeholder="Type your message here..." 
                      rows={1} 
                      className="flex-1 bg-transparent text-sm py-2 px-1 focus:outline-none resize-none min-h-[44px] max-h-[200px] leading-relaxed text-foreground no-scrollbar"
                    />
                    
                    <button 
                      onClick={handleSend}
                      disabled={(!input.trim() && !pendingAttachments.length) || sendMessage.isPending}
                      className={cn(
                        "h-10 w-10 shrink-0 rounded-2xl flex items-center justify-center transition-all cursor-pointer mb-0.5",
                        (input.trim() || pendingAttachments.length) && !sendMessage.isPending
                          ? "bg-primary text-white shadow-xl shadow-primary/20 scale-100 hover:scale-105 active:scale-95" 
                          : "bg-white/5 text-foreground/20 cursor-not-allowed"
                      )}
                    >
                      {sendMessage.isPending ? <IconLoader2 size={18} className="animate-spin" /> : <IconSend size={18} />}
                    </button>
                  </div>
               </div>
               <p className="text-center text-[10px] text-foreground/20 mt-3 tracking-widest uppercase">Encryption Active &bull; SSL Secured &bull; Realtime v1</p>
            </div>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
