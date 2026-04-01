import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-session";

const ADMIN_ROLES = new Set(["superadmin"]);

/**
 * Check if the current request has a valid super admin session.
 * Returns the session user if authorized, or a 401/403 response if not.
 */
export function requireSuperAdmin(req: NextRequest) {
  const user = getSessionUser(req);

  if (!user) {
    return {
      authorized: false as const,
      response: NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      ),
    };
  }

  if (!ADMIN_ROLES.has(String(user.role).toLowerCase())) {
    return {
      authorized: false as const,
      response: NextResponse.json(
        { success: false, message: "Insufficient permissions" },
        { status: 403 }
      ),
    };
  }

  return { authorized: true as const, user };
}
