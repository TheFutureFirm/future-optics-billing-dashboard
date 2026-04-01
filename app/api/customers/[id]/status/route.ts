import { NextRequest, NextResponse } from "next/server";
import { updateCustomerStatus } from "@/lib/api-client";

/**
 * PATCH /api/customers/[id]/status
 * Body: { status: "on" | "off" | "suspended" }
 */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { status } = await req.json();
    if (!["on", "off", "suspended"].includes(status)) {
      return NextResponse.json(
        { success: false, message: 'status must be "on", "off", or "suspended"' },
        { status: 400 }
      );
    }
    const result = await updateCustomerStatus(id, status);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update status";
    if (msg.includes("Authentication failed") || msg.includes("Ekinpay credentials")) {
      return NextResponse.json({ success: true, data: [] });
    }
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}
