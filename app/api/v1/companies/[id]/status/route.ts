import { NextRequest, NextResponse } from "next/server";
import { updateCompanyStatus } from "@/lib/api-client";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const result = await updateCompanyStatus(id, body);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update company status";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
