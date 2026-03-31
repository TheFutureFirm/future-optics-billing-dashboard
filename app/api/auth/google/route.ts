import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { applySessionCookie, buildSessionUser } from "@/lib/auth-session";
import { createUsernameSeed, exchangeGoogleCodeForProfile } from "@/lib/google-auth";

export async function POST(req: NextRequest) {
  try {
    const { code, mode } = await req.json();

    if (!code || (mode !== "login" && mode !== "register")) {
      return NextResponse.json(
        { success: false, message: "A valid Google authorization request is required" },
        { status: 400 }
      );
    }

    const profile = await exchangeGoogleCodeForProfile(String(code));
    const db = await getDb();
    const user = await db.collection("users").findOne({
      $or: [{ googleSubject: profile.sub }, { email: profile.email }],
    });

    if (mode === "register") {
      if (user?.onboardingCompleted) {
        const sessionUser = buildSessionUser({
          id: user._id.toString(),
          username: user.username,
          role: user.role,
          fullName: user.fullName || profile.name,
          email: user.email || profile.email,
          phone: user.phone,
        });

        const response = NextResponse.json({
          success: true,
          action: "login",
          message: "This Google account already has an active workspace",
          redirectTo: "/dashboard",
          profile,
          user: sessionUser,
        });

        applySessionCookie(response, sessionUser, 30 * 24 * 60 * 60);
        return response;
      }

      return NextResponse.json({
        success: true,
        action: "prefill",
        profile: {
          ...profile,
          username: String(user?.username || createUsernameSeed(profile)),
        },
        existingUser: Boolean(user),
        requiresOnboarding: true,
      });
    }

    if (!user || !user.onboardingCompleted) {
      return NextResponse.json(
        {
          success: false,
          message: "Complete sign up to continue with Google",
          requiresOnboarding: true,
          redirectTo: "/register",
          profile: {
            ...profile,
            username: String(user?.username || createUsernameSeed(profile)),
          },
        },
        { status: 409 }
      );
    }

    if (user.googleSubject !== profile.sub || user.avatarUrl !== profile.picture) {
      await db.collection("users").updateOne(
        { _id: user._id },
        {
          $set: {
            googleSubject: profile.sub,
            authProvider: "google",
            avatarUrl: profile.picture || user.avatarUrl || "",
            emailVerified: profile.emailVerified,
            updatedAt: new Date().toISOString(),
          },
        }
      );
    }

    const sessionUser = buildSessionUser({
      id: user._id.toString(),
      username: user.username,
      role: user.role,
      fullName: user.fullName || profile.name,
      email: user.email || profile.email,
      phone: user.phone,
    });

    const response = NextResponse.json({
      success: true,
      action: "login",
      message: "Google authentication successful",
      redirectTo: "/dashboard",
      user: sessionUser,
    });

    applySessionCookie(response, sessionUser, 30 * 24 * 60 * 60);
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Google authentication failed";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
