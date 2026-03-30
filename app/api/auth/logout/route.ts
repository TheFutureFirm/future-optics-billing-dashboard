import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/auth/logout
 * Clears the dashboard session cookie
 */
export async function POST(req: NextRequest) {
  try {
    const res = NextResponse.json({ 
      success: true, 
      message: "Logout successful" 
    });

    // Clear the session cookie
    res.cookies.set("dashboard_session", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 0, // Immediately expire the cookie
    });

    return res;
  } catch (err) {
    console.error("Logout error:", err);
    return NextResponse.json(
      { success: false, message: "Logout failed" },
      { status: 500 }
    );
  }
}
