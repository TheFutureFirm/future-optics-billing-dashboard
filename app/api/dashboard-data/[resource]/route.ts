import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getDashboardCollectionConfig } from "@/lib/dashboard-collections";
import {
  createExpense,
  createInvoice,
  createCompanyStaff,
  createRole,
  getAcsClients,
  getCompanyStaff,
  getExpenses,
  getInvoices,
  getReferrals,
  getRoles,
  getTransactions,
} from "@/lib/api-client";

function coerceFilterValue(value: string) {
  if (value === "true") return true;
  if (value === "false") return false;
  if (!Number.isNaN(Number(value)) && value.trim() !== "") return Number(value);
  return value;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string }> }
) {
  try {
    const { resource } = await params;
    const proxyId = req.headers.get("x-proxy-company-id") || undefined;

    if (resource === "expense-items") {
      return NextResponse.json(await getExpenses(proxyId));
    }

    if (resource === "invoice-items") {
      return NextResponse.json(await getInvoices(proxyId));
    }

    if (resource === "acs-devices") {
      return NextResponse.json(await getAcsClients(proxyId));
    }

    if (resource === "roles") {
      return NextResponse.json(await getRoles(proxyId));
    }

    if (resource === "system-users") {
      return NextResponse.json(await getCompanyStaff(proxyId));
    }

    if (resource === "referrals") {
      return NextResponse.json(await getReferrals("company", proxyId));
    }

    if (resource === "orders") {
      return NextResponse.json(await getTransactions("period", proxyId));
    }

    const config = getDashboardCollectionConfig(resource);

    if (!config) {
      return NextResponse.json({ success: false, message: "Unknown dashboard resource" }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const limit = Number(searchParams.get("limit") || 200);
    const query = Object.fromEntries(
      [...searchParams.entries()]
        .filter(([key, value]) => key !== "limit" && value !== "")
        .map(([key, value]) => [key, coerceFilterValue(value)])
    );

    const db = await getDb();
    const data = await db
      .collection(config.collection)
      .find(query)
      .sort(config.sort ?? { createdAt: -1 })
      .limit(Math.max(1, Math.min(limit, 500)))
      .toArray();

    return NextResponse.json({ success: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch dashboard data";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string }> }
) {
  try {
    const { resource } = await params;
    const body = await req.json();

    const proxyId = req.headers.get("x-proxy-company-id") || undefined;

    if (resource === "expense-items") {
      return NextResponse.json(await createExpense(body, proxyId), { status: 201 });
    }

    if (resource === "invoice-items") {
      return NextResponse.json(await createInvoice(body, proxyId), { status: 201 });
    }

    if (resource === "roles") {
      return NextResponse.json(await createRole(body, proxyId), { status: 201 });
    }

    if (resource === "system-users") {
      return NextResponse.json(await createCompanyStaff(body, proxyId), { status: 201 });
    }

    const config = getDashboardCollectionConfig(resource);

    if (!config) {
      return NextResponse.json({ success: false, message: "Unknown dashboard resource" }, { status: 404 });
    }

    const now = new Date().toISOString();
    const payload = {
      ...body,
      createdAt: body.createdAt ?? now,
      updatedAt: now,
    };

    const db = await getDb();
    const result = await db.collection(config.collection).insertOne(payload);
    const item = await db.collection(config.collection).findOne({ _id: result.insertedId });

    return NextResponse.json({ success: true, data: item }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create dashboard data";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
