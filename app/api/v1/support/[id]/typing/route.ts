import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getHydratedSessionUser, unauthorizedResponse } from "@/lib/auth-session";
import { publishSupportEvent } from "@/lib/support-realtime";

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

    await db.collection("supportPresence").updateOne(
      { userId: currentUser.id },
      {
        $set: {
          userId: currentUser.id,
          username: currentUser.username,
          fullName: currentUser.fullName,
          threadId: id,
          isTyping,
          lastSeenAt: now,
        },
      },
      { upsert: true }
    );

    publishSupportEvent({
      type: "typing.updated",
      threadId: id,
      payload: {
        userId: currentUser.id,
        username: currentUser.username,
        fullName: currentUser.fullName,
        isTyping,
      },
      occurredAt: now,
    });

    return NextResponse.json({ success: true, data: { threadId: id, isTyping, updatedAt: now }, message: "Typing state updated" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update support typing state";
    return NextResponse.json({ success: false, message, details: {} }, { status: 500 });
  }
}
