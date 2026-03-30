import { NextRequest, NextResponse } from "next/server";
import { getHydratedSessionUser, unauthorizedResponse } from "@/lib/auth-session";
import { readAttachmentsFromFormData } from "@/lib/chat-attachments";

export async function POST(req: NextRequest) {
  const currentUser = await getHydratedSessionUser(req);
  if (!currentUser) {
    return unauthorizedResponse();
  }

  try {
    const formData = await req.formData();
    const attachments = await readAttachmentsFromFormData(formData);

    return NextResponse.json({
      success: true,
      data: attachments,
      message: attachments.length ? "Attachments uploaded" : "No attachments uploaded",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to upload attachments";
    return NextResponse.json({ success: false, message, details: {} }, { status: 400 });
  }
}
