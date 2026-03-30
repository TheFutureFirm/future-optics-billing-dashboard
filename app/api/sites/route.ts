import { NextResponse } from "next/server";
import { getSites } from "@/lib/api-client";

/**
 * GET /api/sites
 */
export async function GET() {
  try {
    const result = await getSites();
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch sites";
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}
