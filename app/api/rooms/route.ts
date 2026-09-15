import { NextResponse } from "next/server";

import {
  listRoomCodes,
  loadRoom,
} from "@/lib/rooms/room-store";
import {
  createRoom,
  isRoomServiceError,
} from "@/lib/rooms/room-service";
import type { CreateRoomPayload } from "@/types/room";

export const dynamic = "force-dynamic";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function createErrorResponse(message: string, status: number, code = "UNKNOWN") {
  return NextResponse.json(
    {
      error: {
        code,
        message,
      },
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
      status,
    },
  );
}

/**
 * Minimal liveness/listing endpoint used by smoke checks. Returns the codes of
 * rooms currently held in the persistent room store.
 */
export async function GET() {
  const codes = await listRoomCodes();

  return NextResponse.json(
    {
      rooms: await Promise.all(
        codes.map(async (code) => {
          const room = await loadRoom(code);

          return {
            code,
            players: room?.players.length ?? 0,
            status: room?.status ?? "unknown",
          };
        }),
      ),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
      status: 200,
    },
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);

    if (!isRecord(body)) {
      return createErrorResponse("მოთხოვნის დამუშავება ვერ მოხერხდა", 400, "INVALID_BODY");
    }

    const payload: CreateRoomPayload = {
      categories: Array.isArray(body.categories)
        ? body.categories.filter((value): value is string => typeof value === "string")
        : [],
      maxPlayers: typeof body.maxPlayers === "number" ? body.maxPlayers : Number.NaN,
      playerName: typeof body.playerName === "string" ? body.playerName : "",
      rounds: typeof body.rounds === "number" ? body.rounds : Number.NaN,
      visibility:
        typeof body.visibility === "string"
          ? (body.visibility as CreateRoomPayload["visibility"])
          : "private",
    };

    const response = await createRoom(payload);

    return NextResponse.json(response, {
      headers: {
        "Cache-Control": "no-store",
      },
      status: 201,
    });
  } catch (error) {
    if (isRoomServiceError(error)) {
      return createErrorResponse(error.message, error.status, error.code);
    }

    return createErrorResponse("ოთახის შექმნა ვერ მოხერხდა", 500);
  }
}
