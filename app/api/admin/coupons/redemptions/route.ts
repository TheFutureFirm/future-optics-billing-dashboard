import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export interface CouponRedemption {
  _id?: string;
  id: string;
  code: string;
  companyName: string;
  orderId: string;
  planName: string;
  discountAmount: number;
  redeemedAt: string;
  createdAt?: Date;
}

/**
 * GET /api/admin/coupons/redemptions
 * Fetch coupon redemptions
 */
export async function GET(req: NextRequest) {
  try {
    const db = await getDb();
    const collection = db.collection<CouponRedemption>("coupon_redemptions");

    // Get query parameters for filtering
    const { searchParams } = new URL(req.url);
    const limit = Math.min(parseInt(searchParams.get("limit") || "50"), 100);
    const skip = parseInt(searchParams.get("skip") || "0");
    const code = searchParams.get("code");

    const query: Record<string, unknown> = {};
    if (code) {
      query.code = code.toUpperCase();
    }

    const redemptions = await collection
      .find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .toArray();

    const total = await collection.countDocuments(query);

    return NextResponse.json({
      success: true,
      data: redemptions,
      meta: {
        total,
        limit,
        skip,
        hasMore: skip + limit < total,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch redemptions";
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/coupons/redemptions
 * Record a coupon redemption
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as CouponRedemption;
    const db = await getDb();
    const collection = db.collection<CouponRedemption>("coupon_redemptions");

    // Validate required fields
    if (!body.code?.trim() || !body.orderId?.trim()) {
      return NextResponse.json(
        { success: false, message: "Code and orderId are required" },
        { status: 400 }
      );
    }

    const redemption: CouponRedemption = {
      ...body,
      code: body.code.toUpperCase(),
      createdAt: new Date(),
    };

    const result = await collection.insertOne(redemption);

    // Update coupon redemption count
    const couponsCollection = db.collection("coupons");
    await couponsCollection.updateOne(
      { code: body.code.toUpperCase() },
      { $inc: { redemptions: 1 } }
    );

    return NextResponse.json(
      {
        success: true,
        data: { ...redemption, _id: result.insertedId },
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create redemption";
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
