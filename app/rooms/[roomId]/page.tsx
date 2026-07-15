import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { SiteFrame } from "@/components/layout/site-frame";
import { RoomLobby } from "@/components/rooms/room-lobby";
import { Container } from "@/components/ui/container";
import { getRoomByCode, normalizeRoomCode } from "@/lib/rooms/room-service";

export const dynamic = "force-dynamic";

interface RoomPageProps {
  params: Promise<{
    roomId: string;
  }>;
}

export async function generateMetadata({
  params,
}: RoomPageProps): Promise<Metadata> {
  const { roomId } = await params;
  const roomCode = normalizeRoomCode(decodeURIComponent(roomId));

  return {
    title: roomCode ? `Room ${roomCode} | Qalaqobana` : "Room Lobby | Qalaqobana",
    description: "Temporary local lobby for room creation and joining tests.",
  };
}

export default async function RoomPage({ params }: RoomPageProps) {
  const { roomId } = await params;
  const roomCode = normalizeRoomCode(decodeURIComponent(roomId));
  const room = getRoomByCode(roomCode);

  if (!room) {
    notFound();
  }

  if (room.status === "playing" && room.gameState) {
    redirect(`/rooms/${room.code}/game`);
  }

  return (
    <SiteFrame compactHeader>
      <section className="relative overflow-hidden bg-[linear-gradient(rgba(8,7,29,0.72),rgba(8,7,29,0.84)),url('/images/cover-img.png')] bg-cover bg-center bg-no-repeat lg:bg-fixed">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_left,rgba(124,58,237,0.18),transparent_42%),radial-gradient(circle_at_right,rgba(251,191,36,0.1),transparent_34%)]" />

        <Container className="relative max-w-[1440px] py-5 sm:py-6 lg:py-7">
          <RoomLobby initialRoom={room} roomCode={roomCode} />
        </Container>
      </section>
    </SiteFrame>
  );
}
