import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import bcrypt from "bcryptjs";

/**
 * POST /api/setup/init
 * One-time setup endpoint to create initial admin user
 * Protected by environment variable for security
 */
export async function POST(req: NextRequest) {
  try {
    // Check for setup token in header
    const setupToken = req.headers.get("x-setup-token");
    const expectedToken = process.env.SETUP_TOKEN || "change-me-in-production";

    if (setupToken !== expectedToken) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const db = await getDb();
    const users = db.collection("users");

    // Check if admin user already exists
    const existingAdmin = await users.findOne({ username: "developer" });
    if (existingAdmin) {
      return NextResponse.json(
        { success: false, message: "Admin user already exists" },
        { status: 400 }
      );
    }

    // Delete all existing users first (optional)
    await users.deleteMany({});

    // Create admin user
    const hashedPassword = await bcrypt.hash("admin123", 10);
    await users.insertOne({
      username: "developer",
      email: "thefutureoptics@gmail.com",
      password: hashedPassword,
      role: "admin",
      fullName: "Admin User",
      createdAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      message: "Admin user 'developer' created successfully with password 'admin123'",
    });
  } catch (err) {
    console.error("Setup error:", err);
    return NextResponse.json(
      { success: false, message: "Setup failed", error: String(err) },
      { status: 500 }
    );
  }
}
