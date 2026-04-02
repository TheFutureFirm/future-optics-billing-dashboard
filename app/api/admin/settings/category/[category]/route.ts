import { NextResponse } from "next/server";
import { getAdminSettingsCategory } from "@/lib/api-client";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ category: string }> }
) {
  try {
    const { category } = await params;
    const result = await getAdminSettingsCategory(category);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch settings category";
    if (msg.includes("Authentication failed") || msg.includes("Ekinpay credentials")) {
      return NextResponse.json({ success: true, data: {} });
    }
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}
