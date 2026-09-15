import "server-only";

import { Redis } from "@upstash/redis";

import type { Room } from "@/types/room";

/**
 * Persistent room storage for serverless (Vercel) deployments.
 *
 * Production: Upstash Redis (REST) — state is shared across all serverless
 * instances, so a room created on one lambda is visible to every other one.
 * Development (no env vars): in-memory Map, same as the old dev store.
 *
 * Keys: `room:<CODE>` -> serialized Room JSON, TTL 24h.
 */
const ROOM_KEY_PREFIX = "room:";
export const ROOM_TTL_SECONDS = 86_400;

// Standard Upstash names, with the legacy Vercel Storage (Marketplace)
// integration names as fallback so either convention works.
const redisUrl =
  process.env.UPSTASH_REDIS_REST_URL ??
  process.env.UPSTASH_REDIS_REST_KV_REST_API_URL;
const redisToken =
  process.env.UPSTASH_REDIS_REST_TOKEN ??
  process.env.UPSTASH_REDIS_REST_KV_REST_API_TOKEN;

const isRedisConfigured = Boolean(redisUrl && redisToken);

const redis = isRedisConfigured
  ? new Redis({ token: redisToken!, url: redisUrl! })
  : null;

type MemoryStore = Map<string, Room>;

declare global {
  var __qalaqobanaRoomStore: MemoryStore | undefined;
}

const memoryStore =
  globalThis.__qalaqobanaRoomStore ?? new Map<string, Room>();

if (!isRedisConfigured && process.env.NODE_ENV !== "production") {
  globalThis.__qalaqobanaRoomStore = memoryStore;
}

async function withRedis<T>(
  operation: (client: Redis) => Promise<T>,
): Promise<{ ok: true; value: T } | { ok: false; reason: "unreachable" }> {
  if (!redis) {
    return { ok: false, reason: "unreachable" };
  }

  try {
    const value = await operation(redis);

    return { ok: true, value };
  } catch (error) {
    console.error("[room-store] Redis operation failed:", error);

    return { ok: false, reason: "unreachable" };
  }
}

/** Loads a room by its normalized code. Returns null when it does not exist. */
export async function loadRoom(code: string): Promise<Room | null> {
  if (redis) {
    const result = await withRedis((client) => client.get(`${ROOM_KEY_PREFIX}${code}`));

    if (result.ok) {
      // Upstash deserializes JSON values automatically; guard for raw strings.
      const value = result.value;
      if (!value) {
        return null;
      }

      if (typeof value === "string") {
        try {
          return JSON.parse(value) as Room;
        } catch {
          return null;
        }
      }

      return value as Room;
    }
    // Redis unreachable: fall through to the in-memory store so reads degrade
    // gracefully instead of throwing.
  }

  return memoryStore.get(code) ?? null;
}

/** Inserts or overwrites a room, applying the 24h TTL. */
export async function saveRoom(room: Room): Promise<boolean> {
  if (redis) {
    const result = await withRedis((client) =>
      client.set(`${ROOM_KEY_PREFIX}${room.code}`, JSON.stringify(room), {
        ex: ROOM_TTL_SECONDS,
      }),
    );

    if (result.ok) {
      return true;
    }
    // Unreachable: persist to memory so the request can still succeed locally.
  }

  memoryStore.set(room.code, room);

  return !redis;
}

export async function deleteRoom(code: string): Promise<void> {
  if (redis) {
    const result = await withRedis((client) => client.del(`${ROOM_KEY_PREFIX}${code}`));

    if (result.ok) {
      return;
    }
  }

  memoryStore.delete(code);
}

export async function hasRoom(code: string): Promise<boolean> {
  if (redis) {
    const result = await withRedis((client) => client.exists(`${ROOM_KEY_PREFIX}${code}`));

    if (result.ok) {
      return result.value === 1;
    }
  }

  return memoryStore.has(code);
}

/** Lists all room codes (used for code generation and the listing endpoint). */
export async function listRoomCodes(): Promise<string[]> {
  if (redis) {
    const result = await withRedis((client) =>
      client.scan(0, { count: 1000, match: `${ROOM_KEY_PREFIX}*` }),
    );

    if (result.ok) {
      const [cursor, keys] = result.value;

      // With a bounded key space a single scan page is sufficient; if the
      // cursor is non-zero, continue scanning (capped to keep latency sane).
      let allKeys = keys ?? [];
      let nextCursor: string = cursor;

      let iterations = 0;
      while (nextCursor !== "0" && iterations < 5) {
        const page = await withRedis((client) =>
          client.scan(nextCursor, { count: 1000, match: `${ROOM_KEY_PREFIX}*` }),
        );

        if (!page.ok) {
          break;
        }

        nextCursor = page.value[0];
        allKeys = allKeys.concat(page.value[1] ?? []);
        iterations += 1;
      }

      return allKeys
        .filter((key): key is string => typeof key === "string")
        .map((key) => key.slice(ROOM_KEY_PREFIX.length));
    }
  }

  return [...memoryStore.keys()];
}

/**
 * Result for read-modify-write flows that need to distinguish a missing room
 * from a temporarily unavailable store (serverless cold-start or Redis hiccup).
 */
export type RoomLookupResult =
  | { kind: "found"; room: Room }
  | { kind: "missing" }
  | { kind: "store_unavailable"; reason: "not_configured" | "unreachable" };

export async function lookupRoom(code: string): Promise<RoomLookupResult> {
  if (!isRedisConfigured && process.env.NODE_ENV === "production") {
    return { kind: "store_unavailable", reason: "not_configured" };
  }

  if (redis) {
    const result = await withRedis((client) => client.get(`${ROOM_KEY_PREFIX}${code}`));

    if (result.ok) {
      const value = result.value;

      if (!value) {
        return { kind: "missing" };
      }

      if (typeof value === "string") {
        try {
          return { kind: "found", room: JSON.parse(value) as Room };
        } catch {
          return { kind: "missing" };
        }
      }

      return { kind: "found", room: value as Room };
    }

    return { kind: "store_unavailable", reason: "unreachable" };
  }

  const room = memoryStore.get(code);

  return room ? { kind: "found", room } : { kind: "missing" };
}
