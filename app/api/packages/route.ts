import { NextResponse } from "next/server";
import { getPackages } from "@/lib/api-client";

/**
 * GET /api/packages
 */
export async function GET() {
  try {
    const result = await getPackages();
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch packages";
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}
