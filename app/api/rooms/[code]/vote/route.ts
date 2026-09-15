import { NextResponse } from "next/server";

import {
  isRoomServiceError,
  castVote,
} from "@/lib/rooms/room-service";
import type { VotePayload } from "@/types/room";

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
      return createErrorResponse(
        "ხმის გასტანი ვერ მოხერხდა",
        400,
        "INVALID_BODY",
      );
    }

    const { code } = await context.params;
    const payload: VotePayload = {
      playerId:
        typeof body.playerId === "string" ? body.playerId : "",
      targetPlayerId:
        typeof body.targetPlayerId === "string"
          ? body.targetPlayerId
          : "",
      category:
        typeof body.category === "string" ? body.category : "",
      approve:
        typeof body.approve === "boolean" ? body.approve : false,
    };

    if (!payload.playerId || !payload.targetPlayerId || !payload.category) {
      return createErrorResponse(
        "ხმის გასტანი ვერ მოხერხდა",
        400,
        "INVALID_BODY",
      );
    }

    const response = await castVote(code, payload);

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

    return createErrorResponse(
      "ხმის გასტანი ვერ მოხერხდა",
      500,
    );
  }
}
