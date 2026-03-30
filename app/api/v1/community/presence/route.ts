import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getHydratedSessionUser, unauthorizedResponse } from "@/lib/auth-session";
import { COMMUNITY_ONLINE_WINDOW_MS } from "@/lib/community-chat";
import { publishCommunityEvent } from "@/lib/community-realtime";

export async function POST(req: NextRequest) {
  const currentUser = await getHydratedSessionUser(req);
  if (!currentUser) {
    return unauthorizedResponse();
  }

  try {
    const body = await req.json().catch(() => ({}));
    const channelId = typeof body.channelId === "string" ? body.channelId : undefined;
    const isTyping = Boolean(body.isTyping);
    const now = new Date().toISOString();
    const db = await getDb();

    await db.collection("communityPresence").updateOne(
      { userId: currentUser.id },
      {
        $set: {
          userId: currentUser.id,
          username: currentUser.username,
          fullName: currentUser.fullName,
          channelId,
          isTyping,
          lastSeenAt: now,
        },
      },
      { upsert: true }
    );

    const onlineCutoff = new Date(Date.now() - COMMUNITY_ONLINE_WINDOW_MS).toISOString();
    const onlineCount = await db.collection("communityPresence").countDocuments({ lastSeenAt: { $gte: onlineCutoff } });

    publishCommunityEvent({
      type: "presence.updated",
      channelId,
      payload: {
        userId: currentUser.id,
        username: currentUser.username,
        fullName: currentUser.fullName,
        channelId,
        lastSeenAt: now,
        onlineCount,
      },
      occurredAt: now,
    });

    return NextResponse.json({
      success: true,
      data: { userId: currentUser.id, channelId, lastSeenAt: now, onlineCount },
      message: "Presence updated",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update presence";
    return NextResponse.json({ success: false, message, details: {} }, { status: 500 });
  }
}
