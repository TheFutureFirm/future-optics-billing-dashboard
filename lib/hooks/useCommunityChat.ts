"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChatAttachment } from "@/lib/chat-attachments";

export interface CommunityUser {
  id: string;
  username: string;
  role?: string;
  fullName?: string;
}

export interface CommunityReaction {
  emoji: string;
  userId: string;
  username: string;
  fullName?: string;
  createdAt: string;
}

export interface CommunityChannelSummary {
  id: string;
  slug: string;
  name: string;
  description?: string;
  topic?: string;
  lastMessageText?: string;
  lastMessageAt?: string;
  lastMessageLabel?: string;
  messageCount: number;
  onlineCount: number;
}

export interface CommunityMessageItem {
  id: string;
  channelId: string;
  text: string;
  kind?: "message" | "announcement";
  createdAt: string;
  updatedAt: string;
  timeLabel?: string;
  isOwn: boolean;
  author: CommunityUser;
  reactions: CommunityReaction[];
  attachments?: ChatAttachment[];
}

export interface CommunityMemberItem {
  id: string;
  username: string;
  fullName?: string;
  isOnline: boolean;
  lastSeenAt?: string;
}

export interface CommunityResourceItem {
  id: string;
  title: string;
  description?: string;
  url?: string;
  kind?: string;
}

export interface CommunityBootstrapData {
  currentUser: CommunityUser;
  activeChannelId: string | null;
  channels: CommunityChannelSummary[];
  messages: CommunityMessageItem[];
  members: CommunityMemberItem[];
  resources: CommunityResourceItem[];
  stats: {
    totalChannels: number;
    totalMessages: number;
    onlineMembers: number;
    lastActivity?: string;
  };
}

export interface CommunityRealtimeEnvelope {
  success: boolean;
  data: {
    type: string;
    channelId?: string;
    payload: unknown;
    occurredAt: string;
  };
  message?: string;
}

async function communityFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers as Record<string, string> | undefined),
    },
  });

  const json = await response.json();
  if (!response.ok || !json.success) {
    throw new Error(json.message || `Request failed: ${response.status}`);
  }

  return json.data as T;
}

export function useCommunityBootstrap(channelId?: string | null) {
  return useQuery<CommunityBootstrapData>({
    queryKey: ["community", channelId || "default"],
    queryFn: () => communityFetch(`/api/v1/community${channelId ? `?channelId=${channelId}` : ""}`),
    staleTime: 10_000,
    refetchInterval: 30_000,
  });
}

export function useCreateCommunityChannel() {
  const queryClient = useQueryClient();

  return useMutation<CommunityChannelSummary, Error, { name: string; description?: string; topic?: string }>({
    mutationFn: (payload) =>
      communityFetch("/api/v1/community/channels", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["community"] });
    },
  });
}

export function useSendCommunityMessage(channelId?: string | null) {
  const queryClient = useQueryClient();

  return useMutation<CommunityMessageItem, Error, { text: string; kind?: "message" | "announcement"; attachments?: ChatAttachment[] }>({
    mutationFn: (payload) => {
      if (!channelId) {
        throw new Error("Select a channel before sending a message");
      }

      return communityFetch(`/api/v1/community/channels/${channelId}/messages`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["community"] });
    },
  });
}

export function useToggleCommunityReaction() {
  const queryClient = useQueryClient();

  return useMutation<{ messageId: string; reactions: CommunityReaction[] }, Error, { messageId: string; emoji: string }>({
    mutationFn: ({ messageId, emoji }) =>
      communityFetch(`/api/v1/community/messages/${messageId}/reactions`, {
        method: "POST",
        body: JSON.stringify({ emoji }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["community"] });
    },
  });
}

export function useDeleteCommunityMessage() {
  const queryClient = useQueryClient();

  return useMutation<{ id: string }, Error, { messageId: string }>({
    mutationFn: ({ messageId }) =>
      communityFetch(`/api/v1/community/messages/${messageId}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["community"] });
    },
  });
}

export function useUploadCommunityAttachments(channelId?: string | null) {
  return useMutation<ChatAttachment[], Error, { files: File[] }>({
    mutationFn: async ({ files }) => {
      if (!channelId) {
        throw new Error("Select a channel before uploading attachments");
      }

      const formData = new FormData();
      files.forEach((file) => formData.append("files", file));

      const response = await fetch(`/api/v1/community/channels/${channelId}/attachments`, {
        method: "POST",
        body: formData,
      });
      const json = await response.json();

      if (!response.ok || !json.success) {
        throw new Error(json.message || `Request failed: ${response.status}`);
      }

      return json.data as ChatAttachment[];
    },
  });
}

export function useCommunityPresence(channelId?: string | null) {
  useEffect(() => {
    if (!channelId) {
      return;
    }

    let cancelled = false;

    const sendPresence = async () => {
      try {
        await fetch("/api/v1/community/presence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ channelId, isTyping: false }),
        });
      } catch {
        if (!cancelled) {
          // Swallow presence errors so the chat remains usable.
        }
      }
    };

    void sendPresence();
    const interval = window.setInterval(() => {
      void sendPresence();
    }, 45000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [channelId]);
}

export function useCommunityEventStream(
  channelId: string | null | undefined,
  onEvent: (event: CommunityRealtimeEnvelope["data"]) => void
) {
  useEffect(() => {
    if (!channelId) {
      return;
    }

    const eventSource = new EventSource(`/api/v1/community/events?channelId=${channelId}`);
    const eventNames = ["channel.created", "message.created", "message.reacted", "presence.updated", "typing.updated"];

    const handleEvent = (event: MessageEvent<string>) => {
      try {
        const parsed = JSON.parse(event.data) as CommunityRealtimeEnvelope;
        if (parsed.success && parsed.data) {
          onEvent(parsed.data);
        }
      } catch {
        // Ignore malformed stream chunks and keep the connection open.
      }
    };

    eventNames.forEach((eventName) => {
      eventSource.addEventListener(eventName, handleEvent as EventListener);
    });

    return () => {
      eventNames.forEach((eventName) => {
        eventSource.removeEventListener(eventName, handleEvent as EventListener);
      });
      eventSource.close();
    };
  }, [channelId, onEvent]);
}

export async function updateCommunityTyping(channelId: string, isTyping: boolean) {
  await fetch(`/api/v1/community/channels/${channelId}/typing`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isTyping }),
  });
}
