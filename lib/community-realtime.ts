import { EventEmitter } from "node:events";

export type CommunityEventType =
  | "ready"
  | "ping"
  | "channel.created"
  | "message.created"
  | "message.reacted"
  | "presence.updated"
  | "typing.updated";

export interface CommunityRealtimeEvent<T = unknown> {
  type: CommunityEventType;
  channelId?: string;
  payload: T;
  occurredAt: string;
}

const emitter = new EventEmitter();
emitter.setMaxListeners(200);

export function publishCommunityEvent<T>(event: CommunityRealtimeEvent<T>) {
  emitter.emit("community-event", event);
}

export function subscribeCommunityEvents(
  listener: (event: CommunityRealtimeEvent) => void
) {
  emitter.on("community-event", listener);

  return () => {
    emitter.off("community-event", listener);
  };
}
