import { NextResponse } from "next/server";
import { getPackages } from "@/lib/api-client";

/**
 * GET /api/packages
 */
export async function GET(req: Request) {
  try {
    const proxyId = req.headers.get("x-proxy-company-id");
    const result = await getPackages(proxyId || undefined);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch packages";
    if (msg.includes("Authentication failed") || msg.includes("Ekinpay credentials")) {
      return NextResponse.json({ success: true, data: [] });
    }
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}
