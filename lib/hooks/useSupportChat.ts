"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChatAttachment } from "@/lib/chat-attachments";

export interface SupportThreadItem {
  id: string;
  subject: string;
  preview?: string;
  unread: number;
  status: string;
  updatedAt?: string;
  createdAt?: string;
}

export interface SupportMessageItem {
  id: string;
  threadId: string;
  from: "user" | "support";
  text: string;
  attachments?: ChatAttachment[];
  createdAt: string;
  read: boolean;
  author?: {
    id: string;
    username: string;
    fullName?: string;
  };
  isOwn: boolean;
}

export interface SupportBootstrapData {
  currentUser: {
    id: string;
    username: string;
    fullName?: string;
    role?: string;
  };
  canReplyAsSupport: boolean;
  activeThreadId: string | null;
  threads: SupportThreadItem[];
  messages: SupportMessageItem[];
}

async function supportFetch<T>(path: string, options?: RequestInit): Promise<T> {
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

export function useSupportBootstrap(threadId?: string | null) {
  return useQuery<SupportBootstrapData>({
    queryKey: ["support", threadId || "default"],
    queryFn: () => supportFetch(`/api/v1/support${threadId ? `?threadId=${threadId}` : ""}`),
    staleTime: 10_000,
    refetchInterval: 30_000,
  });
}

export function useCreateSupportThread() {
  const queryClient = useQueryClient();

  return useMutation<SupportThreadItem, Error, { subject?: string }>({
    mutationFn: (payload) =>
      supportFetch("/api/v1/support", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["support"] });
    },
  });
}

export function useSendSupportMessage(threadId?: string | null) {
  const queryClient = useQueryClient();

  return useMutation<SupportMessageItem, Error, { threadId?: string; text: string; attachments?: ChatAttachment[] }>({
    mutationFn: (payload) => {
      const resolvedThreadId = payload.threadId ?? threadId;
      if (!resolvedThreadId) {
        throw new Error("Select or create a support thread first");
      }

      return supportFetch(`/api/v1/support/${resolvedThreadId}/messages`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["support"] });
    },
  });
}

export function useResolveSupportThread() {
  const queryClient = useQueryClient();

  return useMutation<{ id: string; status: string }, Error, { threadId: string; status?: "resolved" | "open" }>({
    mutationFn: ({ threadId, status = "resolved" }) =>
      supportFetch(`/api/v1/support/${threadId}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["support"] });
    },
  });
}

export function useUploadSupportAttachments(threadId?: string | null) {
  return useMutation<ChatAttachment[], Error, { threadId?: string; files: File[] }>({
    mutationFn: async ({ threadId: overrideThreadId, files }) => {
      const resolvedThreadId = overrideThreadId ?? threadId;
      if (!resolvedThreadId) {
        throw new Error("Create or select a support thread before uploading attachments");
      }

      const formData = new FormData();
      files.forEach((file) => formData.append("files", file));

      const response = await fetch(`/api/v1/support/${resolvedThreadId}/attachments`, {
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

export function useSupportPresence(threadId?: string | null) {
  useEffect(() => {
    if (!threadId) {
      return;
    }

    const sendPresence = async () => {
      try {
        await fetch("/api/v1/support/presence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ threadId }),
        });
      } catch {
        // Keep support chat usable if presence fails.
      }
    };

    void sendPresence();
    const interval = window.setInterval(() => {
      void sendPresence();
    }, 45000);

    return () => {
      window.clearInterval(interval);
    };
  }, [threadId]);
}

export function useSupportEventStream(
  threadId: string | null | undefined,
  onEvent: (event: { type: string; threadId?: string; payload: unknown }) => void
) {
  useEffect(() => {
    if (!threadId) {
      return;
    }

    const eventSource = new EventSource(`/api/v1/support/events?threadId=${threadId}`);
    const eventNames = ["thread.created", "message.created", "presence.updated", "typing.updated"];

    const handleEvent = (event: MessageEvent<string>) => {
      try {
        const parsed = JSON.parse(event.data) as { success: boolean; data?: { type: string; threadId?: string; payload: unknown } };
        if (parsed.success && parsed.data) {
          onEvent(parsed.data);
        }
      } catch {
        // Ignore malformed event chunks.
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
  }, [threadId, onEvent]);
}

export async function updateSupportTyping(threadId: string, isTyping: boolean) {
  await fetch(`/api/v1/support/${threadId}/typing`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isTyping }),
  });
}
