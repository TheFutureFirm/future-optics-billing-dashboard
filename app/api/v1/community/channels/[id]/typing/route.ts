import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getHydratedSessionUser, unauthorizedResponse } from "@/lib/auth-session";
import { publishCommunityEvent } from "@/lib/community-realtime";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const currentUser = await getHydratedSessionUser(req);
  if (!currentUser) {
    return unauthorizedResponse();
  }

  try {
    const { id } = await params;
    const body = await req.json();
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
          channelId: id,
          isTyping,
          lastSeenAt: now,
        },
      },
      { upsert: true }
    );

    publishCommunityEvent({
      type: "typing.updated",
      channelId: id,
      payload: {
        userId: currentUser.id,
        username: currentUser.username,
        fullName: currentUser.fullName,
        isTyping,
      },
      occurredAt: now,
    });

    return NextResponse.json({
      success: true,
      data: { userId: currentUser.id, channelId: id, isTyping, updatedAt: now },
      message: "Typing state updated",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update typing state";
    return NextResponse.json({ success: false, message, details: {} }, { status: 500 });
  }
}
