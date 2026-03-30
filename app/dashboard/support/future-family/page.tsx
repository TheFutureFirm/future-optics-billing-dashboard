"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/ui/DashboardHeader";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/ui/UserAvatar";
import {
  IconBolt,
  IconBroadcast,
  IconCirclePlus,
  IconHash,
  IconLoader2,
  IconMessageCircle,
  IconMoodSmile,
  IconPaperclip,
  IconRefresh,
  IconSend,
  IconTrash,
  IconUsersGroup,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ChatAttachment } from "@/lib/chat-attachments";
import {
  CommunityReaction,
  updateCommunityTyping,
  useCommunityBootstrap,
  useDeleteCommunityMessage,
  useCommunityEventStream,
  useCommunityPresence,
  useCreateCommunityChannel,
  useSendCommunityMessage,
  useToggleCommunityReaction,
  useUploadCommunityAttachments,
} from "@/lib/hooks/useCommunityChat";
import { useQueryClient } from "@tanstack/react-query";

const QUICK_REACTIONS = ["+1", "fire", "heart", "haha"];

function formatTimestamp(value?: string) {
  if (!value) {
    return "--";
  }

  return new Date(value).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function groupReactions(reactions: CommunityReaction[]) {
  const groups = new Map<string, { emoji: string; count: number; reacted: boolean }>();

  reactions.forEach((reaction) => {
    const existing = groups.get(reaction.emoji);
    if (existing) {
      existing.count += 1;
    } else {
      groups.set(reaction.emoji, {
        emoji: reaction.emoji,
        count: 1,
        reacted: false,
      });
    }
  });

  return [...groups.values()];
}

export default function FutureFamilyPage() {
  const queryClient = useQueryClient();
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState("");
  const [announcementMode, setAnnouncementMode] = useState(false);
  const [pendingAttachments, setPendingAttachments] = useState<ChatAttachment[]>([]);
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [newChannel, setNewChannel] = useState({ name: "", description: "", topic: "" });
  const [typingNames, setTypingNames] = useState<Record<string, string>>({});
  const typingTimeoutRef = useRef<number | null>(null);
  const typingClearRef = useRef<number | null>(null);
  const messageListRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading, isFetching } = useCommunityBootstrap(selectedChannelId);
  const createChannel = useCreateCommunityChannel();
  const sendMessage = useSendCommunityMessage(selectedChannelId);
  const toggleReaction = useToggleCommunityReaction();
  const deleteMessage = useDeleteCommunityMessage();
  const uploadAttachments = useUploadCommunityAttachments(selectedChannelId);

  const currentUser = data?.currentUser;
  const canModerate = ["admin", "superadmin", "manager", "support-admin"].includes(String(currentUser?.role || "").toLowerCase());
  const resolvedChannelId = selectedChannelId ?? data?.activeChannelId ?? null;
  const channels = data?.channels ?? [];
  const messages = data?.messages ?? [];
  const members = data?.members ?? [];
  const resources = data?.resources ?? [];
  const stats = data?.stats;
  const activeChannel = channels.find((channel) => channel.id === resolvedChannelId) ?? null;

  useCommunityPresence(resolvedChannelId);

  useEffect(() => {
    if (!selectedChannelId && data?.activeChannelId) {
      setSelectedChannelId(data.activeChannelId);
    }
  }, [data?.activeChannelId, selectedChannelId]);

  useEffect(() => {
    messageListRef.current?.scrollTo({ top: messageListRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, resolvedChannelId]);

  const handleRealtimeEvent = useCallback((event: { type: string; channelId?: string; payload: unknown }) => {
    if (event.type === "typing.updated") {
      const payload = event.payload as { userId: string; fullName?: string; username?: string; isTyping?: boolean };
      if (!payload?.userId || payload.userId === currentUser?.id) {
        return;
      }

      setTypingNames((previous) => {
        const next = { ...previous };
        if (payload.isTyping) {
          next[payload.userId] = payload.fullName || payload.username || "Someone";
        } else {
          delete next[payload.userId];
        }
        return next;
      });

      window.clearTimeout(typingClearRef.current ?? undefined);
      typingClearRef.current = window.setTimeout(() => {
        setTypingNames({});
      }, 4000);
      return;
    }

    void queryClient.invalidateQueries({ queryKey: ["community"] });
  }, [currentUser?.id, queryClient]);

  useCommunityEventStream(resolvedChannelId, handleRealtimeEvent);

  const typingText = useMemo(() => {
    const names = Object.values(typingNames);
    if (!names.length) {
      return "";
    }

    if (names.length === 1) {
      return `${names[0]} is typing...`;
    }

    return `${names.slice(0, 2).join(" and ")} are typing...`;
  }, [typingNames]);

  const handleSendMessage = async () => {
    if (!resolvedChannelId || (!messageInput.trim() && !pendingAttachments.length)) {
      return;
    }

    try {
      await sendMessage.mutateAsync({
        text: messageInput,
        kind: announcementMode ? "announcement" : "message",
        attachments: pendingAttachments,
      });
      setMessageInput("");
      setPendingAttachments([]);
      setAnnouncementMode(false);
      if (typingTimeoutRef.current) {
        window.clearTimeout(typingTimeoutRef.current);
      }
      await updateCommunityTyping(resolvedChannelId, false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to send message");
    }
  };

  const handleComposerChange = async (value: string) => {
    setMessageInput(value);
    if (!resolvedChannelId) {
      return;
    }

    try {
      await updateCommunityTyping(resolvedChannelId, Boolean(value.trim()));
    } catch {
      // Keep composing even if typing updates fail.
    }

    if (typingTimeoutRef.current) {
      window.clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = window.setTimeout(() => {
      void updateCommunityTyping(resolvedChannelId, false);
    }, 1500);
  };

  const handleCreateChannel = async () => {
    if (!newChannel.name.trim()) {
      toast.error("Channel name is required");
      return;
    }

    try {
      const createdChannel = await createChannel.mutateAsync(newChannel);
      toast.success("Community room created", { description: `${createdChannel.name} is ready for the community.` });
      setSelectedChannelId(createdChannel.id);
      setNewChannel({ name: "", description: "", topic: "" });
      setShowCreateRoom(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create room");
    }
  };

  const handleReaction = async (messageId: string, emoji: string) => {
    try {
      await toggleReaction.mutateAsync({ messageId, emoji });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to react to message");
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    try {
      await deleteMessage.mutateAsync({ messageId });
      toast.success("Message removed");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete message");
    }
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) {
      return;
    }

    try {
      const uploaded = await uploadAttachments.mutateAsync({ files });
      setPendingAttachments((current) => [...current, ...uploaded]);
      event.target.value = "";
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to upload attachment");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <DashboardHeader
          title="Future Family"
          subtitle="Live community chat with API-backed rooms, presence, reactions, and streaming updates"
        />

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: "Rooms", value: stats?.totalChannels ?? channels.length, icon: IconHash },
            { label: "Messages", value: stats?.totalMessages ?? messages.length, icon: IconMessageCircle },
            { label: "Online Now", value: stats?.onlineMembers ?? members.filter((member) => member.isOnline).length, icon: IconUsersGroup },
            { label: "Live Feed", value: isFetching ? "Syncing" : "Connected", icon: IconBroadcast },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-white/10 bg-card/90 p-5 shadow-sm flex items-center gap-4">
              <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <stat.icon size={20} />
              </div>
              <div>
                <p className="text-2xl font-mono text-foreground">{stat.value}</p>
                <p className="text-[11px] uppercase tracking-[0.2em] text-foreground/45">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[300px_minmax(0,1fr)_320px] gap-6 min-h-[720px]">
          <aside className="rounded-3xl border border-white/10 bg-card/95 shadow-sm overflow-hidden flex flex-col">
            <div className="p-5 border-b border-white/10 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-foreground">Community Rooms</p>
                  <p className="text-xs text-foreground/45 mt-1">Switch channels or open a fresh room for the client community.</p>
                </div>
                <Button
                  onClick={() => setShowCreateRoom((open) => !open)}
                  className="h-10 px-4 rounded-2xl bg-primary hover:bg-primary/90 text-white gap-2 shadow-lg shadow-primary/20 cursor-pointer"
                >
                  <IconCirclePlus size={16} /> Create
                </Button>
              </div>

              {showCreateRoom ? (
                <div className="rounded-2xl border border-white/10 bg-background/50 p-4 space-y-3">
                  <input
                    value={newChannel.name}
                    onChange={(event) => setNewChannel((current) => ({ ...current, name: event.target.value }))}
                    placeholder="Room name"
                    className="w-full rounded-2xl border border-white/10 bg-card px-4 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/40"
                  />
                  <input
                    value={newChannel.topic}
                    onChange={(event) => setNewChannel((current) => ({ ...current, topic: event.target.value }))}
                    placeholder="Topic"
                    className="w-full rounded-2xl border border-white/10 bg-card px-4 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/40"
                  />
                  <textarea
                    value={newChannel.description}
                    onChange={(event) => setNewChannel((current) => ({ ...current, description: event.target.value }))}
                    placeholder="Describe what this room is for"
                    rows={3}
                    className="w-full rounded-2xl border border-white/10 bg-card px-4 py-2 text-sm text-foreground resize-none focus:outline-none focus:ring-1 focus:ring-primary/40"
                  />
                  <div className="flex gap-2">
                    <Button
                      onClick={handleCreateChannel}
                      disabled={createChannel.isPending}
                      className="flex-1 h-10 rounded-2xl bg-primary hover:bg-primary/90 text-white cursor-pointer"
                    >
                      {createChannel.isPending ? <IconLoader2 size={16} className="animate-spin" /> : "Create Room"}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setShowCreateRoom(false)}
                      className="h-10 rounded-2xl border-white/10 bg-transparent cursor-pointer"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-white/5">
              {isLoading ? (
                <div className="p-6 text-sm text-foreground/50 flex items-center gap-2">
                  <IconLoader2 size={16} className="animate-spin" /> Loading rooms...
                </div>
              ) : channels.length ? (
                channels.map((channel) => (
                  <button
                    key={channel.id}
                    onClick={() => setSelectedChannelId(channel.id)}
                    className={cn(
                      "w-full text-left p-4 transition-colors cursor-pointer",
                      resolvedChannelId === channel.id ? "bg-primary/7 border-l-2 border-primary" : "hover:bg-white/5 border-l-2 border-transparent"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-foreground">
                          <IconHash size={16} className="text-primary shrink-0" />
                          <span className="font-medium truncate">{channel.name}</span>
                        </div>
                        <p className="text-xs text-foreground/45 mt-1 line-clamp-2">{channel.topic || channel.description || "No topic set yet."}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-mono text-foreground/45">{channel.lastMessageLabel || "new"}</p>
                        <p className="text-[11px] text-green-400 mt-1">{channel.onlineCount} online</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-3 text-[11px] text-foreground/35">
                      <span>{channel.messageCount} messages</span>
                      <span className="truncate max-w-[180px]">{channel.lastMessageText || "No messages yet"}</span>
                    </div>
                  </button>
                ))
              ) : (
                <div className="p-6 text-sm text-foreground/50 space-y-3">
                  <p>No community rooms exist yet.</p>
                  <p>Create the first room and Future Family becomes live immediately.</p>
                </div>
              )}
            </div>
          </aside>

          <section className="rounded-3xl border border-white/10 bg-card/95 shadow-sm overflow-hidden flex flex-col min-h-[720px]">
            <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                    <IconBroadcast size={20} />
                  </div>
                  <div>
                    <h2 className="text-lg font-medium text-foreground">{activeChannel ? activeChannel.name : "Community Feed"}</h2>
                    <p className="text-xs text-foreground/45 mt-1">{activeChannel?.topic || activeChannel?.description || "Pick or create a room to start chatting."}</p>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase tracking-[0.2em] text-foreground/40">Last Activity</p>
                <p className="text-sm font-mono text-foreground/70 mt-1">{formatTimestamp(activeChannel?.lastMessageAt || stats?.lastActivity)}</p>
              </div>
            </div>

            <div ref={messageListRef} className="flex-1 overflow-y-auto px-6 py-6 space-y-5 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.08),_transparent_40%)]">
              {!resolvedChannelId ? (
                <div className="h-full min-h-[320px] flex items-center justify-center text-center text-foreground/50 px-6">
                  <div className="space-y-3 max-w-md">
                    <div className="mx-auto h-16 w-16 rounded-3xl bg-primary/10 text-primary flex items-center justify-center">
                      <IconMessageCircle size={30} />
                    </div>
                    <p className="text-lg text-foreground">Future Family is ready for community chat.</p>
                    <p>Create a room on the left and clients can begin talking in real time.</p>
                  </div>
                </div>
              ) : messages.length ? (
                messages.map((message) => {
                  const reactionGroups = groupReactions(message.reactions || []);
                  return (
                    <article key={message.id} className={cn("flex items-end gap-3", message.isOwn ? "justify-end flex-row-reverse" : "justify-start")}>
                      <UserAvatar name={message.author.fullName || message.author.username} size="sm" className="shrink-0" />
                      <div className={cn("max-w-[80%] space-y-2", message.isOwn ? "items-end" : "items-start")}>
                        <div className={cn(
                          "rounded-3xl px-4 py-3 shadow-sm border",
                          message.kind === "announcement"
                            ? "bg-amber-500/10 border-amber-500/30 text-foreground rounded-2xl"
                            : message.isOwn
                            ? "bg-primary text-white border-primary/40 rounded-br-md"
                            : "bg-white/5 text-foreground border-white/10 rounded-bl-md"
                        )}>
                          <div className={cn("flex items-center gap-2 mb-1 text-[11px]", message.isOwn ? "text-white/70" : "text-foreground/45")}>
                            <span className="font-medium">{message.author.fullName || message.author.username}</span>
                            {message.kind === "announcement" ? <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.2em] text-amber-400">Announcement</span> : null}
                            <span className="font-mono">{message.timeLabel || formatTimestamp(message.createdAt)}</span>
                          </div>
                          {message.text ? <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{message.text}</p> : null}
                          {message.attachments?.length ? (
                            <div className="mt-3 space-y-2">
                              {message.attachments.map((attachment) => (
                                <a key={attachment.id} href={attachment.url} target="_blank" rel="noreferrer" className="block rounded-2xl border border-white/10 bg-background/40 px-3 py-2 text-xs">
                                  {attachment.kind === "image" ? <img src={attachment.url} alt={attachment.name} className="max-h-56 rounded-xl mb-2" /> : null}
                                  <span>{attachment.name}</span>
                                </a>
                              ))}
                            </div>
                          ) : null}
                        </div>
                        <div className={cn("flex flex-wrap items-center gap-2", message.isOwn ? "justify-end" : "justify-start")}>
                          {reactionGroups.map((reaction) => (
                            <button
                              key={`${message.id}-${reaction.emoji}`}
                              onClick={() => handleReaction(message.id, reaction.emoji)}
                              className="px-2.5 py-1 rounded-full border border-white/10 bg-background/60 text-xs text-foreground/75 hover:border-primary/30 hover:text-primary transition-colors cursor-pointer"
                            >
                              {reaction.emoji} {reaction.count}
                            </button>
                          ))}
                          {QUICK_REACTIONS.map((emoji) => (
                            <button
                              key={`${message.id}-${emoji}-quick`}
                              onClick={() => handleReaction(message.id, emoji)}
                              className="h-7 w-7 rounded-full border border-white/10 bg-white/5 text-sm hover:border-primary/30 hover:-translate-y-0.5 transition-all cursor-pointer"
                              aria-label={`React with ${emoji}`}
                            >
                              {emoji}
                            </button>
                          ))}
                          {(canModerate || message.isOwn) ? (
                            <button
                              onClick={() => void handleDeleteMessage(message.id)}
                              className="h-7 w-7 rounded-full border border-white/10 bg-white/5 text-sm hover:border-rose-500/30 hover:text-rose-400 transition-all cursor-pointer"
                              aria-label="Delete message"
                            >
                              <IconTrash size={14} className="mx-auto" />
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </article>
                  );
                })
              ) : (
                <div className="h-full min-h-[240px] flex items-center justify-center text-center text-foreground/50 px-6">
                  <div className="space-y-3 max-w-md">
                    <div className="mx-auto h-14 w-14 rounded-3xl bg-primary/10 text-primary flex items-center justify-center">
                      <IconBolt size={24} />
                    </div>
                    <p className="text-lg text-foreground">No messages in this room yet.</p>
                    <p>Start the conversation and everyone connected to Future Family will see it live.</p>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-3 border-t border-white/10 min-h-12 text-sm text-foreground/55">
              {typingText ? <span>{typingText}</span> : <span>{pendingAttachments.length ? `${pendingAttachments.length} attachment(s) ready to send` : activeChannel ? `${activeChannel.onlineCount} members active in this room` : "Waiting for a room selection"}</span>}
            </div>

            <div className="p-4 border-t border-white/10 bg-card/90">
              {pendingAttachments.length ? (
                <div className="flex flex-wrap gap-2 mb-3">
                  {pendingAttachments.map((attachment) => (
                    <div key={attachment.id} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-foreground/70">
                      <span className="truncate max-w-[180px]">{attachment.name}</span>
                      <button onClick={() => setPendingAttachments((current) => current.filter((item) => item.id !== attachment.id))} className="text-foreground/40 hover:text-foreground cursor-pointer">x</button>
                    </div>
                  ))}
                </div>
              ) : null}
              <div className="rounded-3xl border border-white/10 bg-background/60 p-3 flex items-end gap-3">
                <input ref={fileInputRef} type="file" className="hidden" multiple onChange={handleUpload} />
                <button onClick={() => fileInputRef.current?.click()} className="h-10 w-10 rounded-2xl bg-white/5 text-foreground/40 hover:text-primary transition-colors flex items-center justify-center cursor-pointer" aria-label="Attach files">
                  {uploadAttachments.isPending ? <IconLoader2 size={18} className="animate-spin" /> : <IconPaperclip size={18} />}
                </button>
                <button className="h-10 w-10 rounded-2xl bg-white/5 text-foreground/40 hover:text-primary transition-colors flex items-center justify-center cursor-pointer" aria-label="Emoji picker placeholder">
                  <IconMoodSmile size={20} />
                </button>
                {canModerate ? (
                  <button
                    onClick={() => setAnnouncementMode((current) => !current)}
                    className={cn("rounded-2xl px-3 h-6 text-xs uppercase tracking-[0.2em] border transition-colors cursor-pointer", announcementMode ? "border-amber-500/30 bg-amber-500/10 text-amber-400" : "border-white/10 bg-white/5 text-foreground/45 hover:text-primary")}
                  >
                    Notice
                  </button>
                ) : null}
                <textarea
                  value={messageInput}
                  onChange={(event) => void handleComposerChange(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      void handleSendMessage();
                    }
                  }}
                  placeholder={resolvedChannelId ? `Message #${activeChannel?.name || "community"}` : "Select a room to start chatting"}
                  rows={1}
                  disabled={!resolvedChannelId}
                  className="flex-1 bg-transparent text-sm items-center text-foreground resize-none focus:outline-none placeholder:text-foreground/30 min-h-[48px] max-h-[140px] leading-relaxed py-2 disabled:cursor-not-allowed"
                />
                <Button
                  onClick={() => void handleSendMessage()}
                  disabled={!resolvedChannelId || (!messageInput.trim() && !pendingAttachments.length) || sendMessage.isPending}
                  className="h-11 w-11 rounded-2xl bg-primary hover:bg-primary/90 disabled:bg-white/5 disabled:text-foreground/30 text-white shadow-lg shadow-primary/20 cursor-pointer"
                >
                  {sendMessage.isPending ? <IconLoader2 size={18} className="animate-spin" /> : <IconSend size={18} />}
                </Button>
              </div>
            </div>
          </section>

          <aside className="rounded-3xl border border-white/10 bg-card/95 shadow-sm overflow-hidden flex flex-col">
            <div className="p-5 border-b border-white/10 space-y-2">
              <h3 className="text-sm font-medium text-foreground">Community Pulse</h3>
              <p className="text-xs text-foreground/45">Presence, people in the room, and resources sourced from the API.</p>
            </div>

            <div className="p-5 border-b border-white/10 space-y-4">
              <div className="rounded-2xl border border-white/10 bg-background/50 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-foreground/40">Signed In As</p>
                <div className="flex items-center gap-3 mt-3">
                  <UserAvatar name={currentUser?.fullName || currentUser?.username || "Loading user"} size="md" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{currentUser?.fullName || currentUser?.username || "Loading user"}</p>
                    <p className="text-xs text-foreground/45">@{currentUser?.username || "session"}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-background/50 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-foreground/40">Room Rules</p>
                <div className="mt-3 space-y-2 text-sm text-foreground/70">
                  <p>Be helpful, be respectful, and keep replies relevant to the room topic.</p>
                  <p>Use support channels for account-specific issues and community rooms for peer discussion.</p>
                </div>
              </div>
            </div>

            <div className="px-5 py-4 border-b border-white/10">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium text-foreground">Live Members</h4>
                <span className="text-xs font-mono text-green-400">{members.filter((member) => member.isOnline).length} online</span>
              </div>
            </div>
            <div className="max-h-[260px] overflow-y-auto divide-y divide-white/5">
              {members.length ? (
                members.map((member) => (
                  <div key={member.id} className="px-5 py-3 flex items-center gap-3">
                    <div className="relative">
                      <UserAvatar name={member.fullName || member.username} size="md" />
                      <span className={cn(
                        "absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card",
                        member.isOnline ? "bg-green-400" : "bg-foreground/20"
                      )} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{member.fullName || member.username}</p>
                      <p className="text-xs text-foreground/45 truncate">{member.isOnline ? "Online now" : `Last seen ${formatTimestamp(member.lastSeenAt)}`}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-5 py-6 text-sm text-foreground/50">Members will appear here as soon as the room starts getting activity.</div>
              )}
            </div>

            <div className="px-5 py-4 border-y border-white/10 mt-auto">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium text-foreground">Community Resources</h4>
                <button
                  onClick={() => void queryClient.invalidateQueries({ queryKey: ["community"] })}
                  className="h-8 w-8 rounded-xl border border-white/10 bg-white/5 text-foreground/45 hover:text-primary transition-colors flex items-center justify-center cursor-pointer"
                  aria-label="Refresh community data"
                >
                  <IconRefresh size={16} />
                </button>
              </div>
            </div>
            <div className="divide-y divide-white/5">
              {resources.length ? (
                resources.map((resource) => (
                  <a
                    key={resource.id}
                    href={resource.url || "#"}
                    target={resource.url ? "_blank" : undefined}
                    rel={resource.url ? "noreferrer" : undefined}
                    className="block px-5 py-4 hover:bg-white/5 transition-colors"
                  >
                    <p className="text-sm font-medium text-foreground">{resource.title}</p>
                    <p className="text-xs text-foreground/45 mt-1">{resource.description || "Community resource"}</p>
                  </a>
                ))
              ) : (
                <div className="px-5 py-6 text-sm text-foreground/50">No community resources have been published yet.</div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </DashboardLayout>
  );
}
