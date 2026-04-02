"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  IconLoader2,
  IconMessageCircle,
  IconPaperclip,
  IconSend,
  IconX,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ChatAttachment } from "@/lib/chat-attachments";
import { UserAvatar } from "@/components/ui/UserAvatar";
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

export function FloatingSupportChat() {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [pendingAttachments, setPendingAttachments] = useState<
    ChatAttachment[]
  >([]);
  const [typingLabel, setTypingLabel] = useState("");
  const typingTimeoutRef = useRef<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data } = useSupportBootstrap(selectedThreadId);
  const createThread = useCreateSupportThread();
  const sendMessage = useSendSupportMessage(selectedThreadId);
  const uploadAttachments = useUploadSupportAttachments(selectedThreadId);

  const activeThreadId = selectedThreadId ?? data?.activeThreadId ?? null;
  const messages = data?.messages ?? [];

  useSupportPresence(isOpen ? activeThreadId : null);

  useEffect(() => {
    if (!selectedThreadId && data?.activeThreadId) {
      setSelectedThreadId(data.activeThreadId);
    }
  }, [data?.activeThreadId, selectedThreadId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isOpen, pendingAttachments.length]);

  const handleRealtimeEvent = useCallback(
    (event: { type: string; payload: unknown }) => {
      if (event.type === "typing.updated") {
        const payload = event.payload as {
          fullName?: string;
          username?: string;
          isTyping?: boolean;
        };
        if (payload.isTyping) {
          setTypingLabel(
            `${payload.fullName || payload.username || "Support"} is typing...`,
          );
          window.setTimeout(() => setTypingLabel(""), 3000);
        } else {
          setTypingLabel("");
        }
        return;
      }

      void queryClient.invalidateQueries({ queryKey: ["support"] });
    },
    [queryClient],
  );

  useSupportEventStream(isOpen ? activeThreadId : null, handleRealtimeEvent);

  const ensureThread = async () => {
    if (activeThreadId) {
      return activeThreadId;
    }

    const thread = await createThread.mutateAsync({
      subject: "Quick Support Chat",
    });
    setSelectedThreadId(thread.id);
    return thread.id;
  };

  const handleSend = async (event?: React.FormEvent) => {
    event?.preventDefault();
    if (!input.trim() && !pendingAttachments.length) return;

    try {
      const threadId = await ensureThread();
      await sendMessage.mutateAsync({
        threadId,
        text: input,
        attachments: pendingAttachments,
      });
      setInput("");
      setPendingAttachments([]);
      await updateSupportTyping(threadId, false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to send message",
      );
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
      // Keep chat usable if typing updates fail.
    }

    if (typingTimeoutRef.current) {
      window.clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = window.setTimeout(() => {
      void updateSupportTyping(activeThreadId, false);
    }, 1200);
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) {
      return;
    }

    try {
      const threadId = await ensureThread();
      if (!activeThreadId) {
        setSelectedThreadId(threadId);
      }
      const uploaded = await uploadAttachments.mutateAsync({ threadId, files });
      setPendingAttachments((current) => [...current, ...uploaded]);
      event.target.value = "";
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to upload attachment",
      );
    }
  };

  return (
    <div className="fixed bottom-26 md:bottom-6 right-14 z-50">
      {isOpen ? (
        <div className="absolute bottom-20 md:bottom-16 right-0 w-[360px] h-[520px] bg-card border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 fade-in duration-300">
          <div className="bg-primary px-4 py-3 flex items-center justify-between shadow-md z-10 relative">
            <div className="flex items-center gap-3">
              <div className="relative">
                <UserAvatar
                  name="Future Optics Support"
                  size="sm"
                  className="rounded-full border-white/30 bg-white/15"
                />
                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 border-2 border-primary rounded-full"></div>
              </div>
              <div>
                <h3 className="text-sm font-medium text-white">Support Team</h3>
                <p className="text-[10px] text-white/70 uppercase tracking-wide">
                  Realtime v1 chat
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 text-white/70 hover:text-white cursor-pointer transition-colors z-20"
            >
              <IconX size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-background/50">
            {messages.length ? (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex items-end gap-2",
                    msg.isOwn ? "flex-row-reverse" : "flex-row",
                  )}
                >
                  <UserAvatar
                    name={
                      msg.author?.fullName ||
                      msg.author?.username ||
                      (msg.from === "support" ? "Support Team" : "You")
                    }
                    size="sm"
                    className="shrink-0"
                  />
                  <div
                    className={cn(
                      "flex flex-col max-w-[80%]",
                      msg.isOwn ? "items-end" : "items-start",
                    )}
                  >
                    <div
                      className={cn(
                        "px-4 py-2 rounded-2xl text-[13px] shadow-sm",
                        msg.isOwn
                          ? "bg-primary text-white rounded-br-sm"
                          : "bg-white/5 border border-border/60 text-foreground rounded-bl-sm",
                      )}
                    >
                      {msg.text ? <p>{msg.text}</p> : null}
                      {msg.attachments?.length ? (
                        <div className="mt-2 space-y-2">
                          {msg.attachments.map((attachment) => (
                            <a
                              key={attachment.id}
                              href={attachment.url}
                              target="_blank"
                              rel="noreferrer"
                              className="block rounded-xl border border-white/10 bg-background/40 px-3 py-2 text-xs"
                            >
                              {attachment.kind === "image" ? (
                                <img
                                  src={attachment.url}
                                  alt={attachment.name}
                                  className="max-h-36 rounded-lg mb-2"
                                />
                              ) : null}
                              <span>{attachment.name}</span>
                            </a>
                          ))}
                        </div>
                      ) : null}
                    </div>
                    <span className="text-[10px] text-foreground/40 mt-1 px-1 font-mono">
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-sm text-foreground/50">
                Start a quick support chat and the thread will sync with the
                full support page.
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="px-3 py-2 border-t border-white/10 text-[11px] text-foreground/45 min-h-8">
            {typingLabel ||
              (pendingAttachments.length
                ? `${pendingAttachments.length} attachment(s) ready`
                : "Live support is connected")}
          </div>

          <form
            onSubmit={handleSend}
            className="p-3 bg-card border-t border-white/10 flex flex-col gap-2"
          >
            {pendingAttachments.length ? (
              <div className="flex flex-wrap gap-2">
                {pendingAttachments.map((attachment) => (
                  <div
                    key={attachment.id}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-foreground/70"
                  >
                    <span className="truncate max-w-[120px]">
                      {attachment.name}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingAttachments((current) =>
                          current.filter((item) => item.id !== attachment.id),
                        )
                      }
                      className="text-foreground/40 hover:text-foreground cursor-pointer"
                    >
                      <IconX size={12} />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                multiple
                onChange={handleUpload}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2 text-foreground/30 hover:text-primary transition-colors cursor-pointer shrink-0"
              >
                {uploadAttachments.isPending ? (
                  <IconLoader2 size={18} className="animate-spin" />
                ) : (
                  <IconPaperclip size={18} />
                )}
              </button>
              <input
                type="text"
                value={input}
                onChange={(event) => void handleTyping(event.target.value)}
                placeholder="Type a message..."
                className="flex-1 bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-primary/50 transition-colors"
              />
              <button
                type="submit"
                disabled={
                  (!input.trim() && !pendingAttachments.length) ||
                  sendMessage.isPending
                }
                className="p-2 bg-primary text-white rounded-xl cursor-pointer disabled:cursor-not-allowed hover:bg-primary-hover disabled:opacity-50 disabled:hover:bg-primary transition-colors shrink-0"
              >
                {sendMessage.isPending ? (
                  <IconLoader2 size={18} className="animate-spin" />
                ) : (
                  <IconSend size={18} />
                )}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <button
        onClick={() => setIsOpen((open) => !open)}
        className={cn(
          "w-14 h-14 bg-primary text-white cursor-pointer rounded-full flex items-center justify-center shadow-lg shadow-primary/30 hover:scale-105 active:scale-95 transition-all",
          isOpen && "rotate-12",
        )}
      >
        <IconMessageCircle size={28} />
      </button>
    </div>
  );
}
