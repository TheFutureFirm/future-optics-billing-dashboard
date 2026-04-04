import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { getDashboardCollectionConfig } from "@/lib/dashboard-collections";
import { deleteRole, getRole, updateRole } from "@/lib/api-client";

function getIdQuery(id: string) {
  return {
    $or: [
      { id },
      ...(ObjectId.isValid(id) ? [{ _id: new ObjectId(id) }] : []),
    ],
  };
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string; id: string }> }
) {
  try {
    const { resource, id } = await params;
    if (resource === "roles") {
      return NextResponse.json(await getRole(id));
    }

    const config = getDashboardCollectionConfig(resource);

    if (!config) {
      return NextResponse.json({ success: false, message: "Unknown dashboard resource" }, { status: 404 });
    }

    const db = await getDb();
    const item = await db.collection(config.collection).findOne(getIdQuery(id));

    if (!item) {
      return NextResponse.json({ success: false, message: "Item not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: item });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch dashboard item";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string; id: string }> }
) {
  try {
    const { resource, id } = await params;
    if (resource === "roles") {
      const body = await req.json();
      return NextResponse.json(await updateRole(id, body));
    }

    const config = getDashboardCollectionConfig(resource);

    if (!config) {
      return NextResponse.json({ success: false, message: "Unknown dashboard resource" }, { status: 404 });
    }

    const body = await req.json();
    const db = await getDb();
    await db.collection(config.collection).updateOne(getIdQuery(id), {
      $set: {
        ...body,
        updatedAt: new Date().toISOString(),
      },
    });

    const item = await db.collection(config.collection).findOne(getIdQuery(id));
    return NextResponse.json({ success: true, data: item });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update dashboard item";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string; id: string }> }
) {
  try {
    const { resource, id } = await params;
    if (resource === "roles") {
      return NextResponse.json(await deleteRole(id));
    }

    const config = getDashboardCollectionConfig(resource);

    if (!config) {
      return NextResponse.json({ success: false, message: "Unknown dashboard resource" }, { status: 404 });
    }

    const db = await getDb();
    await db.collection(config.collection).deleteOne(getIdQuery(id));
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete dashboard item";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
