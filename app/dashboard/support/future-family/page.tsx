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
  IconBolt,
  IconBroadcast,
  IconCirclePlus,
  IconHash,
  IconInfoCircle,
  IconLoader2,
  IconMessageCircle,
  IconMoodSmile,
  IconPaperclip,
  IconRefresh,
  IconSend,
  IconTrash,
  IconUsersGroup,
  IconX,
  IconChevronRight,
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

const QUICK_REACTIONS = ["👍", "🔥", "❤️", "😂"];

function formatTimestamp(value?: string) {
  if (!value) return "--";
  return new Date(value).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function groupReactions(reactions: CommunityReaction[]) {
  const groups = new Map<string, { emoji: string; count: number }>();
  reactions.forEach((r) => {
    const existing = groups.get(r.emoji);
    if (existing) existing.count += 1;
    else groups.set(r.emoji, { emoji: r.emoji, count: 1 });
  });
  return [...groups.values()];
}

export default function FutureFamilyPage() {
  const queryClient = useQueryClient();
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(
    null,
  );
  const [activeMobileView, setActiveMobileView] = useState<
    "list" | "chat" | "info"
  >("list");
  const [messageInput, setMessageInput] = useState("");
  const [announcementMode, setAnnouncementMode] = useState(false);
  const [pendingAttachments, setPendingAttachments] = useState<
    ChatAttachment[]
  >([]);
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [newChannel, setNewChannel] = useState({
    name: "",
    description: "",
    topic: "",
  });
  const [typingNames, setTypingNames] = useState<Record<string, string>>({});
  const typingTimeoutRef = useRef<number | null>(null);
  const messageListRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading, isFetching } =
    useCommunityBootstrap(selectedChannelId);
  const createChannel = useCreateCommunityChannel();
  const sendMessage = useSendCommunityMessage(selectedChannelId);
  const toggleReaction = useToggleCommunityReaction();
  const deleteMessage = useDeleteCommunityMessage();
  const uploadAttachments = useUploadCommunityAttachments(selectedChannelId);

  const currentUser = data?.currentUser;
  const canModerate = ["admin", "superadmin", "manager"].includes(
    String(currentUser?.role || "").toLowerCase(),
  );
  const resolvedChannelId = selectedChannelId ?? data?.activeChannelId ?? null;
  const channels = data?.channels ?? [];
  const messages = data?.messages ?? [];
  const members = data?.members ?? [];
  const resources = data?.resources ?? [];
  const stats = data?.stats;
  const activeChannel =
    channels.find((c) => c.id === resolvedChannelId) ?? null;

  useCommunityPresence(resolvedChannelId);

  useEffect(() => {
    if (!selectedChannelId && data?.activeChannelId) {
      setSelectedChannelId(data.activeChannelId);
    }
  }, [data?.activeChannelId, selectedChannelId]);

  useEffect(() => {
    if (resolvedChannelId) {
      messageListRef.current?.scrollTo({
        top: messageListRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages.length, resolvedChannelId]);

  const handleRealtimeEvent = useCallback(
    (event: { type: string; payload: any }) => {
      if (event.type === "typing.updated") {
        const payload = event.payload;
        if (payload.userId === currentUser?.id) return;
        setTypingNames((prev) => {
          const next = { ...prev };
          if (payload.isTyping)
            next[payload.userId] =
              payload.fullName || payload.username || "Someone";
          else delete next[payload.userId];
          return next;
        });
        return;
      }
      void queryClient.invalidateQueries({ queryKey: ["community"] });
    },
    [currentUser?.id, queryClient],
  );

  useCommunityEventStream(resolvedChannelId, handleRealtimeEvent);

  const typingText = useMemo(() => {
    const names = Object.values(typingNames);
    if (!names.length) return "";
    if (names.length === 1) return `${names[0]} is typing...`;
    return `${names.slice(0, 2).join(" and ")} are typing...`;
  }, [typingNames]);

  const handleSendMessage = async () => {
    if (
      !resolvedChannelId ||
      (!messageInput.trim() && !pendingAttachments.length)
    )
      return;
    try {
      await sendMessage.mutateAsync({
        text: messageInput,
        kind: announcementMode ? "announcement" : "message",
        attachments: pendingAttachments,
      });
      setMessageInput("");
      setPendingAttachments([]);
      setAnnouncementMode(false);
      await updateCommunityTyping(resolvedChannelId, false);
    } catch (error) {
      toast.error("Failed to send message");
    }
  };

  const handleComposerChange = (value: string) => {
    setMessageInput(value);
    if (!resolvedChannelId) return;
    void updateCommunityTyping(resolvedChannelId, value.trim().length > 0);
    if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = window.setTimeout(() => {
      void updateCommunityTyping(resolvedChannelId, false);
    }, 2000);
  };

  const selectChannelOnMobile = (id: string) => {
    setSelectedChannelId(id);
    setActiveMobileView("chat");
  };

  const handleCreateChannel = async () => {
    if (!newChannel.name.trim()) {
      toast.error("Channel name is required");
      return;
    }
    try {
      const createdChannel = await createChannel.mutateAsync(newChannel);
      toast.success("Community room created", {
        description: `${createdChannel.name} is ready.`,
      });
      setSelectedChannelId(createdChannel.id);
      setNewChannel({ name: "", description: "", topic: "" });
      setShowCreateRoom(false);
    } catch (error) {
      toast.error("Failed to create room");
    }
  };

  const handleReaction = async (messageId: string, emoji: string) => {
    try {
      await toggleReaction.mutateAsync({ messageId, emoji });
    } catch (error) {
      toast.error("Failed to react");
    }
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    try {
      if (!resolvedChannelId) return;
      const uploaded = await uploadAttachments.mutateAsync({ files });
      setPendingAttachments((current) => [...current, ...uploaded]);
      event.target.value = "";
    } catch (error) {
      toast.error("Failed to upload attachment");
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 h-[calc(100vh-100px)] lg:h-[calc(100vh-80px)] mt-10 lg:mt-0">
        <DashboardHeader
          title="Future Family"
          subtitle="Your global community hub. Join rooms, share updates, and stay connected with the ecosystem."
        />

        {/* Premium Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 shrink-0 px-1 lg:px-0">
          {[
            {
              label: "Community Rooms",
              value: stats?.totalChannels ?? channels.length,
              icon: IconHash,
              color: "text-primary",
              border: "hover:border-primary/20",
              glow: "from-primary/0 via-primary/40 to-primary/0",
            },
            {
              label: "Total Messages",
              value: stats?.totalMessages ?? messages.length,
              icon: IconMessageCircle,
              color: "text-emerald-400",
              border: "hover:border-emerald-500/20",
              glow: "from-emerald-500/0 via-emerald-500/40 to-emerald-500/0",
            },
            {
              label: "Online Now",
              value:
                stats?.onlineMembers ??
                members.filter((m) => m.isOnline).length,
              icon: IconUsersGroup,
              color: "text-amber-400",
              border: "hover:border-amber-500/20",
              glow: "from-amber-500/0 via-amber-500/40 to-amber-500/0",
            },
            {
              label: "Live Active",
              value: isFetching ? "Syncing" : "Connected",
              icon: IconBroadcast,
              color: "text-cyan-400",
              border: "hover:border-cyan-500/20",
              glow: "from-cyan-500/0 via-cyan-500/40 to-cyan-500/0",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={cn(
                "group relative bg-card/40 backdrop-blur-3xl border border-border/60 rounded-2xl p-4 flex items-center gap-4 transition-all duration-300 hover:-translate-y-0.5",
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
                <p className="text-xl font-mono font-medium text-foreground">
                  {stat.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Visual Separator */}
        <div className="w-full border-t border-border/60 pt-12" />

        {/* Main Interface Layout */}
        <div className="flex gap-5 flex-1 min-h-0 overflow-hidden relative">
          {/* === SIDEBAR: Rooms === */}
          <aside
            className={cn(
              "w-full lg:w-[320px] shrink-0 bg-card/50 backdrop-blur-3xl border border-border/60 lg:rounded-3xl flex flex-col overflow-hidden transition-all duration-300",
              activeMobileView === "list"
                ? "translate-x-0"
                : "-translate-x-full lg:translate-x-0 hidden lg:flex",
            )}
          >
            <div className="p-5 border-b border-border/60 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium tracking-wide">
                  Channels
                </h3>
                <Button
                  onClick={() => setShowCreateRoom(!showCreateRoom)}
                  size="sm"
                  className="h-8 px-3 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all text-[11px] font-medium uppercase tracking-wide"
                >
                  {showCreateRoom ? (
                    <IconX size={14} />
                  ) : (
                    <IconCirclePlus size={14} className="mr-1.5" />
                  )}{" "}
                  {showCreateRoom ? "" : "New Room"}
                </Button>
              </div>

              {showCreateRoom && (
                <div className="space-y-3 bg-white/5 p-4 rounded-2xl border border-border/60 animate-in slide-in-from-top-2">
                  <input
                    value={newChannel.name}
                    onChange={(e) =>
                      setNewChannel((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="Room Name"
                    className="w-full h-9 rounded-xl bg-background/50 border border-white/10 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-primary/40"
                  />
                  <textarea
                    value={newChannel.topic}
                    onChange={(e) =>
                      setNewChannel((p) => ({ ...p, topic: e.target.value }))
                    }
                    placeholder="Topic..."
                    rows={2}
                    className="w-full rounded-xl bg-background/50 border border-white/10 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary/40 resize-none"
                  />
                  <Button
                    onClick={handleCreateChannel}
                    disabled={createChannel.isPending}
                    className="w-full h-9 rounded-xl text-xs font-medium uppercase tracking-wide bg-primary text-white shadow-lg shadow-primary/20"
                  >
                    Create
                  </Button>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar divide-y divide-white/5">
              {isLoading ? (
                <div className="p-10 text-center opacity-30">
                  <IconLoader2 size={24} className="animate-spin mx-auto" />
                </div>
              ) : (
                channels.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => selectChannelOnMobile(c.id)}
                    className={cn(
                      "w-full text-left p-5 transition-all group relative",
                      resolvedChannelId === c.id
                        ? "bg-primary/5 border-l-2 border-primary"
                        : "hover:bg-white/3 border-l-2 border-transparent",
                    )}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className={cn(
                          "text-sm font-medium tracking-wide truncate",
                          resolvedChannelId === c.id
                            ? "text-primary"
                            : "text-foreground/80",
                        )}
                      >
                        #{c.name}
                      </span>
                      <span className="text-[10px] font-mono text-foreground/20">
                        {c.lastMessageLabel || "active"}
                      </span>
                    </div>
                    <p className="text-[11px] text-foreground/40 line-clamp-1 mb-2 tracking-wide font-normal">
                      {c.topic || c.description || "No topic set"}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-emerald-400 font-medium">
                        {c.onlineCount} presence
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

          {/* === MAIN: Chat === */}
          <main
            className={cn(
              "flex-1 bg-card/50 backdrop-blur-3xl border border-border/60 lg:rounded-3xl flex flex-col overflow-hidden min-w-0 h-full transition-all duration-300",
              activeMobileView === "chat"
                ? "translate-x-0"
                : activeMobileView === "list"
                  ? "hidden lg:flex"
                  : "hidden lg:flex",
            )}
          >
            {activeChannel ? (
              <>
                {/* Chat Header */}
                <header className="px-5 py-4 border-b border-border/60 bg-white/5 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      onClick={() => setActiveMobileView("list")}
                      className="lg:hidden p-2 -ml-2 text-foreground/40 hover:text-foreground cursor-pointer transition-colors"
                    >
                      <IconArrowLeft size={20} />
                    </button>
                    <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0 border border-primary/20">
                      <IconBroadcast size={20} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-medium text-foreground truncate uppercase tracking-wider">
                        {activeChannel.name}
                      </h4>
                      <p className="text-[10px] text-foreground/30 truncate mt-0.5">
                        {activeChannel.topic || "Public Group"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setActiveMobileView("info")}
                      className="lg:hidden p-2 text-foreground/40 hover:text-primary transition-colors cursor-pointer"
                    >
                      <IconInfoCircle size={20} />
                    </button>
                    <div className="hidden lg:block text-right">
                      <p className="text-[10px] uppercase tracking-wide text-foreground/20">
                        Activity
                      </p>
                      <p className="text-[11px] font-mono text-foreground/40 mt-0.5">
                        {activeChannel.onlineCount} Presence
                      </p>
                    </div>
                  </div>
                </header>

                {/* Messages List Area */}
                <div
                  ref={messageListRef}
                  className="flex-1 overflow-y-auto px-6 py-6 space-y-6 scroll-smooth scrollbar-hide bg-linear-to-b from-primary/5 to-transparent"
                >
                  {messages.length ? (
                    messages.map((m, i) => {
                      const self = m.isOwn;
                      return (
                        <div
                          key={m.id || i}
                          className={cn(
                            "flex flex-col animate-in fade-in slide-in-from-bottom-2 transition-all duration-500",
                            self ? "items-end" : "items-start",
                          )}
                        >
                          <div
                            className={cn(
                              "flex items-end gap-3",
                              self ? "flex-row-reverse" : "flex-row",
                            )}
                          >
                            <UserAvatar
                              name={m.author.fullName || m.author.username}
                              size="sm"
                              className="shrink-0 mb-1 filter grayscale/40"
                            />
                            <div className="max-w-[85%] space-y-1.5">
                              <div
                                className={cn(
                                  "rounded-2xl px-4 py-3 shadow-2xl relative transition-all duration-300",
                                  m.kind === "announcement"
                                    ? "bg-amber-500/10 border border-amber-500/20 text-foreground"
                                    : self
                                      ? "bg-primary text-white rounded-br-sm shadow-primary/20"
                                      : "bg-white/5 border border-border/60 text-foreground/90 rounded-bl-sm backdrop-blur-2xl",
                                )}
                              >
                                <div
                                  className={cn(
                                    "flex items-center gap-2 mb-1.5 text-[10px] font-medium tracking-wide",
                                    self
                                      ? "text-white/60"
                                      : "text-foreground/30",
                                  )}
                                >
                                  <span>
                                    {m.author.fullName || m.author.username}
                                  </span>
                                  {m.kind === "announcement" && (
                                    <span className="text-[9px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded border border-amber-500/20 uppercase tracking-wide">
                                      Notice
                                    </span>
                                  )}
                                </div>
                                <p className="text-[13.5px] leading-relaxed whitespace-pre-wrap">
                                  {m.text}
                                </p>
                                {m.attachments?.map((a) => (
                                  <a
                                    key={a.id}
                                    href={a.url}
                                    target="_blank"
                                    className="mt-3 block border border-white/10 rounded-xl overflow-hidden bg-background/40 hover:bg-white/5 transition-all"
                                  >
                                    {a.kind === "image" && (
                                      <img
                                        src={a.url}
                                        className="max-h-56 w-full object-cover"
                                      />
                                    )}
                                    <div className="p-3 flex items-center gap-2 text-[10px] font-mono text-foreground/50">
                                      📎 {a.name}
                                    </div>
                                  </a>
                                ))}
                              </div>
                              {/* Reactions */}
                              <div
                                className={cn(
                                  "flex flex-wrap gap-1.5",
                                  self ? "justify-end" : "justify-start",
                                )}
                              >
                                {groupReactions(m.reactions || []).map((r) => (
                                  <button
                                    key={r.emoji}
                                    onClick={() =>
                                      void handleReaction(m.id, r.emoji)
                                    }
                                    className="bg-white/5 border border-border/60 px-2 py-1 rounded-lg text-[10px] hover:border-primary/40 transition-all cursor-pointer"
                                  >
                                    {r.emoji} {r.count}
                                  </button>
                                ))}
                                {QUICK_REACTIONS.map((e) => (
                                  <button
                                    key={e}
                                    onClick={() => void handleReaction(m.id, e)}
                                    className="opacity-0 group-hover:opacity-100 h-6 w-6 rounded-full bg-white/5 flex items-center justify-center text-xs hover:bg-primary/20 transition-all cursor-pointer"
                                  >
                                    {e}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                          <span className="text-[9px] font-mono text-foreground/20 mt-1 px-12">
                            {m.timeLabel || formatTimestamp(m.createdAt)}
                          </span>
                        </div>
                      );
                    })
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-30 gap-4 py-20">
                      <div className="w-16 h-16 bg-white/5 rounded-3xl flex items-center justify-center shadow-inner">
                        <IconMessageCircle size={32} stroke={1} />
                      </div>
                      <p className="text-sm">
                        No messages here yet. Be the first to speak!
                      </p>
                    </div>
                  )}
                </div>

                {/* PREMIUM INPUT BAR */}
                <div className="p-5 bg-white/2 border-t border-border/60 shrink-0">
                  <div className="bg-background/40 border border-border/60 rounded-[24px] overflow-hidden focus-within:border-primary/40 focus-within:ring-4 focus-within:ring-primary/5 transition-all duration-500 shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
                    <div className="px-5 py-1.5 text-[10px] font-mono text-foreground/20 border-b border-border/60 flex items-center justify-between">
                      <span>{typingText || "Community Mode"}</span>
                      {announcementMode && (
                        <span className="text-amber-400 uppercase tracking-wide font-bold">
                          Public Announcement
                        </span>
                      )}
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
                        value={messageInput}
                        onChange={(e) => handleComposerChange(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            void handleSendMessage();
                          }
                        }}
                        placeholder="Message the community..."
                        rows={1}
                        className="flex-1 bg-transparent text-[14px] py-2.5 px-1 focus:outline-none resize-none min-h-[44px] max-h-[160px] leading-relaxed text-foreground no-scrollbar placeholder:text-foreground/20"
                      />
                      {canModerate && (
                        <button
                          onClick={() => setAnnouncementMode(!announcementMode)}
                          className={cn(
                            "h-10 px-3 rounded-2xl text-[10px] uppercase font-bold tracking-wide border transition-all cursor-pointer mb-0.5",
                            announcementMode
                              ? "bg-amber-500 text-white shadow-lg shadow-amber-500/20"
                              : "bg-white/5 border-white/10 text-foreground/30 hover:text-amber-400 hover:border-amber-400/30",
                          )}
                        >
                          Notice
                        </button>
                      )}
                      <button
                        onClick={handleSendMessage}
                        disabled={
                          (!messageInput.trim() &&
                            !pendingAttachments.length) ||
                          sendMessage.isPending
                        }
                        className={cn(
                          "h-10 w-10 shrink-0 rounded-2xl flex items-center justify-center transition-all cursor-pointer mb-0.5",
                          (messageInput.trim() || pendingAttachments.length) &&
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
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-12 gap-5 opacity-40">
                <IconUsersGroup size={48} stroke={1} />
                <p className="text-sm">
                  Select a room to join the conversation.
                </p>
              </div>
            )}
          </main>

          {/* === ASIDE: Pulse/Members === */}
          <aside
            className={cn(
              "w-full lg:w-[280px] shrink-0 bg-card/50 backdrop-blur-3xl border border-border/60 lg:rounded-3xl flex flex-col overflow-hidden transition-all duration-300",
              activeMobileView === "info"
                ? "translate-x-0"
                : activeMobileView === "chat"
                  ? "hidden lg:flex"
                  : "hidden lg:flex",
            )}
          >
            <div className="p-5 border-b border-border/60 flex items-center justify-between">
              <h3 className="text-sm font-medium tracking-wide">
                Community Pulse
              </h3>
              <button
                onClick={() => setActiveMobileView("chat")}
                className="lg:hidden p-2 -mr-2 text-foreground/40 cursor-pointer"
              >
                <IconArrowLeft size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar space-y-6 p-5">
              <div className="space-y-3">
                <p className="text-[10px] uppercase tracking-wide text-foreground/30 font-bold">
                  Online Now
                </p>
                <div className="space-y-3">
                  {members
                    .filter((m) => m.isOnline)
                    .slice(0, 10)
                    .map((m) => (
                      <div key={m.id} className="flex items-center gap-3">
                        <div className="relative">
                          <UserAvatar
                            name={m.fullName || m.username}
                            size="sm"
                            className="w-8 h-8 rounded-xl"
                          />
                          <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 border-2 border-background rounded-full" />
                        </div>
                        <span className="text-xs text-foreground/70 truncate">
                          {m.fullName || m.username}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              <div className="space-y-3 pt-6 border-t border-border/60">
                <p className="text-[10px] uppercase tracking-wide text-foreground/30 font-bold">
                  Resources
                </p>
                <div className="space-y-4">
                  {resources.map((r) => (
                    <a key={r.id} href={r.url || "#"} className="block group">
                      <p className="text-xs font-medium text-foreground/80 group-hover:text-primary transition-colors">
                        {r.title}
                      </p>
                      <p className="text-[10px] text-foreground/30 mt-1 line-clamp-2">
                        {r.description}
                      </p>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </DashboardLayout>
  );
}
