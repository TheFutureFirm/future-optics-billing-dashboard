import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { getHydratedSessionUser, isPrivilegedUser, unauthorizedResponse } from "@/lib/auth-session";
import { publishCommunityEvent } from "@/lib/community-realtime";
import { toPublicId } from "@/lib/community-chat";

function messageQuery(id: string) {
  const orQuery: Array<Record<string, string | ObjectId>> = [{ id }];

  if (ObjectId.isValid(id)) {
    orQuery.unshift({ _id: new ObjectId(id) });
  }

  return { $or: orQuery };
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const currentUser = await getHydratedSessionUser(req);
  if (!currentUser) {
    return unauthorizedResponse();
  }

  try {
    const { id } = await params;
    const db = await getDb();
    const message = await db.collection("communityMessages").findOne(messageQuery(id));

    if (!message) {
      return NextResponse.json({ success: false, message: "Message not found", details: {} }, { status: 404 });
    }

    const canDelete = isPrivilegedUser(currentUser) || String(message.author?.id) === String(currentUser.id);
    if (!canDelete) {
      return NextResponse.json({ success: false, message: "You are not allowed to delete this message", details: {} }, { status: 403 });
    }

    await db.collection("communityMessages").deleteOne(messageQuery(id));

    publishCommunityEvent({
      type: "message.created",
      channelId: message.channelId,
      payload: {
        deletedMessageId: toPublicId(message._id) || String(message.id || id),
        deleted: true,
      },
      occurredAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, data: { id }, message: "Message deleted" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete message";
    return NextResponse.json({ success: false, message, details: {} }, { status: 500 });
  }
}
