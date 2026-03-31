import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { createPasswordResetToken } from "@/lib/password-reset";

export async function POST(req: NextRequest) {
  try {
    const { identifier } = await req.json();
    const normalizedIdentifier = String(identifier || "").trim().toLowerCase();

    if (!normalizedIdentifier) {
      return NextResponse.json(
        { success: false, message: "Email or username is required" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const user = await db.collection("users").findOne({
      $or: [{ email: normalizedIdentifier }, { username: normalizedIdentifier }],
    });

    if (!user) {
      return NextResponse.json({
        success: true,
        message: "If an account exists, password reset instructions are ready.",
      });
    }

    const { token, tokenHash } = createPasswordResetToken();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 60 * 60 * 1000);

    await db.collection("passwordResetRequests").updateMany(
      {
        userId: user._id.toString(),
        usedAt: { $exists: false },
      },
      {
        $set: {
          revokedAt: now.toISOString(),
        },
      }
    );

    await db.collection("passwordResetRequests").insertOne({
      userId: user._id.toString(),
      identifier: normalizedIdentifier,
      tokenHash,
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: "Password reset instructions are ready.",
      resetUrl:
        process.env.NODE_ENV === "production"
          ? undefined
          : `/reset-password?token=${token}`,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to start password reset";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
