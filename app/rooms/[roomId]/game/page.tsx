import { notFound, redirect } from "next/navigation";

import { GameRoomScreen } from "@/components/game/game-room-screen";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  findRoom,
  getRoomForGameClient,
  normalizeRoomCode,
} from "@/lib/rooms/room-service";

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
  const lookup = await findRoom(roomCode);

  if (lookup.kind === "invalid_code" || lookup.kind === "not_found") {
    notFound();
  }

  if (lookup.kind === "store_unavailable") {
    return (
      <Card className="mx-auto max-w-md p-8 text-center">
        <h1 className="text-xl font-bold text-text-primary">ოთახი იტვირთება</h1>
        <p className="mt-3 text-sm leading-6 text-text-muted">
          ოთახის სერვერი დროებით მიუწვდომელია. გთხოვ, სცადე ხელახლა.
        </p>
        <div className="mt-6">
          <a href={`/rooms/${roomCode}/game`} className={buttonVariants({ variant: "secondary", className: "w-full" })}>
            ხელახლა ცდა
          </a>
        </div>
        <p className="mt-4 text-xs text-text-muted">ოთახის კოდი: {roomCode}</p>
      </Card>
    );
  }

  const room = lookup.room;

  if (room.status !== "playing" && room.status !== "finished") {
    redirect(`/rooms/${room.code}`);
  }

  const gameRoom = await getRoomForGameClient(roomCode);

  return <GameRoomScreen room={gameRoom} />;
}
