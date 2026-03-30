import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export interface DashboardSessionUser {
  id: string;
  username: string;
  role?: string;
  fullName?: string;
  email?: string;
  phone?: string;
}

const ADMIN_ROLES = new Set(["admin", "superadmin", "manager", "support-admin"]);

export function getSessionUser(req: NextRequest): DashboardSessionUser | null {
  const rawSession = req.cookies.get("dashboard_session")?.value;
  if (!rawSession) {
    return null;
  }

  try {
    const parsed = JSON.parse(rawSession) as DashboardSessionUser;
    if (!parsed?.id || !parsed?.username) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function buildSessionUser(payload: Partial<DashboardSessionUser> & { id: string; username: string }) {
  return {
    id: String(payload.id),
    username: String(payload.username),
    role: payload.role || "",
    fullName: payload.fullName || payload.username,
    email: payload.email || "",
    phone: payload.phone || "",
  } satisfies DashboardSessionUser;
}

export async function getHydratedSessionUser(req: NextRequest): Promise<DashboardSessionUser | null> {
  const sessionUser = getSessionUser(req);
  if (!sessionUser) {
    return null;
  }

  try {
    const db = await getDb();
    const userQuery = ObjectId.isValid(sessionUser.id)
      ? { $or: [{ _id: new ObjectId(sessionUser.id) }, { username: sessionUser.username }] }
      : { username: sessionUser.username };

    const [user, profile] = await Promise.all([
      db.collection("users").findOne(userQuery),
      db.collection("profiles").findOne(
        {
          $or: [
            { userId: sessionUser.id },
            { username: sessionUser.username },
            ...(ObjectId.isValid(sessionUser.id) ? [{ userId: new ObjectId(sessionUser.id) }] : []),
          ],
        },
        { sort: { updatedAt: -1, createdAt: -1 } }
      ),
    ]);

    return buildSessionUser({
      id: user?._id?.toString() || sessionUser.id,
      username: String(profile?.username || user?.username || sessionUser.username),
      role: String(profile?.role || user?.role || sessionUser.role || ""),
      fullName: String(profile?.fullName || user?.fullName || sessionUser.fullName || sessionUser.username),
      email: String(profile?.email || user?.email || sessionUser.email || ""),
      phone: String(profile?.phone || user?.phone || sessionUser.phone || ""),
    });
  } catch {
    return buildSessionUser(sessionUser);
  }
}

export function applySessionCookie(response: NextResponse, user: DashboardSessionUser, maxAge?: number) {
  response.cookies.set("dashboard_session", JSON.stringify(buildSessionUser(user)), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    ...(typeof maxAge === "number" ? { maxAge } : {}),
    path: "/",
  });
}

export function unauthorizedResponse(message = "Unauthorized") {
  return NextResponse.json(
    { success: false, message, details: { code: "UNAUTHORIZED" } },
    { status: 401 }
  );
}

export function isPrivilegedUser(user: DashboardSessionUser | null | undefined) {
  return Boolean(user?.role && ADMIN_ROLES.has(String(user.role).toLowerCase()));
}
