import { NextRequest, NextResponse } from "next/server";
import { getTransactions } from "@/lib/api-client";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const view = searchParams.get("view") === "daily" ? "daily" : "period";
    const proxyId = req.headers.get("x-proxy-company-id");
    const result = await getTransactions(view, proxyId || undefined);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch transactions";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
