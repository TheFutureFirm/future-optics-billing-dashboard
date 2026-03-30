import { NextRequest } from "next/server";
import { getHydratedSessionUser } from "@/lib/auth-session";
import { subscribeCommunityEvents } from "@/lib/community-realtime";

export const dynamic = "force-dynamic";

function encodeSseChunk(event: string, data: unknown) {
  const encoder = new TextEncoder();
  return encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

export async function GET(req: NextRequest) {
  const currentUser = await getHydratedSessionUser(req);
  if (!currentUser) {
    return new Response(
      JSON.stringify({ success: false, message: "Unauthorized", details: { code: "UNAUTHORIZED" } }),
      {
        status: 401,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  const { searchParams } = new URL(req.url);
  const channelId = searchParams.get("channelId") || undefined;

  let cleanup = () => {};

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(
        encodeSseChunk("ready", {
          success: true,
          data: {
            userId: currentUser.id,
            channelId,
            connectedAt: new Date().toISOString(),
          },
          message: "Community event stream connected",
        })
      );

      const unsubscribe = subscribeCommunityEvents((event) => {
        if (
          channelId &&
          event.channelId &&
          event.channelId !== channelId &&
          event.type !== "presence.updated" &&
          event.type !== "channel.created"
        ) {
          return;
        }

        controller.enqueue(
          encodeSseChunk(event.type, {
            success: true,
            data: event,
            message: event.type,
          })
        );
      });

      const heartbeat = setInterval(() => {
        controller.enqueue(
          encodeSseChunk("ping", {
            success: true,
            data: { timestamp: new Date().toISOString() },
            message: "heartbeat",
          })
        );
      }, 15000);

      cleanup = () => {
        clearInterval(heartbeat);
        unsubscribe();
      };

      req.signal.addEventListener("abort", () => {
        cleanup();
        controller.close();
      });
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
