import { NextRequest, NextResponse } from "next/server";
import { createLead, getLeads } from "@/lib/api-client";

export async function GET() {
  try {
    const result = await getLeads();
    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch leads";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = await createLead(body);
    return NextResponse.json(result, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create lead";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
