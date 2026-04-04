import { NextRequest, NextResponse } from "next/server";
import { getReferrals } from "@/lib/api-client";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const scope = searchParams.get("scope") === "superadmin" ? "superadmin" : "company";
    const result = await getReferrals(scope);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch referrals";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
