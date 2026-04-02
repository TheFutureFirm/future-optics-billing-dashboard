import { NextRequest, NextResponse } from "next/server";
import { getAdminSettings, updateAdminSettings } from "@/lib/api-client";

export async function GET() {
  try {
    const result = await getAdminSettings();
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch admin settings";
    if (msg.includes("Authentication failed") || msg.includes("Ekinpay credentials")) {
      return NextResponse.json({ success: true, data: {} });
    }
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const result = await updateAdminSettings(body);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update admin settings";
    if (msg.includes("Authentication failed") || msg.includes("Ekinpay credentials")) {
      return NextResponse.json({ success: true, data: {} });
    }
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}
