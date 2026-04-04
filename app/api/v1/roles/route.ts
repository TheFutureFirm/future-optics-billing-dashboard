import { NextRequest, NextResponse } from "next/server";
import { createRole, getRoles } from "@/lib/api-client";

export async function GET() {
  try {
    const result = await getRoles();
    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch roles";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = await createRole(body);
    return NextResponse.json(result, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create role";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
