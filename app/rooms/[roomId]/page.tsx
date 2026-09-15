import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { SiteFrame } from "@/components/layout/site-frame";
import { RoomLobby } from "@/components/rooms/room-lobby";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { findRoom, normalizeRoomCode } from "@/lib/rooms/room-service";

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

/**
 * Shown when the backing room store is momentarily unreachable (serverless
 * cold start / Redis hiccup). The retry link re-requests this dynamic route,
 * which re-runs the server lookup.
 */
function RoomStoreUnavailableFallback({ roomCode }: { roomCode: string }) {
  return (
    <Card className="mx-auto max-w-md p-8 text-center">
      <h1 className="text-xl font-bold text-text-primary">ოთახი იტვირთება</h1>
      <p className="mt-3 text-sm leading-6 text-text-muted">
        ოთახის სერვერი დროებით მიუწვდომელია. გთხოვ, სცადე ხელახლა.
      </p>
      <div className="mt-6">
        <a href={`/rooms/${roomCode}`} className={buttonVariants({ variant: "secondary", className: "w-full" })}>
          ხელახლა ცდა
        </a>
      </div>
      <p className="mt-4 text-xs text-text-muted">ოთახის კოდი: {roomCode}</p>
    </Card>
  );
}

export default async function RoomPage({ params }: RoomPageProps) {
  const { roomId } = await params;
  const roomCode = normalizeRoomCode(decodeURIComponent(roomId));
  const lookup = await findRoom(roomCode);

  if (lookup.kind === "invalid_code" || lookup.kind === "not_found") {
    notFound();
  }

  if (lookup.kind === "store_unavailable") {
    return (
      <SiteFrame compactHeader>
        <section className="relative overflow-hidden bg-[linear-gradient(rgba(8,7,29,0.72),rgba(8,7,29,0.84)),url('/images/cover-img.png')] bg-cover bg-center bg-no-repeat lg:bg-fixed">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_left,rgba(124,58,237,0.18),transparent_42%),radial-gradient(circle_at_right,rgba(251,191,36,0.1),transparent_34%)]" />

          <Container className="relative max-w-[1440px] py-5 sm:py-6 lg:py-7">
            <RoomStoreUnavailableFallback roomCode={roomCode} />
          </Container>
        </section>
      </SiteFrame>
    );
  }

  const room = lookup.room;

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
