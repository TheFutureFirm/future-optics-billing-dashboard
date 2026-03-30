import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { getHydratedSessionUser, isPrivilegedUser, unauthorizedResponse } from "@/lib/auth-session";
import { sanitizeChatText, toPublicId } from "@/lib/community-chat";
import { publishCommunityEvent } from "@/lib/community-realtime";
import { ChatAttachment } from "@/lib/chat-attachments";

function getChannelQuery(id: string) {
  const orQuery: Array<Record<string, string | ObjectId>> = [{ id }, { slug: id }];

  if (ObjectId.isValid(id)) {
    orQuery.unshift({ _id: new ObjectId(id) });
  }

  return {
    $or: orQuery,
  };
}

export async function GET(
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
    const channel = await db.collection("communityChannels").findOne(getChannelQuery(id));

    if (!channel) {
      return NextResponse.json({ success: false, message: "Channel not found", details: {} }, { status: 404 });
    }

    const channelId = toPublicId(channel._id) || String(channel.id || "");
    const limit = Math.max(1, Math.min(Number(new URL(req.url).searchParams.get("limit") || 100), 200));
    const messages = await db.collection("communityMessages").find({ channelId }).sort({ createdAt: 1 }).limit(limit).toArray();

    return NextResponse.json({
      success: true,
      data: messages.map((message) => {
        const isOwn = String(message.author?.id) === String(currentUser.id);

        return {
          id: toPublicId(message._id),
          channelId: message.channelId,
          text: message.text,
          kind: message.kind || "message",
          author: isOwn
            ? { id: currentUser.id, username: currentUser.username, fullName: currentUser.fullName }
            : message.author,
          createdAt: message.createdAt,
          updatedAt: message.updatedAt,
          reactions: Array.isArray(message.reactions) ? message.reactions : [],
          attachments: Array.isArray(message.attachments) ? message.attachments : [],
          isOwn,
        };
      }),
      message: "Community messages fetched successfully",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch community messages";
    return NextResponse.json({ success: false, message, details: {} }, { status: 500 });
  }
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
    const text = sanitizeChatText(String(body.text || ""));
    const kind = body.kind === "announcement" ? "announcement" : "message";
    const attachments = Array.isArray(body.attachments) ? (body.attachments as ChatAttachment[]) : [];

    if (!text && !attachments.length) {
      return NextResponse.json({ success: false, message: "Message text or attachments are required", details: {} }, { status: 400 });
    }

    if (kind === "announcement" && !isPrivilegedUser(currentUser)) {
      return NextResponse.json({ success: false, message: "Only admins can post announcements", details: {} }, { status: 403 });
    }

    const db = await getDb();
    const channel = await db.collection("communityChannels").findOne(getChannelQuery(id));

    if (!channel) {
      return NextResponse.json({ success: false, message: "Channel not found", details: {} }, { status: 404 });
    }

    const channelId = toPublicId(channel._id) || String(channel.id || "");
    const now = new Date().toISOString();
    const payload = {
      channelId,
      text,
      kind,
      author: {
        id: currentUser.id,
        username: currentUser.username,
        fullName: currentUser.fullName,
      },
      createdAt: now,
      updatedAt: now,
      reactions: [],
      attachments,
    };

    const result = await db.collection("communityMessages").insertOne(payload);
    await db.collection("communityChannels").updateOne(
      { _id: channel._id },
      {
        $set: {
          updatedAt: now,
          lastMessageAt: now,
          lastMessageText: text,
        },
      }
    );

    const message = {
      id: result.insertedId.toHexString(),
      ...payload,
      isOwn: true,
    };

    publishCommunityEvent({
      type: "message.created",
      channelId,
      payload: message,
      occurredAt: now,
    });

    return NextResponse.json({ success: true, data: message, message: "Community message sent" }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to send community message";
    return NextResponse.json({ success: false, message, details: {} }, { status: 500 });
  }
}
