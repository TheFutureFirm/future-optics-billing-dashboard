import { NextResponse } from "next/server";
import { getSystemTransactions } from "@/lib/api-client";

export async function GET() {
  try {
    const result = await getSystemTransactions();
    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch system transactions";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
