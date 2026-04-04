import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getHydratedSessionUser, unauthorizedResponse } from "@/lib/auth-session";
import { toPublicId } from "@/lib/community-chat";
import { publishSupportEvent } from "@/lib/support-realtime";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const currentUser = await getHydratedSessionUser(req);
  if (!currentUser) {
    return unauthorizedResponse();
  }

  try {
    const db = await getDb();
    const { searchParams } = new URL(req.url);
    const requestedThreadId = searchParams.get("threadId");

    const rawThreads = await db
      .collection("supportThreads")
      .find({})
      .sort({ updatedAt: -1, createdAt: -1 })
      .limit(100)
      .toArray();

    const threads = rawThreads.map((thread) => ({
      id: toPublicId(thread._id) || String(thread.id || ""),
      subject: thread.subject,
      preview: thread.preview || "",
      unread: Number(thread.unread || 0),
      status: thread.status || "open",
      priority: thread.priority || "medium",
      companyName: thread.createdBy?.fullName ? `${thread.createdBy.fullName}'s Company` : "Unknown",
      updatedAt: thread.updatedAt || thread.createdAt,
      createdAt: thread.createdAt,
      createdBy: thread.createdBy,
    }));

    const activeThreadId =
      requestedThreadId && threads.some((thread) => thread.id === requestedThreadId)
        ? requestedThreadId
        : threads[0]?.id || null;

    const rawMessages = activeThreadId
      ? await db
          .collection("supportMessages")
          .find({ threadId: activeThreadId })
          .sort({ createdAt: 1 })
          .limit(200)
          .toArray()
      : [];

    return NextResponse.json({
      success: true,
      data: {
        currentUser,
        canReplyAsSupport: true,
        activeThreadId,
        threads,
        messages: rawMessages.map((message: any) => {
          const isOwn = String(message.author?.id) === String(currentUser.id);
          return {
            id: message._id ? toPublicId(message._id) : message.id,
            threadId: message.threadId,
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
      },
      message: "Support chat loaded successfully",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load support chat";
    return NextResponse.json({ success: false, message, details: {} }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const currentUser = await getHydratedSessionUser(req);
  if (!currentUser) {
    return unauthorizedResponse();
  }

  try {
    const body = await req.json().catch(() => ({}));
    const subject = String(body.subject || "Quick Support Chat").trim().slice(0, 120) || "Quick Support Chat";
    const now = new Date().toISOString();
    const payload = {
      subject,
      preview: "",
      unread: 0,
      status: "open",
      createdBy: {
        id: currentUser.id,
        username: currentUser.username,
        fullName: currentUser.fullName,
      },
      createdAt: now,
      updatedAt: now,
    };

    const db = await getDb();
    const result = await db.collection("supportThreads").insertOne(payload);
    const thread = { id: result.insertedId.toHexString(), ...payload };

    publishSupportEvent({
      type: "thread.created",
      threadId: thread.id,
      payload: thread,
      occurredAt: now,
    });

    return NextResponse.json(
      {
        success: true,
        data: thread,
        message: "Support thread created",
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create support thread";
    return NextResponse.json({ success: false, message, details: {} }, { status: 500 });
  }
}
