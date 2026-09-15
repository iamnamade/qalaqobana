"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Clock3,
  Copy,
  Crown,
  DoorOpen,
  Hash,
  Info,
  LayoutGrid,
  Lock,
  LogOut,
  Play,
  RefreshCw,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { AuthMessage } from "@/components/auth/auth-message";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  FIXED_STOP_COUNTDOWN_SECONDS,
  ROOM_POLL_INTERVAL_MS,
} from "@/lib/rooms/constants";
import {
  clearRoomPlayerSession,
  readRoomPlayerSession,
} from "@/lib/rooms/player-session";
import { cn } from "@/lib/utils";
import type { Room, RoomApiErrorCode } from "@/types/room";

type LobbyMessage =
  | {
      text: string;
      variant: "error" | "info" | "success";
    }
  | undefined;

interface RoomLobbyProps {
  initialRoom: Room;
  roomCode: string;
}

function SettingCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[22px] border border-white/8 bg-white/4 px-4 py-4">
      <p className="text-sm text-text-muted">{label}</p>
      <p className="mt-2 text-lg font-bold text-text-primary">{value}</p>
    </div>
  );
}

/**
 * Locale time formatting is intentionally client-only: Node and browser Intl
 * output can differ, which would trigger a hydration mismatch on the lobby.
 */
