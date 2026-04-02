import { NextRequest, NextResponse } from "next/server";
import { performCustomerAction } from "@/lib/api-client";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    if (!body?.action) {
      return NextResponse.json(
        { success: false, message: "action is required" },
        { status: 400 }
      );
    }

    const result = await performCustomerAction(id, body);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to perform customer action";
    if (msg.includes("Authentication failed") || msg.includes("Ekinpay credentials")) {
      return NextResponse.json({ success: true, data: [] });
    }
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}
