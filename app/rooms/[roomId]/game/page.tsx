import { notFound, redirect } from "next/navigation";

import { GameRoomScreen } from "@/components/game/game-room-screen";
import { getRoomByCode, getRoomForGameClient, normalizeRoomCode } from "@/lib/rooms/room-service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "თამაში | ქალაქობანა",
  description: "დროებითი თამაშის ეკრანი.",
};

export default async function RoomGamePage({
  params,
}: {
  params: Promise<{ roomId: string }>;
}) {
  const { roomId } = await params;
  const roomCode = normalizeRoomCode(decodeURIComponent(roomId));
  const room = getRoomByCode(roomCode);

  if (!room) {
    notFound();
  }

  if (room.status !== "playing" && room.status !== "finished") {
    redirect(`/rooms/${room.code}`);
  }

  const gameRoom = getRoomForGameClient(roomCode);

  return <GameRoomScreen room={gameRoom} />;
}
