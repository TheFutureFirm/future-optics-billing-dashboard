import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { getHydratedSessionUser, unauthorizedResponse } from "@/lib/auth-session";
import { toPublicId } from "@/lib/community-chat";
import { publishCommunityEvent } from "@/lib/community-realtime";

function messageQuery(id: string) {
  const orQuery: Array<Record<string, string | ObjectId>> = [{ id }];

  if (ObjectId.isValid(id)) {
    orQuery.unshift({ _id: new ObjectId(id) });
  }

  return {
    $or: orQuery,
  };
}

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
    const emoji = String(body.emoji || "").trim().slice(0, 16);

    if (!emoji) {
      return NextResponse.json({ success: false, message: "Emoji is required", details: {} }, { status: 400 });
    }

    const db = await getDb();
    const message = await db.collection("communityMessages").findOne(messageQuery(id));
    if (!message) {
      return NextResponse.json({ success: false, message: "Message not found", details: {} }, { status: 404 });
    }

    const now = new Date().toISOString();
    const existingReactions = Array.isArray(message.reactions) ? message.reactions : [];
    const hasReaction = existingReactions.some(
      (reaction) => reaction.emoji === emoji && String(reaction.userId) === String(currentUser.id)
    );

    const nextReactions = hasReaction
      ? existingReactions.filter(
          (reaction) => !(reaction.emoji === emoji && String(reaction.userId) === String(currentUser.id))
        )
      : [
          ...existingReactions,
          {
            emoji,
            userId: currentUser.id,
            username: currentUser.username,
            fullName: currentUser.fullName,
            createdAt: now,
          },
        ];

    await db.collection("communityMessages").updateOne(messageQuery(id), {
      $set: {
        reactions: nextReactions,
        updatedAt: now,
      },
    });

    publishCommunityEvent({
      type: "message.reacted",
      channelId: message.channelId,
      payload: {
        messageId: toPublicId(message._id) || String(message.id || id),
        reactions: nextReactions,
      },
      occurredAt: now,
    });

    return NextResponse.json({
      success: true,
      data: {
        messageId: toPublicId(message._id) || String(message.id || id),
        reactions: nextReactions,
      },
      message: hasReaction ? "Reaction removed" : "Reaction added",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update reaction";
    return NextResponse.json({ success: false, message, details: {} }, { status: 500 });
  }
}
