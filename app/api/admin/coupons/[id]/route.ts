import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

interface Coupon {
  _id?: string;
  id: string;
  code: string;
  name: string;
  description: string;
  type: "percent" | "fixed";
  value: number;
  appliesTo: string[];
  status: "active" | "scheduled" | "expired" | "archived";
  redemptions: number;
  maxRedemptions: number;
  startDate: string;
  endDate: string;
  stackable: boolean;
  firstOrderOnly: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * GET /api/admin/coupons/[id]
 * Fetch a single coupon by ID
 */
export async function GET(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;
    const db = await getDb();
    const collection = db.collection<Coupon>("coupons");

    const coupon = await collection.findOne({ id });

    if (!coupon) {
      return NextResponse.json(
        { success: false, message: "Coupon not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: coupon,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch coupon";
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/coupons/[id]
 * Delete a coupon
 */
export async function DELETE(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;
    const db = await getDb();
    const collection = db.collection<Coupon>("coupons");

    const result = await collection.deleteOne({ id });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, message: "Coupon not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Coupon deleted successfully",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete coupon";
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
