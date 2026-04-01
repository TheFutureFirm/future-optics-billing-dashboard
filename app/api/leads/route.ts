import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export async function GET() {
  try {
    const db = await getDb();
    const leads = await db.collection("leads")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ success: true, data: leads });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch leads";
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
    const result = await db.collection("leads").insertOne({
      id: `LEA${Math.floor(Math.random() * 10000)}`,
      status: "Pending",
      createdAt: date,
      createdBy: "Admin", // Should be from session ideally
      createdOn: new Date().toLocaleDateString(),
      ...body
    });

    const newLead = await db.collection("leads").findOne({ _id: result.insertedId });
    return NextResponse.json({ success: true, data: newLead }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create lead";
    if (msg.includes("Authentication failed") || msg.includes("Ekinpay credentials")) {
      return NextResponse.json({ success: true, data: [] });
    }
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}
