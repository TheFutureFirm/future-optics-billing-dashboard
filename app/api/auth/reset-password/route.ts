import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/mongodb";
import { hashPasswordResetToken } from "@/lib/password-reset";

export async function POST(req: NextRequest) {
  try {
    const { token, password } = await req.json();
    const normalizedToken = String(token || "").trim();
    const nextPassword = String(password || "");

    if (!normalizedToken || nextPassword.length < 8) {
      return NextResponse.json(
        { success: false, message: "A valid reset token and password are required" },
        { status: 400 }
      );
    }

    const nowIso = new Date().toISOString();
    const tokenHash = hashPasswordResetToken(normalizedToken);
    const db = await getDb();
    const resetRequest = await db.collection("passwordResetRequests").findOne({
      tokenHash,
      usedAt: { $exists: false },
      revokedAt: { $exists: false },
      expiresAt: { $gt: nowIso },
    });

    if (!resetRequest?.userId) {
      return NextResponse.json(
        { success: false, message: "This reset link is invalid or has expired" },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(nextPassword, 10);

    await db.collection("users").updateOne(
      { _id: ObjectId.isValid(resetRequest.userId) ? new ObjectId(resetRequest.userId) : resetRequest.userId },
      {
        $set: {
          password: passwordHash,
          updatedAt: nowIso,
        },
      }
    );

    await db.collection("passwordResetRequests").updateOne(
      { _id: resetRequest._id },
      {
        $set: {
          usedAt: nowIso,
        },
      }
    );

    return NextResponse.json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to reset password";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
