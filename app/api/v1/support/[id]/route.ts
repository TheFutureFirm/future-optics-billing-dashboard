import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { getHydratedSessionUser, unauthorizedResponse } from "@/lib/auth-session";
import { toPublicId } from "@/lib/community-chat";
import { publishSupportEvent } from "@/lib/support-realtime";

function threadQuery(id: string) {
  const orQuery: Array<Record<string, string | ObjectId>> = [{ id }];
  if (ObjectId.isValid(id)) {
    orQuery.unshift({ _id: new ObjectId(id) });
  }
  return { $or: orQuery };
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const currentUser = await getHydratedSessionUser(req);
  if (!currentUser) {
    return unauthorizedResponse();
  }

  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const status = String(body.status || "resolved").toLowerCase();

    const db = await getDb();
    const thread = await db.collection("supportThreads").findOne(threadQuery(id));
    if (!thread) {
      return NextResponse.json(
        { success: false, message: "Support thread not found", details: {} },
        { status: 404 }
      );
    }

    const now = new Date().toISOString();
    await db.collection("supportThreads").updateOne(
      { _id: thread._id },
      {
        $set: {
          status,
          updatedAt: now,
          resolvedAt: status === "resolved" ? now : null,
          resolvedBy: status === "resolved"
            ? { id: currentUser.id, username: currentUser.username, fullName: currentUser.fullName }
            : null,
        },
      }
    );

    const threadId = toPublicId(thread._id) || String(thread.id || id);
    publishSupportEvent({
      type: "thread.updated",
      threadId,
      payload: { status, resolvedAt: now },
      occurredAt: now,
    });

    return NextResponse.json({
      success: true,
      data: { id: threadId, status },
      message: `Ticket ${status === "resolved" ? "resolved" : "updated"} successfully`,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update support ticket";
    return NextResponse.json({ success: false, message, details: {} }, { status: 500 });
  }
}
