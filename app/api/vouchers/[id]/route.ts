import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = await getDb();
    // Support matching by string id (VCH123) or ObjectId
    const voucher = await db.collection("vouchers").findOne({
      $or: [
        { id },
        ...(ObjectId.isValid(id) ? [{ _id: new ObjectId(id) }] : [])
      ]
    });
    
    if (!voucher) {
      return NextResponse.json({ success: false, message: "Voucher not found or Expired" }, { status: 404 });
    }
    
    return NextResponse.json({ success: true, data: voucher });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to fetch voucher";
    if (msg.includes("Authentication failed") || msg.includes("Ekinpay credentials")) {
      return NextResponse.json({ success: true, data: [] });
    }
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = await getDb();
    await db.collection("vouchers").deleteOne({
      $or: [
        { id },
        ...(ObjectId.isValid(id) ? [{ _id: new ObjectId(id) }] : [])
      ]
    });
    return NextResponse.json({ success: true, message: "Deleted" });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to delete voucher, try again later!";
    if (msg.includes("Authentication failed") || msg.includes("Ekinpay credentials")) {
      return NextResponse.json({ success: true, data: [] });
    }
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const db = await getDb();

    if (!body.removeCodeId) {
      return NextResponse.json({ success: false, message: "removeCodeId is required" }, { status: 400 });
    }

    await db.collection("vouchers").updateOne(
      {
        $or: [
          { id },
          ...(ObjectId.isValid(id) ? [{ _id: new ObjectId(id) }] : [])
        ]
      },
      {
        $pull: {
          codes: { id: body.removeCodeId }
        } as any
      }
    );

    return NextResponse.json({ success: true, message: "Voucher code removed" });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update voucher";
    if (msg.includes("Authentication failed") || msg.includes("Ekinpay credentials")) {
      return NextResponse.json({ success: true, data: [] });
    }
    return NextResponse.json({ success: false, message: msg }, { status: 500 });
  }
}
