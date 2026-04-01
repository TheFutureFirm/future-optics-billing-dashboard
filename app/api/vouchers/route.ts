import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export async function GET() {
  try {
    const db = await getDb();
    const vouchers = await db.collection("vouchers")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ success: true, data: vouchers });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch vouchers";
    if (msg.includes("Authentication failed") || msg.includes("Ekinpay credentials")) {
      return NextResponse.json({ success: true, data: [] });
    }
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const date = new Date().toISOString();
    const totalVouchers = Number(body.totalVouchers || 0);
    const codes = Array.from({ length: totalVouchers }).map((_, index) => ({
      id: `${Date.now()}-${index + 1}`,
      code: Math.random().toString(36).slice(2, 8).toUpperCase(),
      status: "Unused",
      usedBy: null,
      createdAt: date,
    }));
    
    const db = await getDb();
    const result = await db.collection("vouchers").insertOne({
      id: `VCH${Math.floor(Math.random() * 10000)}`,
      status: "Active",
      createdAt: date,
      createdBy: "Admin",
      generateDate: new Date().toLocaleDateString(),
      codes,
      ...body
    });

    const newVoucher = await db.collection("vouchers").findOne({ _id: result.insertedId });
    return NextResponse.json({ success: true, data: newVoucher }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create voucher";
    if (msg.includes("Authentication failed") || msg.includes("Ekinpay credentials")) {
      return NextResponse.json({ success: true, data: [] });
    }
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}
