import { NextRequest, NextResponse } from "next/server";
import { getHydratedSessionUser, unauthorizedResponse } from "@/lib/auth-session";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const currentUser = await getHydratedSessionUser(req);
  if (!currentUser) {
    return unauthorizedResponse();
  }

  return NextResponse.json({
    success: true,
    data: currentUser,
    message: "Authenticated user loaded successfully",
  });
}