function JoinedAt({ joinedAt }: { joinedAt: string }) {
  const [formatted, setFormatted] = useState<string | null>(null);

  useEffect(() => {
    setFormatted(
      new Date(joinedAt).toLocaleTimeString("ka-GE", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    );
  }, [joinedAt]);

  return (
    <p className="mt-1 text-sm text-text-secondary">
      შემოვიდა {formatted ?? "—"}
    </p>
  );
}

export function RoomLobby({ initialRoom, roomCode }: RoomLobbyProps) {
  const router = useRouter();
  const hasRedirectedRef = useRef(false);
  const [room, setRoom] = useState(initialRoom);
  const [session, setSession] = useState<ReturnType<typeof readRoomPlayerSession>>(null);
  const [message, setMessage] = useState<LobbyMessage>();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isStarting, setIsStarting] = useState(false);

  useEffect(() => {
    function syncCurrentSession() {
      const nextSession = readRoomPlayerSession();
      setSession(nextSession?.roomCode === roomCode ? nextSession : null);
    }

    syncCurrentSession();
    window.addEventListener("focus", syncCurrentSession);

    return () => {
      window.removeEventListener("focus", syncCurrentSession);
    };
  }, [roomCode]);

  useEffect(() => {
    if (room.status !== "lobby") {
      return;
    }

    let cancelled = false;

    async function refreshRoom({ silent }: { silent?: boolean } = {}) {
      if (cancelled || hasRedirectedRef.current) {
        return;
      }

      if (!silent) {
        setIsRefreshing(true);
      }

      try {
        const response = await fetch(`/api/rooms/${roomCode}`, {
          cache: "no-store",
          method: "GET",
        });

        if (!response.ok) {
          if (response.status === 404 && !cancelled) {
            setMessage({
              text: "ოთახი ვერ მოიძებნა",
              variant: "error",
            });
          }

          return;
        }

        const payload = (await response.json()) as { room: Room };

        if (!cancelled) {
          setRoom(payload.room);
        }
      } catch {
        if (!cancelled) {
          setMessage({
            text: "ლობის განახლება ვერ მოხერხდა",
            variant: "error",
          });
        }
      } finally {
        if (!cancelled) {
          setIsRefreshing(false);
        }
      }
    }

    void refreshRoom({ silent: true });

    const intervalId = window.setInterval(() => {
      void refreshRoom({ silent: true });
    }, ROOM_POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [roomCode, room.status]);

  useEffect(() => {
    if (room.status !== "playing" || hasRedirectedRef.current) {
      return;
    }

    hasRedirectedRef.current = true;
    router.replace(`/rooms/${room.code}/game`);
  }, [room.code, room.status, router]);

  useEffect(() => {
    if (room.status !== "playing" && room.status !== "finished") {
      return;
    }

    let cancelled = false;

    async function refreshAuthoritativeRoom() {
      if (cancelled) {
        return;
      }

      try {
        const response = await fetch(`/api/rooms/${roomCode}/authoritative`, {
          cache: "no-store",
          method: "GET",
        });

        if (!response.ok) {
          return;
        }

        const payload = (await response.json()) as { room: Room };

        if (!cancelled) {
          setRoom(payload.room);
        }
      } catch {
        // Ignore authoritative refresh errors during play.
      }
    }

    void refreshAuthoritativeRoom();

    const intervalId = window.setInterval(() => {
      void refreshAuthoritativeRoom();
    }, ROOM_POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [roomCode, room.status]);

  const currentPlayer = useMemo(
    () => room.players.find((player) => player.id === session?.playerId) ?? null,
    [room.players, session?.playerId],
  );

  const openSlots = room.settings.maxPlayers - room.players.length;
  const canStartGame =
    currentPlayer?.id === room.hostPlayerId &&
    room.status === "lobby" &&
    room.players.length >= 2;
  const startHint =
    currentPlayer?.id !== room.hostPlayerId
      ? "თამაშის დაწყება მხოლოდ ოთახის მასპინძელს შეუძლია."
      : room.players.length < 2
        ? "თამაშის დასაწყებად საჭიროა მინიმუმ 2 მოთამაშე."
        : null;

  function getStartErrorMessage(code?: RoomApiErrorCode | "UNKNOWN") {
    switch (code) {
      case "ROOM_NOT_FOUND":
        return "ოთახი ვერ მოიძებნა.";
      case "ROOM_START_FORBIDDEN":
        return "თამაშის დაწყება მხოლოდ მასპინძელს შეუძლია.";
      case "ROOM_START_REQUIRES_PLAYERS":
        return "თამაშის დასაწყებად საჭიროა მინიმუმ 2 მოთამაშე.";
      default:
        return "თამაშის დაწყება ვერ მოხერხდა. გთხოვ, სცადო თავიდან.";
    }
  }

  async function handleCopyRoomCode() {
    try {
      await navigator.clipboard.writeText(room.code);
      setMessage({
        text: "ოთახის კოდი დაკოპირდა",
        variant: "success",
      });
    } catch {
      setMessage({
        text: "ოთახის კოდის კოპირება ვერ მოხერხდა",
        variant: "error",
      });
    }
  }

  async function handleLeaveRoom() {
    if (!currentPlayer) {
      clearRoomPlayerSession(room.code);
      router.push("/join");
      return;
    }

    setIsLeaving(true);

    try {
      const response = await fetch(`/api/rooms/${room.code}/leave`, {
        body: JSON.stringify({ playerId: currentPlayer.id }),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as
          | {
              error?: {
                code?: string;
              };
            }
          | null;

        if (payload?.error?.code === "ROOM_NOT_FOUND" || response.status === 404) {
          clearRoomPlayerSession(room.code);
          router.push("/join");
          return;
        }

        throw new Error("leave-failed");
      }

      clearRoomPlayerSession(room.code);
      router.push("/join");
    } catch {
      setMessage({
        text: "ოთახიდან გასვლა ვერ მოხერხდა",
        variant: "error",
      });
    } finally {
      setIsLeaving(false);
    }
  }

  async function handleStartGame() {
    if (!currentPlayer || currentPlayer.id !== room.hostPlayerId) {
      setMessage({
        text: "თამაშის დაწყება მხოლოდ ოთახის მასპინძელს შეუძლია.",
        variant: "error",
      });
      return;
    }

    if (room.players.length < 2) {
      setMessage({
        text: "თამაშის დასაწყებად საჭიროა მინიმუმ 2 მოთამაშე.",
        variant: "error",
      });
      return;
    }

    setIsStarting(true);
    setMessage(undefined);

    try {
      const response = await fetch(`/api/rooms/${room.code}/start`, {
        body: JSON.stringify({ playerId: currentPlayer.id }),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });

      const payload = (await response.json().catch(() => null)) as
        | {
            destination?: string;
            error?: {
              code?: RoomApiErrorCode | "UNKNOWN";
            };
            room?: Room;
          }
        | null;

      if (!response.ok) {
        setMessage({
          text: getStartErrorMessage(payload?.error?.code),
          variant: "error",
        });
        return;
      }

      if (!payload?.room || !payload.destination) {
        setMessage({
          text: "თამაშის დაწყება ვერ მოხერხდა. გთხოვ, სცადო თავიდან.",
          variant: "error",
        });
        return;
      }

      setRoom(payload.room);
      hasRedirectedRef.current = true;
      router.replace(payload.destination);
    } catch {
      setMessage({
        text: "თამაშის დაწყება ვერ მოხერხდა. გთხოვ, სცადო თავიდან.",
        variant: "error",
      });
    } finally {
      setIsStarting(false);
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.95fr)]">
      <div className="space-y-5">
        <Card className="p-5 sm:p-6 lg:p-7">
          <div className="flex flex-col gap-5 border-b border-white/8 pb-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-primary-light/80">
                Room Lobby
              </p>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-text-primary">
                ოთახი {room.code}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-text-secondary">
                დროებითი local-development ლობი. მონაცემები ინახება მხოლოდ მიმდინარე
                development სესიის server memory-ში.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopyRoomCode}
                className={buttonVariants({
                  className: "rounded-2xl",
                  variant: "ghost",
                })}
              >
                <Copy className="mr-2 h-4 w-4" aria-hidden="true" />
                კოდის კოპირება
              </button>
              <button
                type="button"
                onClick={() => router.refresh()}
                className={buttonVariants({
                  className: "rounded-2xl",
                  variant: "ghost",
                })}
              >
                <RefreshCw
                  className={cn("mr-2 h-4 w-4", isRefreshing && "animate-spin")}
                  aria-hidden="true"
                />
                განახლება
              </button>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SettingCard
              label="მოთამაშეები"
              value={`${room.players.length} / ${room.settings.maxPlayers}`}
            />
            <SettingCard label="რაუნდები" value={String(room.settings.rounds)} />
            <SettingCard
              label="ოთახის ტიპი"
              value={room.settings.visibility === "private" ? "პირადი" : "საჯარო"}
            />
            <SettingCard
              label="სტოპის ტაიმერი"
              value={`${FIXED_STOP_COUNTDOWN_SECONDS} წამი`}
            />
          </div>

          <div className="mt-5 rounded-[24px] border border-white/8 bg-white/4 p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <h2 className="text-xl font-bold text-text-primary">ლობის მდგომარეობა</h2>
                <p className="mt-2 text-sm leading-7 text-text-secondary">
                  {openSlots > 0
                    ? `ველოდებით კიდევ ${openSlots} მოთამაშეს. ლობი ყოველ ${ROOM_POLL_INTERVAL_MS / 1000} წამში ახლდება.`
                    : "ოთახი შევსებულია და მზადაა თამაშის დასაწყებად."}
                </p>
              </div>

              {currentPlayer ? (
                <div className="rounded-[20px] border border-primary-light/20 bg-primary/10 px-4 py-3 text-sm text-text-primary">
                  <p className="font-semibold">შენი დროებითი სესია</p>
                  <p className="mt-1 text-text-secondary">{currentPlayer.name}</p>
                </div>
              ) : null}
            </div>
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1.2fr)]">
            <Card className="p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-primary-light/20 bg-primary/10 text-[#c995ff]">
                  <UsersRound className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-xl font-bold text-text-primary">მოთამაშეები</h2>
                  <p className="text-sm leading-6 text-text-secondary">
                    ლობიში მყოფი მოთამაშეების სია
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {room.players.map((player) => {
                  const isCurrentPlayer = player.id === session?.playerId;

                  return (
                    <div
                      key={player.id}
                      className={cn(
                        "rounded-[22px] border px-4 py-4",
                        isCurrentPlayer
                          ? "border-primary-light/28 bg-primary/10"
                          : "border-white/8 bg-white/[0.03]",
                      )}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[linear-gradient(180deg,rgba(124,58,237,0.94),rgba(94,44,205,0.88))] text-xl font-black text-text-primary shadow-[0_14px_32px_rgba(124,58,237,0.22)]">
                            {player.name.charAt(0).toUpperCase()}
                          </span>
                          <div>
                            <p className="font-semibold text-text-primary">{player.name}</p>
                            <JoinedAt joinedAt={player.joinedAt} />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {player.id === room.hostPlayerId ? (
                            <span className="inline-flex items-center gap-2 rounded-full border border-accent/28 bg-accent/10 px-3 py-2 text-sm font-semibold text-[#ffe7a8]">
                              <Crown className="h-4 w-4" aria-hidden="true" />
                              მასპინძელი
                            </span>
                          ) : null}
                          {isCurrentPlayer ? (
                            <span className="inline-flex items-center gap-2 rounded-full border border-primary-light/24 bg-primary/10 px-3 py-2 text-sm font-semibold text-[#eadbff]">
                              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                              შენ
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-primary-light/20 bg-primary/10 text-[#c995ff]">
                  <LayoutGrid className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-xl font-bold text-text-primary">
                    არჩეული პარამეტრები
                  </h2>
                  <p className="text-sm leading-6 text-text-secondary">
                    მიმდინარე ოთახის დროებითი კონფიგურაცია
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-[20px] border border-white/8 bg-white/4 px-4 py-4">
                  <div className="flex items-center gap-2 text-text-secondary">
                    <Hash className="h-4 w-4" aria-hidden="true" />
                    ოთახის კოდი
                  </div>
                  <p className="mt-2 text-lg font-bold text-text-primary">{room.code}</p>
                </div>

                <div className="rounded-[20px] border border-white/8 bg-white/4 px-4 py-4">
                  <div className="flex items-center gap-2 text-text-secondary">
                    {room.settings.visibility === "private" ? (
                      <Lock className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <DoorOpen className="h-4 w-4" aria-hidden="true" />
                    )}
                    სტატუსი
                  </div>
                  <p className="mt-2 text-lg font-bold capitalize text-text-primary">
                    {room.status === "lobby" ? "ლობი" : room.status}
                  </p>
                </div>

                <div className="rounded-[20px] border border-white/8 bg-white/4 px-4 py-4">
                  <div className="flex items-center gap-2 text-text-secondary">
                    <Clock3 className="h-4 w-4" aria-hidden="true" />
                    სტოპის შემდეგ
                  </div>
                  <p className="mt-2 text-lg font-bold text-text-primary">
                    {room.settings.stopCountdownSeconds} წამი
                  </p>
                </div>

                <div className="rounded-[20px] border border-white/8 bg-white/4 px-4 py-4">
                  <div className="flex items-center gap-2 text-text-secondary">
                    <Info className="h-4 w-4" aria-hidden="true" />
                    სერვერი
                  </div>
                  <p className="mt-2 text-lg font-bold text-text-primary">Local Memory</p>
                </div>
              </div>

              <div className="mt-5">
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-text-muted">
                  კატეგორიები
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {room.settings.categories.map((category) => (
                    <span
                      key={category}
                      className="inline-flex rounded-full border border-primary-light/18 bg-primary/10 px-3 py-2 text-sm text-[#eadbff]"
                    >
                      {category}
                    </span>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </Card>
      </div>

      <aside className="space-y-5">
        <Card className="p-5 sm:p-6">
          <h2 className="text-2xl font-extrabold tracking-tight text-text-primary">
            ლობის მოქმედებები
          </h2>
          <p className="mt-3 text-sm leading-7 text-text-secondary">
            Local testing რეჟიმში მოთამაშეები lobby polling-ით ჩნდებიან. თამაშის
            დაწყების შემდეგ ყველა მონაწილე ერთსა და იმავე gameplay route-ზე გადავა.
          </p>

          <div className="mt-6 space-y-3">
            <Button
              size="lg"
              variant="secondary"
              disabled={!canStartGame || isStarting}
              onClick={handleStartGame}
              className="w-full rounded-[20px] text-base font-bold disabled:translate-y-0 disabled:shadow-none"
            >
              <Play className="mr-2 h-5 w-5" aria-hidden="true" />
              {isStarting ? "თამაში იწყება..." : "თამაშის დაწყება"}
            </Button>

            {startHint ? (
              <div className="rounded-[22px] border border-primary-light/18 bg-primary/10 px-4 py-4 text-sm leading-7 text-text-secondary">
                {startHint}
              </div>
            ) : (
              <div className="rounded-[22px] border border-success/18 bg-success/10 px-4 py-4 text-sm leading-7 text-[#d7f9e3]">
                მასპინძელს შეუძლია თამაში დაუყოვნებლივ დაიწყოს, რადგან მინიმუმ ორი
                მოთამაშე უკვე ლობიშია.
              </div>
            )}

            <Button
              size="lg"
              variant="ghost"
              disabled={isLeaving}
              onClick={handleLeaveRoom}
              className="w-full rounded-[20px] text-base font-bold"
            >
              <LogOut className="mr-2 h-5 w-5" aria-hidden="true" />
              {isLeaving ? "იტვირთება..." : "ოთახის დატოვება"}
            </Button>
          </div>

          <div className="mt-6 rounded-[24px] border border-white/8 bg-white/4 px-4 py-4">
            <p className="text-sm font-semibold text-text-primary">polling interval</p>
            <p className="mt-1 text-sm leading-6 text-text-secondary">
              ლობი ავტომატურად ახლდება ყოველ {ROOM_POLL_INTERVAL_MS / 1000} წამში.
            </p>
          </div>

          {message ? (
            <div className="mt-6">
              <AuthMessage variant={message.variant}>{message.text}</AuthMessage>
            </div>
          ) : null}
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="text-2xl font-extrabold tracking-tight text-text-primary">
            რა მოხდება შემდეგ?
          </h2>

          <ol className="mt-5 space-y-3">
            {[
              "მასპინძლის დაწყების შემდეგ ოთახის სტატუსი შეიცვლება playing-ზე.",
              "ლობის polling ყველა დარჩენილ მოთამაშეს ავტომატურად game route-ზე გადაიყვანს.",
              "თამაშის ეკრანზე გამოჩნდება ოთახის კოდი, ასო, რაუნდი და არჩეული კატეგორიები.",
            ].map((step, index) => (
              <li key={step} className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary-light/24 bg-primary/10 text-sm font-bold text-text-primary">
                  {index + 1}
                </span>
                <span className="pt-1 text-sm leading-6 text-text-secondary">
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </Card>
      </aside>
    </div>
  );
}
