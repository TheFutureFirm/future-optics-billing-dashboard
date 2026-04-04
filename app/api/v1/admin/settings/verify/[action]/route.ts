import { NextRequest, NextResponse } from "next/server";

export async function POST(
  _: NextRequest,
  { params }: { params: Promise<{ action: string }> }
) {
  const { action } = await params;

  return NextResponse.json(
    {
      success: false,
      message: `Verification for ${action} is not exposed by the current Ekinpay API surface`,
    },
    { status: 501 }
  );
}
