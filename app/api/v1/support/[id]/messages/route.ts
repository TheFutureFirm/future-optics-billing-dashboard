import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { getHydratedSessionUser, isPrivilegedUser, unauthorizedResponse } from "@/lib/auth-session";
import { sanitizeChatText, toPublicId } from "@/lib/community-chat";
import { ChatAttachment } from "@/lib/chat-attachments";
import { publishSupportEvent } from "@/lib/support-realtime";

function threadQuery(id: string) {
  const orQuery: Array<Record<string, string | ObjectId>> = [{ id }];
  if (ObjectId.isValid(id)) {
    orQuery.unshift({ _id: new ObjectId(id) });
  }
  return { $or: orQuery };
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
    const thread = await db.collection("supportThreads").findOne(threadQuery(id));
    if (!thread) {
      return NextResponse.json({ success: false, message: "Support thread not found", details: {} }, { status: 404 });
    }

    const threadId = toPublicId(thread._id) || String(thread.id || id);
    const messages = await db.collection("supportMessages").find({ threadId }).sort({ createdAt: 1 }).limit(200).toArray();

    return NextResponse.json({
      success: true,
      data: messages.map((message) => {
        const isOwn = String(message.author?.id) === String(currentUser.id);

        return {
          id: toPublicId(message._id) || String(message.id || ""),
          threadId,
          from: message.from,
          text: message.text,
          attachments: Array.isArray(message.attachments) ? message.attachments : [],
          createdAt: message.createdAt,
          read: Boolean(message.read),
          author: isOwn
            ? { id: currentUser.id, username: currentUser.username, fullName: currentUser.fullName }
            : message.author,
          isOwn,
        };
      }),
      message: "Support messages fetched successfully",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch support messages";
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
    const attachments = Array.isArray(body.attachments) ? (body.attachments as ChatAttachment[]) : [];
    if (!text && !attachments.length) {
      return NextResponse.json({ success: false, message: "Message text or attachments are required", details: {} }, { status: 400 });
    }

    const db = await getDb();
    const thread = await db.collection("supportThreads").findOne(threadQuery(id));
    if (!thread) {
      return NextResponse.json({ success: false, message: "Support thread not found", details: {} }, { status: 404 });
    }

    const threadId = toPublicId(thread._id) || String(thread.id || id);
    const now = new Date().toISOString();
    const from = isPrivilegedUser(currentUser) ? "support" : "user";
    const payload = {
      threadId,
      from,
      text,
      attachments,
      createdAt: now,
      updatedAt: now,
      read: from === "support",
      author: {
        id: currentUser.id,
        username: currentUser.username,
        fullName: currentUser.fullName,
      },
    };

    const result = await db.collection("supportMessages").insertOne(payload);
    await db.collection("supportThreads").updateOne(
      { _id: thread._id },
      {
        $set: {
          updatedAt: now,
          preview: text || `${attachments.length} attachment${attachments.length === 1 ? "" : "s"}`,
          unread: from === "user" ? Number(thread.unread || 0) + 1 : 0,
        },
      }
    );

    const message = { id: result.insertedId.toHexString(), ...payload, isOwn: true };
    publishSupportEvent({
      type: "message.created",
      threadId,
      payload: message,
      occurredAt: now,
    });

    return NextResponse.json({ success: true, data: message, message: "Support message sent" }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to send support message";
    return NextResponse.json({ success: false, message, details: {} }, { status: 500 });
  }
}
