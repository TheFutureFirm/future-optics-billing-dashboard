import { NextResponse } from "next/server";
import { deleteAdminSetting, getAdminSetting } from "@/lib/api-client";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ key: string }> }
) {
  try {
    const { key } = await params;
    const result = await getAdminSetting(key);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch setting";
    if (msg.includes("Authentication failed") || msg.includes("Ekinpay credentials")) {
      return NextResponse.json({ success: true, data: {} });
    }
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ key: string }> }
) {
  try {
    const { key } = await params;
    const result = await deleteAdminSetting(key);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to delete setting";
    if (msg.includes("Authentication failed") || msg.includes("Ekinpay credentials")) {
      return NextResponse.json({ success: true, data: [] });
    }
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}
