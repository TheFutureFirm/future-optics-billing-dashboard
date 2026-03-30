import { NextRequest } from "next/server";
import { getHydratedSessionUser } from "@/lib/auth-session";
import { subscribeSupportEvents } from "@/lib/support-realtime";

export const dynamic = "force-dynamic";

function encodeSseChunk(event: string, data: unknown) {
  const encoder = new TextEncoder();
  return encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

export async function GET(req: NextRequest) {
  const currentUser = await getHydratedSessionUser(req);
  if (!currentUser) {
    return new Response(JSON.stringify({ success: false, message: "Unauthorized", details: { code: "UNAUTHORIZED" } }), { status: 401, headers: { "Content-Type": "application/json" } });
  }

  const { searchParams } = new URL(req.url);
  const threadId = searchParams.get("threadId") || undefined;
  let cleanup = () => {};

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encodeSseChunk("ready", { success: true, data: { userId: currentUser.id, threadId, connectedAt: new Date().toISOString() }, message: "Support stream connected" }));

      const unsubscribe = subscribeSupportEvents((event) => {
        if (threadId && event.threadId && event.threadId !== threadId && event.type !== "thread.created" && event.type !== "presence.updated") {
          return;
        }

        controller.enqueue(encodeSseChunk(event.type, { success: true, data: event, message: event.type }));
      });

      const heartbeat = setInterval(() => {
        controller.enqueue(encodeSseChunk("ping", { success: true, data: { timestamp: new Date().toISOString() }, message: "heartbeat" }));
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
