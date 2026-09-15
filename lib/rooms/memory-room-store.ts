import "server-only";

import type { Room } from "@/types/room";

type RoomStore = Map<string, Room>;

declare global {
  var __qalaqobanaRoomStore: RoomStore | undefined;
}

/**
 * Temporary local-development room store.
 * Replace this with Supabase or another persistent realtime backend before production.
 */
const roomStore =
  globalThis.__qalaqobanaRoomStore ??
  new Map<string, Room>();

if (process.env.NODE_ENV !== "production") {
  globalThis.__qalaqobanaRoomStore = roomStore;
}

export function getRoomStore() {
  return roomStore;
}

export function createInitialRoomStore(): RoomStore {
  return new Map<string, Room>();
}

