import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getHydratedSessionUser, unauthorizedResponse } from "@/lib/auth-session";
import { publishSupportEvent } from "@/lib/support-realtime";

export async function POST(req: NextRequest) {
  const currentUser = await getHydratedSessionUser(req);
  if (!currentUser) {
    return unauthorizedResponse();
  }

  try {
    const body = await req.json().catch(() => ({}));
    const threadId = typeof body.threadId === "string" ? body.threadId : undefined;
    const now = new Date().toISOString();
    const db = await getDb();

    await db.collection("supportPresence").updateOne(
      { userId: currentUser.id },
      {
        $set: {
          userId: currentUser.id,
          username: currentUser.username,
          fullName: currentUser.fullName,
          threadId,
          lastSeenAt: now,
          isTyping: false,
        },
      },
      { upsert: true }
    );

    publishSupportEvent({
      type: "presence.updated",
      threadId,
      payload: { userId: currentUser.id, threadId, lastSeenAt: now },
      occurredAt: now,
    });

    return NextResponse.json({ success: true, data: { threadId, lastSeenAt: now }, message: "Support presence updated" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update support presence";
    return NextResponse.json({ success: false, message, details: {} }, { status: 500 });
  }
}
