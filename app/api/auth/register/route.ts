import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/mongodb";
import { applySessionCookie, buildSessionUser } from "@/lib/auth-session";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const username = String(body.username || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const fullName = String(body.fullName || username).trim();
    const location = String(body.location || "").trim();
    const installationNotes = String(body.installationNotes || "").trim();
    const selectedPackage = String(body.package || "standard").trim().toLowerCase();
    const paymentMethod = String(body.paymentMethod || "mpesa").trim().toLowerCase();
    const rawPaymentSetup =
      typeof body.paymentSetup === "object" && body.paymentSetup !== null
        ? body.paymentSetup
        : {};
    const googleSubject = String(body.googleSubject || "").trim();
    const avatarUrl = String(body.avatarUrl || "").trim();
    const authProvider = googleSubject ? "google" : "credentials";

    if (!username || !email || !location) {
      return NextResponse.json(
        { success: false, message: "Username, email, and installation address are required" },
        { status: 400 }
      );
    }

    if (!googleSubject && password.length < 8) {
      return NextResponse.json(
        { success: false, message: "Password must be at least 8 characters" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const existingUser = await db.collection("users").findOne({
      $or: [{ username }, { email }, ...(googleSubject ? [{ googleSubject }] : [])],
    });

    if (existingUser?.onboardingCompleted) {
      return NextResponse.json(
        { success: false, message: "An account with these details already exists" },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const passwordHash = googleSubject ? String(existingUser?.password || "") : await bcrypt.hash(password, 10);

    const profilePayload = {
      username,
      fullName,
      email,
      location,
      installationNotes,
      package: selectedPackage,
      paymentMethod,
      paymentSetup: rawPaymentSetup,
      phone: String(body.phone || existingUser?.phone || ""),
      role: String(existingUser?.role || "customer"),
      onboardingCompleted: true,
      onboardingCompletedAt: now,
      authProvider,
      googleSubject: googleSubject || String(existingUser?.googleSubject || ""),
      avatarUrl: avatarUrl || String(existingUser?.avatarUrl || ""),
      emailVerified: Boolean(googleSubject || existingUser?.emailVerified),
      updatedAt: now,
    };

    let userId = existingUser?._id?.toString();

    if (existingUser) {
      await db.collection("users").updateOne(
        { _id: existingUser._id },
        {
          $set: {
            ...profilePayload,
            password: passwordHash,
          },
        }
      );
    } else {
      const insertResult = await db.collection("users").insertOne({
        ...profilePayload,
        password: passwordHash,
        createdAt: now,
      });
      userId = insertResult.insertedId.toString();
    }

    const resolvedUser =
      existingUser ||
      (userId && ObjectId.isValid(userId)
        ? await db.collection("users").findOne({ _id: new ObjectId(userId) })
        : null);

    if (!userId) {
      throw new Error("Failed to create account");
    }

    await db.collection("profiles").updateOne(
      { userId },
      {
        $set: {
          userId,
          ...profilePayload,
        },
        $setOnInsert: {
          createdAt: now,
        },
      },
      { upsert: true }
    );

    const sessionUser = buildSessionUser({
      id: userId,
      username,
      fullName,
      email,
      phone: String(body.phone || resolvedUser?.phone || ""),
      role: String(existingUser?.role || "customer"),
    });

    const response = NextResponse.json({
      success: true,
      message: "Account created successfully",
      redirectTo: "/dashboard",
      user: sessionUser,
    });

    applySessionCookie(response, sessionUser, 30 * 24 * 60 * 60);
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Registration failed";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
