import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export async function GET() {
  try {
    const db = await getDb();
    const tickets = await db.collection("tickets")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ success: true, data: tickets });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch tickets";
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
    
    const db = await getDb();
    const result = await db.collection("tickets").insertOne({
      id: `TKT${Math.floor(Math.random() * 1000000)}`,
      status: "Assigned",
      createdAt: date,
      ...body
    });

    const newTicket = await db.collection("tickets").findOne({ _id: result.insertedId });
    return NextResponse.json({ success: true, data: newTicket }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create ticket";
    if (msg.includes("Authentication failed") || msg.includes("Ekinpay credentials")) {
      return NextResponse.json({ success: true, data: [] });
    }
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}
