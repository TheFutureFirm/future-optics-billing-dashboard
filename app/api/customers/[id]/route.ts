import { NextRequest, NextResponse } from "next/server";
import { getCustomer, updateCustomer, deleteCustomer } from "@/lib/api-client";

/**
 * GET /api/customers/[id]
 */
export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const result = await getCustomer(id);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Customer not found";
    return NextResponse.json({ success: false, message: msg }, { status: 404 });
  }
}

/**
 * PUT /api/customers/[id]
 */
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const result = await updateCustomer(id, body);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update customer";
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}

/**
 * DELETE /api/customers/[id]
 */
export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const result = await deleteCustomer(id);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to delete customer";
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}
