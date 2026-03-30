"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { IconBrandWhatsapp, IconCircleFilled, IconHeadset, IconLoader2, IconPaperclip, IconPhone, IconPlus, IconSend, IconX } from "@tabler/icons-react";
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
} from "@/lib/hooks/useSupportChat";
import { useQueryClient } from "@tanstack/react-query";

function formatMessageTime(value: string) {
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function TalkToSupportPage() {
  const queryClient = useQueryClient();
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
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
    if (activeThreadId) {
      return activeThreadId;
    }

    const thread = await createThread.mutateAsync({ subject: subject.trim() || "Support Request" });
    setSelectedThreadId(thread.id);
    setSubject("");
    return thread.id;
  };

  const handleSend = async () => {
    if (!input.trim() && !pendingAttachments.length) {
      return;
    }

    try {
      const threadId = await ensureThread();
      if (!threadId) {
        return;
      }

      await sendMessage.mutateAsync({ threadId, text: input, attachments: pendingAttachments });
      setInput("");
      setPendingAttachments([]);
      await updateSupportTyping(threadId, false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to send support message");
    }
  };

  const handleTyping = async (value: string) => {
    setInput(value);
    if (!activeThreadId) {
      return;
    }

    try {
      await updateSupportTyping(activeThreadId, Boolean(value.trim()));
    } catch {
      // Keep typing even if the status update fails.
    }

    if (typingTimeoutRef.current) {
      window.clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = window.setTimeout(() => {
      void updateSupportTyping(activeThreadId, false);
    }, 1500);
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) {
      return;
    }

    try {
      const threadId = await ensureThread();
      if (!threadId) {
        return;
      }

      if (!activeThreadId) {
        setSelectedThreadId(threadId);
      }

      const uploaded = await uploadAttachments.mutateAsync({ threadId, files });
      setPendingAttachments((current) => [...current, ...uploaded]);
      event.target.value = "";
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to upload support attachment");
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col h-full space-y-4" style={{ minHeight: "calc(100vh - 180px)" }}>
        <DashboardHeader title="Talk to Support" subtitle="Realtime support threads, attachments, typing, and live updates over the new v1 API stack" />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 shrink-0">
          {[
            { icon: IconHeadset, label: "Live Support", desc: data?.canReplyAsSupport ? "You are replying as support" : "Connected to the support queue", color: "text-primary", bg: "bg-primary/10" },
            { icon: IconPhone, label: "Call Support", desc: "+254 742 808 580", color: "text-green-400", bg: "bg-green-500/10" },
            { icon: IconBrandWhatsapp, label: "WhatsApp", desc: "Escalate through WhatsApp Business", color: "text-emerald-400", bg: "bg-emerald-500/10" },
          ].map((item) => (
            <button key={item.label} className="flex items-center gap-4 bg-card border border-white/10 rounded-2xl p-4 hover:border-primary/20 hover:bg-white/3 transition-all cursor-pointer group text-left shadow-sm">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110", item.bg, item.color)}>
                <item.icon size={20} />
              </div>
              <div>
                <p className="text-[14px] font-medium text-foreground">{item.label}</p>
                <p className="text-[11px] text-foreground/50 mt-0.5">{item.desc}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="flex flex-col md:flex-row gap-4 flex-1 min-h-[560px]">
          <div className="w-full md:w-80 bg-card border border-white/10 rounded-2xl shadow-sm overflow-hidden flex flex-col shrink-0">
            <div className="px-4 py-4 border-b border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[13px] font-medium text-foreground">Support Threads</h3>
                <span className="text-[12px] font-mono bg-primary/10 text-primary px-2 py-0.5 rounded-full border border-primary/20">{threads.length} open</span>
              </div>
              {showNewThread ? (
                <div className="space-y-2">
                  <input
                    value={subject}
                    onChange={(event) => setSubject(event.target.value)}
                    placeholder="Thread subject"
                    className="w-full rounded-xl border border-white/10 bg-background/50 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40"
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
                          toast.error(error instanceof Error ? error.message : "Failed to create support thread");
                        }
                      }}
                      disabled={createThread.isPending}
                      className="flex-1 h-9 rounded-xl bg-primary hover:bg-primary/90 text-white cursor-pointer"
                    >
                      {createThread.isPending ? <IconLoader2 size={14} className="animate-spin" /> : "Create"}
                    </Button>
                    <Button variant="outline" onClick={() => setShowNewThread(false)} className="h-9 rounded-xl border-white/10 bg-transparent cursor-pointer">
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <Button onClick={() => setShowNewThread(true)} className="w-full rounded-xl h-9 bg-primary hover:bg-primary/90 text-white gap-2 cursor-pointer text-xs shadow-lg shadow-primary/20">
                  <IconPlus size={14} /> New Thread
                </Button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-white/5">
              {isLoading ? (
                <div className="px-4 py-6 text-sm text-foreground/50 flex items-center gap-2"><IconLoader2 size={16} className="animate-spin" /> Loading support threads...</div>
              ) : threads.length ? (
                threads.map((thread) => (
                  <button
                    key={thread.id}
                    onClick={() => setSelectedThreadId(thread.id)}
                    className={cn(
                      "w-full text-left px-4 py-4 hover:bg-white/3 transition-colors cursor-pointer",
                      String(activeThreadId) === String(thread.id) ? "bg-primary/5 border-l-2 border-primary" : "border-l-2 border-transparent"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={cn("text-[13px] font-medium truncate pr-2", String(activeThreadId) === String(thread.id) ? "text-primary" : "text-foreground")}>{thread.subject}</span>
                      {thread.unread > 0 ? <span className="shrink-0 w-5 h-5 rounded-full bg-primary text-white text-[12px] font-medium flex items-center justify-center">{thread.unread}</span> : null}
                    </div>
                    <p className="text-[11px] text-foreground/50 truncate">{thread.preview || "No preview yet"}</p>
                    <p className="text-[12px] text-foreground/30 mt-1 font-mono">{thread.updatedAt ? formatMessageTime(thread.updatedAt) : "--"}</p>
                  </button>
                ))
              ) : (
                <div className="px-4 py-6 text-sm text-foreground/50">No support threads exist yet. Create one and the realtime queue is ready.</div>
              )}
            </div>
          </div>

          <div className="flex-1 bg-card border border-white/10 rounded-2xl shadow-sm flex flex-col overflow-hidden min-h-[560px]">
            <div className="px-6 py-4 border-b border-white/10 flex items-center gap-4 shrink-0">
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary"><IconHeadset size={20} /></div>
                <IconCircleFilled size={10} className="absolute -bottom-0.5 -right-0.5 text-green-400" />
              </div>
              <div>
                <p className="text-[14px] font-medium text-foreground">{activeThread?.subject || "Future Optics Support"}</p>
                <p className="text-[11px] text-foreground/50 mt-0.5">{activeThread ? "Support thread is active" : "Select a thread to view messages"}</p>
              </div>
            </div>

            <div ref={messageListRef} className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {messages.length ? messages.map((msg) => (
                <div key={msg.id} className={cn("flex items-end gap-3", msg.isOwn ? "flex-row-reverse justify-start" : "flex-row justify-start")}>
                  <UserAvatar name={msg.author?.fullName || msg.author?.username || (msg.from === "support" ? "Support Team" : "You")} size="sm" className="shrink-0" />
                  <div className={cn("max-w-[80%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed shadow-sm", msg.isOwn ? "bg-primary text-white rounded-br-sm" : "bg-white/5 border border-white/10 text-foreground/90 rounded-bl-sm")}>
                    {msg.text ? <p>{msg.text}</p> : null}
                    {msg.attachments?.length ? (
                      <div className="mt-3 space-y-2">
                        {msg.attachments.map((attachment) => (
                          <a key={attachment.id} href={attachment.url} target="_blank" rel="noreferrer" className={cn("block rounded-xl border px-3 py-2 text-xs", attachment.kind === "image" ? "border-white/20 bg-white/10" : "border-white/10 bg-background/40") }>
                            {attachment.kind === "image" ? <img src={attachment.url} alt={attachment.name} className="max-h-48 rounded-lg mb-2" /> : null}
                            <span>{attachment.name}</span>
                          </a>
                        ))}
                      </div>
                    ) : null}
                    <div className={cn("flex items-center gap-1 mt-1.5 text-[10px]", msg.isOwn ? "text-white/50 justify-end" : "text-foreground/30")}>
                      <span className="font-mono text-[10px]">{formatMessageTime(msg.createdAt)}</span>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="text-sm text-foreground/50">No live messages are available for this thread yet.</div>
              )}
            </div>

            <div className="px-6 py-2 border-t border-white/10 text-xs text-foreground/50 min-h-9">{typingLabel || (attachmentSummary ? `Ready to send: ${attachmentSummary}` : "Support is connected in realtime.")}</div>

            <div className="px-4 py-4 border-t border-white/10 shrink-0">
              {pendingAttachments.length ? (
                <div className="flex flex-wrap gap-2 mb-3">
                  {pendingAttachments.map((attachment) => (
                    <div key={attachment.id} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-foreground/70">
                      <span className="truncate max-w-[160px]">{attachment.name}</span>
                      <button onClick={() => setPendingAttachments((current) => current.filter((item) => item.id !== attachment.id))} className="text-foreground/40 hover:text-foreground cursor-pointer"><IconX size={12} /></button>
                    </div>
                  ))}
                </div>
              ) : null}
              <div className="flex items-end gap-3 bg-background/50 border border-white/10 rounded-2xl px-4 py-3 focus-within:border-primary/30 transition-colors">
                <input ref={fileInputRef} type="file" className="hidden" multiple onChange={handleUpload} />
                <button onClick={() => fileInputRef.current?.click()} className="shrink-0 text-foreground/30 hover:text-primary transition-colors cursor-pointer pb-0.5"><IconPaperclip size={20} /></button>
                <textarea value={input} onChange={(event) => void handleTyping(event.target.value)} placeholder="Type a message..." rows={1} className="flex-1 bg-transparent text-sm text-foreground resize-none focus:outline-none placeholder:text-foreground/30 min-h-[24px] max-h-[120px] leading-relaxed" />
                <button onClick={handleSend} disabled={(!input.trim() && !pendingAttachments.length) || sendMessage.isPending || uploadAttachments.isPending} className={cn("shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer", (input.trim() || pendingAttachments.length) && !sendMessage.isPending ? "bg-primary text-white shadow-lg shadow-primary/30 hover:bg-primary/90 scale-100" : "bg-white/5 text-foreground/30 cursor-not-allowed")}>
                  {sendMessage.isPending ? <IconLoader2 size={16} className="animate-spin" /> : <IconSend size={16} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
