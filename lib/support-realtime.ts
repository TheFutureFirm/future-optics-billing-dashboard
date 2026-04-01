import { EventEmitter } from "node:events";

export type SupportEventType =
  | "ready"
  | "ping"
  | "thread.created"
  | "thread.updated"
  | "message.created"
  | "presence.updated"
  | "typing.updated";

export interface SupportRealtimeEvent<T = unknown> {
  type: SupportEventType;
  threadId?: string;
  payload: T;
  occurredAt: string;
}

const emitter = new EventEmitter();
emitter.setMaxListeners(200);

export function publishSupportEvent<T>(event: SupportRealtimeEvent<T>) {
  emitter.emit("support-event", event);
}

export function subscribeSupportEvents(listener: (event: SupportRealtimeEvent) => void) {
  emitter.on("support-event", listener);

  return () => {
    emitter.off("support-event", listener);
  };
}
