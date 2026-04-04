import { NextResponse } from "next/server";
import { impersonateCompany } from "@/lib/api-client";

export async function POST(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const result = await impersonateCompany(id);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to impersonate company";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
