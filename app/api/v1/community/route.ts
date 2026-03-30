import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getHydratedSessionUser, unauthorizedResponse } from "@/lib/auth-session";
import {
  buildCommunityStats,
  COMMUNITY_ONLINE_WINDOW_MS,
  formatRelativeTime,
  toPublicId,
} from "@/lib/community-chat";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const currentUser = await getHydratedSessionUser(req);
  if (!currentUser) {
    return unauthorizedResponse();
  }

  try {
    const db = await getDb();
    const { searchParams } = new URL(req.url);
    const requestedChannelId = searchParams.get("channelId");
    const channelLimit = Math.max(1, Math.min(Number(searchParams.get("channelLimit") || 25), 50));
    const messageLimit = Math.max(1, Math.min(Number(searchParams.get("messageLimit") || 100), 200));
    const onlineCutoff = new Date(Date.now() - COMMUNITY_ONLINE_WINDOW_MS).toISOString();

    const [rawChannels, rawOnlinePresence, rawResources, messageCounts] = await Promise.all([
      db.collection("communityChannels").find({}).sort({ lastMessageAt: -1, updatedAt: -1, createdAt: -1 }).limit(channelLimit).toArray(),
      db.collection("communityPresence").find({ lastSeenAt: { $gte: onlineCutoff } }).sort({ lastSeenAt: -1 }).toArray(),
      db.collection("communityResources").find({}).sort({ createdAt: -1 }).limit(6).toArray(),
      db.collection("communityMessages").aggregate([
        { $group: { _id: "$channelId", count: { $sum: 1 } } },
      ]).toArray(),
    ]);

    const onlinePresenceMap = new Map<string, { username: string; fullName?: string; lastSeenAt: string; channelId?: string }>();
    rawOnlinePresence.forEach((presence) => {
      if (!onlinePresenceMap.has(String(presence.userId))) {
        onlinePresenceMap.set(String(presence.userId), {
          username: presence.username,
          fullName: presence.fullName,
          lastSeenAt: presence.lastSeenAt,
          channelId: presence.channelId,
        });
      }
    });

    const countMap = new Map(messageCounts.map((entry) => [String(entry._id), Number(entry.count || 0)]));

    const channels = rawChannels.map((channel) => {
      const channelId = toPublicId(channel._id) || String(channel.id || "");
      const onlineCount = rawOnlinePresence.filter((presence) => String(presence.channelId) === channelId).length;

      return {
        id: channelId,
        slug: channel.slug,
        name: channel.name,
        description: channel.description || "",
        topic: channel.topic || "",
        lastMessageText: channel.lastMessageText || "",
        lastMessageAt: channel.lastMessageAt || channel.updatedAt || channel.createdAt,
        lastMessageLabel: formatRelativeTime(channel.lastMessageAt || channel.updatedAt || channel.createdAt),
        messageCount: countMap.get(channelId) || 0,
        onlineCount,
      };
    });

    const activeChannelId = requestedChannelId && channels.some((channel) => channel.id === requestedChannelId)
      ? requestedChannelId
      : channels[0]?.id || null;

    const rawMessages = activeChannelId
      ? await db.collection("communityMessages").find({ channelId: activeChannelId }).sort({ createdAt: 1 }).limit(messageLimit).toArray()
      : [];

    const speakerIds = [...new Set(rawMessages.map((message) => String(message.author?.id || "")).filter(Boolean))];
    const members = speakerIds.map((speakerId) => {
      const recentMessage = rawMessages.find((message) => String(message.author?.id) === speakerId);
      const livePresence = onlinePresenceMap.get(speakerId);
      const isCurrentUser = String(currentUser.id) === speakerId;

      return {
        id: speakerId,
        username: isCurrentUser ? currentUser.username : livePresence?.username || recentMessage?.author?.username || "member",
        fullName: isCurrentUser ? currentUser.fullName || currentUser.username : livePresence?.fullName || recentMessage?.author?.fullName || recentMessage?.author?.username || "Community Member",
        isOnline: Boolean(livePresence),
        lastSeenAt: livePresence?.lastSeenAt || recentMessage?.createdAt,
      };
    }).sort((a, b) => Number(b.isOnline) - Number(a.isOnline));

    const messages = rawMessages.map((message) => {
      const isOwn = String(message.author?.id) === String(currentUser.id);

      return {
        id: toPublicId(message._id) || String(message.id || ""),
        channelId: message.channelId,
        text: message.text,
        kind: message.kind || "message",
        createdAt: message.createdAt,
        updatedAt: message.updatedAt,
        author: isOwn
          ? { id: currentUser.id, username: currentUser.username, fullName: currentUser.fullName }
          : message.author,
        reactions: Array.isArray(message.reactions) ? message.reactions : [],
        attachments: Array.isArray(message.attachments) ? message.attachments : [],
        isOwn,
        timeLabel: new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
    });

    const stats = buildCommunityStats({
      channels,
      messages,
      onlineMembers: onlinePresenceMap.size,
    });

    return NextResponse.json({
      success: true,
      data: {
        currentUser,
        activeChannelId,
        channels,
        messages,
        members,
        resources: rawResources.map((resource) => ({
          id: toPublicId(resource._id) || String(resource.id || ""),
          title: resource.title,
          description: resource.description || resource.desc || "",
          url: resource.url || "",
          kind: resource.kind || "link",
        })),
        stats,
      },
      message: "Community chat loaded successfully",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load community chat";
    return NextResponse.json({ success: false, message, details: {} }, { status: 500 });
  }
}
