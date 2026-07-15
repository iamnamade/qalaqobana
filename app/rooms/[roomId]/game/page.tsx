import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { GameRoomScreen } from "@/components/game/game-room-screen";
import { getRoomByCode, normalizeRoomCode } from "@/lib/rooms/room-service";

export const dynamic = "force-dynamic";

interface RoomGamePageProps {
  params: Promise<{
    roomId: string;
  }>;
}

export async function generateMetadata({
  params,
}: RoomGamePageProps): Promise<Metadata> {
  const { roomId } = await params;
  const roomCode = normalizeRoomCode(decodeURIComponent(roomId));

  return {
    title: roomCode ? `Game ${roomCode} | Qalaqobana` : "Game | Qalaqobana",
    description: "Temporary local gameplay screen for room-based testing.",
  };
}

export default async function RoomGamePage({ params }: RoomGamePageProps) {
  const { roomId } = await params;
  const roomCode = normalizeRoomCode(decodeURIComponent(roomId));
  const room = getRoomByCode(roomCode);

  if (!room) {
    notFound();
  }

  if (room.status !== "playing" || !room.gameState) {
    redirect(`/rooms/${room.code}`);
  }

  return <GameRoomScreen room={room} />;
}
