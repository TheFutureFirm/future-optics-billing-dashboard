import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getHydratedSessionUser, unauthorizedResponse } from "@/lib/auth-session";
import { channelSlugFromName, toPublicId } from "@/lib/community-chat";
import { publishCommunityEvent } from "@/lib/community-realtime";

export async function POST(req: NextRequest) {
  const currentUser = await getHydratedSessionUser(req);
  if (!currentUser) {
    return unauthorizedResponse();
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const description = String(body.description || "").trim();
    const topic = String(body.topic || "").trim();

    if (!name) {
      return NextResponse.json({ success: false, message: "Channel name is required", details: {} }, { status: 400 });
    }

    const slug = channelSlugFromName(name);
    if (!slug) {
      return NextResponse.json({ success: false, message: "Channel name is invalid", details: {} }, { status: 400 });
    }

    const db = await getDb();
    const existingChannel = await db.collection("communityChannels").findOne({ slug });
    if (existingChannel) {
      return NextResponse.json({ success: false, message: "A channel with that name already exists", details: {} }, { status: 409 });
    }

    const now = new Date().toISOString();
    const payload = {
      slug,
      name,
      description,
      topic,
      createdBy: {
        id: currentUser.id,
        username: currentUser.username,
        fullName: currentUser.fullName,
      },
      createdAt: now,
      updatedAt: now,
      lastMessageAt: now,
      lastMessageText: "",
    };

    const result = await db.collection("communityChannels").insertOne(payload);
    const channel = {
      id: result.insertedId.toHexString(),
      ...payload,
      messageCount: 0,
      onlineCount: 0,
    };

    publishCommunityEvent({
      type: "channel.created",
      channelId: channel.id,
      payload: channel,
      occurredAt: now,
    });

    return NextResponse.json({ success: true, data: channel, message: "Community channel created" }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create community channel";
    return NextResponse.json({ success: false, message, details: {} }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const currentUser = await getHydratedSessionUser(req);
  if (!currentUser) {
    return unauthorizedResponse();
  }

  try {
    const db = await getDb();
    const channels = await db.collection("communityChannels").find({}).sort({ lastMessageAt: -1, updatedAt: -1, createdAt: -1 }).toArray();

    return NextResponse.json({
      success: true,
      data: channels.map((channel) => ({
        id: toPublicId(channel._id),
        slug: channel.slug,
        name: channel.name,
        description: channel.description || "",
        topic: channel.topic || "",
        lastMessageText: channel.lastMessageText || "",
        lastMessageAt: channel.lastMessageAt || channel.updatedAt || channel.createdAt,
      })),
      message: "Community channels fetched successfully",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch community channels";
    return NextResponse.json({ success: false, message, details: {} }, { status: 500 });
  }
}
