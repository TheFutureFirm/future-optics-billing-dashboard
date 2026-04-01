import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import bcrypt from "bcryptjs";
import { applySessionCookie, buildSessionUser } from "@/lib/auth-session";

// Optional: If we still need to get a master Ekinpay token on login, we could do it here
// import { loginToEkinpay } from "@/lib/api-client";

/**
 * POST /api/auth/login
 * Body: { username: string, password: string, remember: boolean }
 * Authenticates against the local MongoDB users collection.
 */
export async function POST(req: NextRequest) {
  try {
    const { username, password, remember } = await req.json();
    if (!username || !password) {
      return NextResponse.json({ success: false, message: "Username and password are required" }, { status: 400 });
    }

    console.log("[LOGIN] Attempting login for username:", username);

    const db = await getDb();
    const user = await db.collection("users").findOne({
      $or: [{ username }, { email: username }]
    });

    if (!user) {
      console.error("[LOGIN] User not found:", username);
      return NextResponse.json({ success: false, message: "Invalid credentials" }, { status: 401 });
    }

    console.log("[LOGIN] User found:", user.username);

    if (typeof user.password !== "string" || !user.password) {
      return NextResponse.json(
        {
          success: false,
          message: user.googleSubject ? "Use Google sign-in for this account" : "Invalid credentials",
        },
        { status: 401 }
      );
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.error("[LOGIN] Password mismatch for user:", username);
      return NextResponse.json({ success: false, message: "Invalid credentials" }, { status: 401 });
    }

    console.log("[LOGIN] Login successful for:", username);

    // Set a session cookie for the browser
    const maxAge = remember ? 30 * 24 * 60 * 60 : 60 * 60; // 30 days or 1 hour

    // We can embed basic user info without the password footprint
    const sessionData = buildSessionUser({
      id: user._id.toString(),
      username: user.username,
      role: user.role,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
    });

    const res = NextResponse.json({ 
      success: true, 
      message: "Login successful",
      user: sessionData,
      redirectTo: sessionData.role === "superadmin" ? "/dashboard/admin" : "/dashboard",
    });

    applySessionCookie(res, sessionData, maxAge);

    return res;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Login failed";
    if (msg.includes("Authentication failed") || msg.includes("Ekinpay credentials")) {
      return NextResponse.json({ success: true, data: [] });
    }
    console.error("[LOGIN] Auth Error:", err);
    return NextResponse.json({ 
      success: false, 
      message: msg,
      error: process.env.NODE_ENV === "development" ? String(err) : undefined
    }, { status: 500 });
  }
}

/**
 * DELETE /api/auth/login (logout)
 */
export async function DELETE() {
  const res = NextResponse.json({ success: true, message: "Logged out" });
  res.cookies.delete("dashboard_session");
  // If we were using Ekinpay as well, we'd clear cache here too
  return res;
}
