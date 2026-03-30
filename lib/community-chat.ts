import { ObjectId } from "mongodb";
import { DashboardSessionUser } from "@/lib/auth-session";
import { ChatAttachment } from "@/lib/chat-attachments";

export interface CommunityChannel {
  _id?: ObjectId;
  id?: string;
  slug: string;
  name: string;
  description?: string;
  topic?: string;
  createdBy: Pick<DashboardSessionUser, "id" | "username" | "fullName">;
  createdAt: string;
  updatedAt: string;
  lastMessageAt: string;
}

export interface CommunityReaction {
  emoji: string;
  userId: string;
  username: string;
  fullName?: string;
  createdAt: string;
}

export interface CommunityMessage {
  _id?: ObjectId;
  id?: string;
  channelId: string;
  text: string;
  kind?: "message" | "announcement";
  author: Pick<DashboardSessionUser, "id" | "username" | "fullName">;
  createdAt: string;
  updatedAt: string;
  reactions?: CommunityReaction[];
  attachments?: ChatAttachment[];
}

export interface CommunityPresence {
  _id?: ObjectId;
  id?: string;
  userId: string;
  username: string;
  fullName?: string;
  channelId?: string;
  lastSeenAt: string;
  isTyping?: boolean;
}

export const COMMUNITY_ONLINE_WINDOW_MS = 2 * 60 * 1000;
export const COMMUNITY_TYPING_WINDOW_MS = 15 * 1000;

export function toPublicId(value: unknown) {
  if (typeof value === "string") {
    return value;
  }

  if (value instanceof ObjectId) {
    return value.toHexString();
  }

  if (value && typeof value === "object" && "toString" in value) {
    return value.toString();
  }

  return "";
}

export function channelSlugFromName(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 48);
}

export function formatRelativeTime(isoString?: string) {
  if (!isoString) {
    return "";
  }

  const diffMs = Date.now() - new Date(isoString).getTime();
  const diffMinutes = Math.floor(diffMs / 60000);

  if (diffMinutes < 1) return "just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

export function sanitizeChatText(text: string) {
  return text.replace(/\s+/g, " ").trim().slice(0, 2000);
}

export function buildCommunityStats(args: {
  channels: Array<{ lastMessageAt?: string }>;
  messages: Array<{ createdAt?: string }>;
  onlineMembers: number;
}) {
  const { channels, messages, onlineMembers } = args;
  const lastActivity = channels
    .map((channel) => channel.lastMessageAt)
    .filter(Boolean)
    .sort()
    .at(-1);

  return {
    totalChannels: channels.length,
    totalMessages: messages.length,
    onlineMembers,
    lastActivity,
  };
}
