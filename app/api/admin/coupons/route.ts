import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export interface Coupon {
  _id?: ObjectId;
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
 * GET /api/admin/coupons
 * Fetch all coupons with optional filtering
 */
export async function GET(req: NextRequest) {
  try {
    const db = await getDb();
    const collection = db.collection<Coupon>("coupons");

    // Get query parameters for filtering
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const query: Record<string, unknown> = {};
    if (status && status !== "all") {
      query.status = status;
    }

    const coupons = await collection.find(query).sort({ createdAt: -1 }).toArray();

    return NextResponse.json({
      success: true,
      data: coupons.map((coupon) => ({
        ...coupon,
        _id: coupon._id?.toString(),
      })),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch coupons";
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/coupons
 * Create a new coupon
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Coupon;
    const db = await getDb();
    const collection = db.collection<Coupon>("coupons");

    // Validate required fields
    if (!body.code?.trim() || !body.name?.trim()) {
      return NextResponse.json(
        { success: false, message: "Code and name are required" },
        { status: 400 }
      );
    }

    // Check if code already exists
    const existing = await collection.findOne({ code: body.code.toUpperCase() });
    if (existing) {
      return NextResponse.json(
        { success: false, message: "Coupon code already exists" },
        { status: 409 }
      );
    }

    const coupon: Coupon = {
      ...body,
      code: body.code.toUpperCase(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await collection.insertOne(coupon);

    return NextResponse.json(
      {
        success: true,
        data: { ...coupon, _id: result.insertedId },
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create coupon";
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/coupons
 * Update an existing coupon
 */
export async function PUT(req: NextRequest) {
  try {
    const body = (await req.json()) as Coupon;
    const db = await getDb();
    const collection = db.collection<Coupon>("coupons");

    if (!body.id) {
      return NextResponse.json(
        { success: false, message: "Coupon ID is required" },
        { status: 400 }
      );
    }

    const updateData = {
      ...body,
      code: body.code?.toUpperCase(),
      updatedAt: new Date(),
    };

    delete (updateData as Partial<Coupon>)._id;

    const result = await collection.findOneAndUpdate(
      { id: body.id },
      { $set: updateData },
      { returnDocument: "after" }
    );

    if (!result || !result.value) {
      return NextResponse.json(
        { success: false, message: "Coupon not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result.value,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update coupon";
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
