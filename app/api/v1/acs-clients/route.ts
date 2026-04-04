import { NextResponse } from "next/server";
import { getAcsClients } from "@/lib/api-client";

export async function GET() {
  try {
    const result = await getAcsClients();
    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch ACS clients";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
