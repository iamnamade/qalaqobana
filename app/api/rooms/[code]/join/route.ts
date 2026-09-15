import { NextResponse } from "next/server";

import { isRoomServiceError, joinRoom } from "@/lib/rooms/room-service";
import type { JoinRoomPayload } from "@/types/room";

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

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> },
) {
  try {
    const body = await request.json().catch(() => null);

    if (!isRecord(body)) {
      return createErrorResponse("ოთახში შესვლა ვერ მოხერხდა", 400, "INVALID_BODY");
    }

    const { code } = await context.params;
    const payload: JoinRoomPayload = {
      playerName: typeof body.playerName === "string" ? body.playerName : "",
    };

    const response = await joinRoom(code, payload);

    return NextResponse.json(response, {
      headers: {
        "Cache-Control": "no-store",
      },
      status: 200,
    });
  } catch (error) {
    if (isRoomServiceError(error)) {
      return createErrorResponse(error.message, error.status, error.code);
    }

    return createErrorResponse("ოთახში შესვლა ვერ მოხერხდა", 500);
  }
}

