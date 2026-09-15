import { NextResponse } from "next/server";

import {
  isRoomServiceError,
  submitAnswers,
} from "@/lib/rooms/room-service";
import type { SubmitAnswersPayload } from "@/types/room";

export const dynamic = "force-dynamic";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isRecordMap(value: unknown): value is Record<string, string> {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  for (const entry of Object.values(value)) {
    if (typeof entry !== "string") {
      return false;
    }
  }

  return true;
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
        "პასუხების შეტანა ვერ მოხერხდა",
        400,
        "INVALID_BODY",
      );
    }

    const { code } = await context.params;
    const payload: SubmitAnswersPayload = {
      playerId:
        typeof body.playerId === "string" ? body.playerId : "",
      answers:
        isRecordMap(body.answers)
          ? (body.answers as Record<string, string>)
          : {},
    };

    if (!payload.playerId) {
      return createErrorResponse(
        "მოთამაშის იდენტიფიკატორი აუცილებელია",
        400,
        "INVALID_BODY",
      );
    }

    const response = await submitAnswers(code, payload);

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
      "პასუხების შეტანა ვერ მოხერხდა",
      500,
    );
  }
}
