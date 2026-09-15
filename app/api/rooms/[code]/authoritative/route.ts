import { NextResponse } from "next/server";

import {
  getRoomByCode,
  getRoomForGameClient,
} from "@/lib/rooms/room-service";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> },
) {
  const { code } = await context.params;
  const room = await getRoomByCode(code);

  if (!room) {
    return NextResponse.json(
      {
        error: {
          code: "ROOM_NOT_FOUND",
          message: "ოთახი ვერ მოიძებნა",
        },
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
        status: 404,
      },
    );
  }

  if (room.status !== "playing" && room.status !== "finished") {
    return NextResponse.json(
      { room },
      {
        headers: {
          "Cache-Control": "no-store",
        },
        status: 200,
      },
    );
  }

  const authoritativeRoom = await getRoomForGameClient(code);

  return NextResponse.json(
    { room: authoritativeRoom },
    {
      headers: {
        "Cache-Control": "no-store",
      },
      status: 200,
    },
  );
}
