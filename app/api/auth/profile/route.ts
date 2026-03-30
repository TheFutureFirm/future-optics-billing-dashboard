import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { applySessionCookie, buildSessionUser, getHydratedSessionUser, unauthorizedResponse } from "@/lib/auth-session";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest) {
  const currentUser = await getHydratedSessionUser(req);
  if (!currentUser) {
    return unauthorizedResponse();
  }

  try {
    const body = await req.json();
    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const role = String(body.role || currentUser.role || "").trim();

    if (!fullName) {
      return NextResponse.json(
        { success: false, message: "Full name is required", details: {} },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const db = await getDb();
    const userFilter = ObjectId.isValid(currentUser.id)
      ? { _id: new ObjectId(currentUser.id) }
      : { username: currentUser.username };

    await db.collection("users").updateOne(
      userFilter,
      {
        $set: {
          fullName,
          email,
          phone,
          role,
          updatedAt: now,
        },
        $setOnInsert: {
          username: currentUser.username,
          createdAt: now,
        },
      },
      { upsert: true }
    );

    await db.collection("profiles").updateOne(
      { userId: currentUser.id },
      {
        $set: {
          userId: currentUser.id,
          username: currentUser.username,
          fullName,
          email,
          phone,
          role,
          updatedAt: now,
        },
        $setOnInsert: {
          createdAt: now,
        },
      },
      { upsert: true }
    );

    const updatedUser = buildSessionUser({
      id: currentUser.id,
      username: currentUser.username,
      fullName,
      email,
      phone,
      role,
    });

    const response = NextResponse.json({
      success: true,
      data: updatedUser,
      message: "Profile updated successfully",
    });

    applySessionCookie(response, updatedUser);
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update profile";
    return NextResponse.json({ success: false, message, details: {} }, { status: 500 });
  }
}
