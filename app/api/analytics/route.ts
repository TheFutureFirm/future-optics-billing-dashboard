import { NextResponse } from "next/server";
import { getAnalytics } from "@/lib/api-client";

/**
 * GET /api/analytics
 * Returns dashboard stats: total/active/expired/online customers, revenue
 */
export async function GET() {
  try {
    console.log("[GET /api/analytics] Fetching analytics data...");
    const result = await getAnalytics();
    console.log("[GET /api/analytics] Success", result);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch analytics";
    if (msg.includes("Authentication failed") || msg.includes("Ekinpay credentials")) {
      return NextResponse.json({ success: true, data: [] });
    }
    console.error(`[GET /api/analytics] Error: ${msg}`, err);
    return NextResponse.json(
      { success: false, message: msg, error: msg },
      { status: 500 }
    );
  }
}
