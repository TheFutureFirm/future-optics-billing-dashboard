import { NextResponse } from "next/server";
import { getStaff } from "@/lib/api-client";

export async function GET() {
  try {
    const result = await getStaff();
    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch staff";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
