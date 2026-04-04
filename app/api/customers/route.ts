import { NextRequest, NextResponse } from "next/server";
import { getCustomers, createCustomer } from "@/lib/api-client";

/**
 * GET /api/customers
 * Query params: page, limit, search, status, service
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const proxyId = req.headers.get("x-proxy-company-id");
    const result = await getCustomers({
      page: Number(searchParams.get("page") || 1),
      limit: Number(searchParams.get("limit") || 50),
      search: searchParams.get("search") || undefined,
      status: searchParams.get("status") || undefined,
      service: searchParams.get("service") || undefined,
    }, proxyId || undefined);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch customers";
    if (msg.includes("Authentication failed") || msg.includes("Ekinpay credentials")) {
      return NextResponse.json({ success: true, data: [] });
    }
    console.error(`[GET /api/customers] Error: ${msg}`, err);
    return NextResponse.json(
      { success: false, message: msg, error: msg },
      { status: 500 }
    );
  }
}

/**
 * POST /api/customers
 * Body: { username, fullName, phone, packageId, service, password?, email?, address? }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { username, fullName, phone, packageId, service, password, email, address } = body;

    if (!username || !fullName || !phone || !packageId || !service) {
      return NextResponse.json(
        { success: false, message: "username, fullName, phone, packageId and service are required" },
        { status: 400 }
      );
    }

    const result = await createCustomer({ username, fullName, phone, packageId, service, password, email, address });
    return NextResponse.json(result, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create customer";
    if (msg.includes("Authentication failed") || msg.includes("Ekinpay credentials")) {
      return NextResponse.json({ success: true, data: [] });
    }
    const status = msg.includes("already exists") ? 409 : 500;
    return NextResponse.json({ success: false, message: msg }, { status });
  }
}
