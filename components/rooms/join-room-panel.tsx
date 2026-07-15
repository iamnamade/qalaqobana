"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import {
  DoorOpen,
  Gamepad2,
  Hash,
  ShieldAlert,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { AuthInput } from "@/components/auth/auth-input";
import { AuthMessage } from "@/components/auth/auth-message";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { guestWarnings, mockProfile } from "@/data/join-room";
import { writeRoomPlayerSession } from "@/lib/rooms/player-session";
import { cn } from "@/lib/utils";
import type { RoomApiErrorCode } from "@/types/room";

type JoinMode = "account" | "guest";

type SubmitMessage =
  | {
      text: string;
      variant: "error" | "info";
    }
  | undefined;

export function JoinRoomPanel() {
  const router = useRouter();
  const [joinMode, setJoinMode] = useState<JoinMode>("account");
  const [roomCode, setRoomCode] = useState("");
  const [guestNickname, setGuestNickname] = useState("");
  const [guestExpanded, setGuestExpanded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<SubmitMessage>();

  const normalizedRoomCode = useMemo(
    () => roomCode.replace(/[^a-z0-9]/gi, "").toUpperCase().slice(0, 6),
    [roomCode],
  );
  const normalizedGuestNickname = guestNickname.trim();
  const canJoin =
    normalizedRoomCode.length === 6 &&
    (joinMode === "account" || (guestExpanded && normalizedGuestNickname.length > 0));

  function handleRoomCodeChange(value: string) {
    setRoomCode(value);
    if (submitMessage?.variant === "error") {
      setSubmitMessage(undefined);
    }
  }

  function getJoinErrorMessage(code?: RoomApiErrorCode | "UNKNOWN") {
    switch (code) {
      case "PLAYER_NAME_REQUIRED":
        return "შეიყვანე მოთამაშის სახელი";
      case "ROOM_FULL":
        return "ოთახი უკვე სავსეა";
      case "ROOM_NOT_FOUND":
        return "ოთახი ვერ მოიძებნა";
      case "DUPLICATE_PLAYER_NAME":
        return "ამ სახელით მოთამაშე უკვე ოთახშია";
      default:
        return "ოთახში შესვლა ვერ მოხერხდა";
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canJoin) {
      setSubmitMessage({
        variant: "error",
        text: "შეავსე 6-სიმბოლოიანი ოთახის კოდი და აირჩიე მოქმედი შეერთების გზა.",
      });
      return;
    }

    setSubmitMessage({
      variant: "info",
      text:
        joinMode === "account"
          ? `დემო პროფილი ${mockProfile.nickname} მზადაა ოთახში შესასვლელად. შემდეგ ეტაპზე დაემატება რეალური room lookup, Supabase session და realtime lobby syncing.`
          : `სტუმარი ${normalizedGuestNickname} მზადაა ოთახში შესასვლელად. შემდეგ ეტაპზე დაემატება კოდის ვალიდაცია და live lobby status.`,
    });
  }

  async function handleJoinRoom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canJoin) {
      setSubmitMessage({
        text: "შეავსე ოთახის კოდი და აირჩიე შეერთების გზა",
        variant: "error",
      });
      return;
    }

    const playerName =
      joinMode === "account" ? mockProfile.nickname : normalizedGuestNickname;

    setIsSubmitting(true);
    setSubmitMessage(undefined);

    try {
      const response = await fetch(`/api/rooms/${normalizedRoomCode}/join`, {
        body: JSON.stringify({
          playerName,
        }),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });

      const payload = (await response.json().catch(() => null)) as
        | {
            error?: {
              code?: RoomApiErrorCode | "UNKNOWN";
            };
            player?: {
              id?: string;
              name?: string;
            };
            room?: {
              code?: string;
            };
          }
        | null;

      if (!response.ok) {
        setSubmitMessage({
          text: getJoinErrorMessage(payload?.error?.code),
          variant: "error",
        });
        return;
      }

      const roomCodeFromResponse = payload?.room?.code;
      const playerId = payload?.player?.id;
      const playerNameFromResponse = payload?.player?.name;

      if (!roomCodeFromResponse || !playerId || !playerNameFromResponse) {
        setSubmitMessage({
          text: "ოთახში შესვლა ვერ მოხერხდა",
          variant: "error",
        });
        return;
      }

      writeRoomPlayerSession({
        playerId,
        playerName: playerNameFromResponse,
        roomCode: roomCodeFromResponse,
      });

      router.push(`/rooms/${roomCodeFromResponse}`);
    } catch {
      setSubmitMessage({
        text: "ოთახში შესვლა ვერ მოხერხდა",
        variant: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="mx-auto w-full max-w-[37.5rem] p-6 sm:p-7 lg:p-8">
      <div className="text-center">
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-[30px] border border-primary-light/26 bg-[radial-gradient(circle_at_top,rgba(159,103,255,0.38),rgba(66,29,146,0.48)_56%,rgba(20,14,61,0.96))] shadow-[0_24px_62px_rgba(124,58,237,0.28)]">
          <div className="absolute inset-2 rounded-[24px] border border-white/10 bg-[radial-gradient(circle_at_top,rgba(124,58,237,0.22),rgba(14,11,46,0.94))]" />
          <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/24 text-[#cb9cff]">
            <Gamepad2 className="h-8 w-8" aria-hidden="true" />
          </span>
        </div>

        <h1 className="mt-7 text-[clamp(2.4rem,6vw,4.2rem)] font-black tracking-tight text-text-primary">
          შეუერთდი ოთახს
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-text-secondary sm:text-lg">
          შეუერთდი მეგობრების მიერ შექმნილ ოთახს და დაიწყე თამაში.
        </p>
      </div>

      <form className="mt-8 space-y-6" noValidate onSubmit={handleJoinRoom}>
        <div>
          <AuthInput
            id="join-room-code"
            error={
              roomCode.length > 0 && normalizedRoomCode.length < 6
                ? "ოთახის კოდი უნდა შეიცავდეს 6 სიმბოლოს"
                : undefined
            }
            icon={Hash}
            inputMode="text"
            label="ოთახის კოდი"
            maxLength={6}
            name="roomCode"
            onChange={(event) => handleRoomCodeChange(event.currentTarget.value)}
            placeholder="მაგ: A7K2P"
            value={normalizedRoomCode}
          />
          <p className="mt-1 text-sm leading-6 text-text-muted">
            ოთახის კოდი მოიცავს 6 ასო-ნიშანს
          </p>
        </div>

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-text-primary">
            შეერთების გზა
          </legend>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              aria-pressed={joinMode === "account"}
              className={cn(
                "rounded-[24px] border px-4 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                joinMode === "account"
                  ? "border-primary-light/40 bg-primary/14 shadow-[0_18px_40px_rgba(124,58,237,0.18)]"
                  : "border-[var(--border)] bg-white/4 hover:border-primary-light/24 hover:bg-white/6",
              )}
              onClick={() => {
                setJoinMode("account");
                setGuestExpanded(false);
                setSubmitMessage(undefined);
              }}
            >
              <p className="font-semibold text-text-primary">ანგარიშით</p>
              <p className="mt-1 text-sm leading-6 text-text-secondary">
                Level, Rating და პროგრესი პროფილზე შეინახება.
              </p>
            </button>

            <button
              type="button"
              aria-pressed={joinMode === "guest"}
              className={cn(
                "rounded-[24px] border px-4 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                joinMode === "guest"
                  ? "border-primary-light/40 bg-primary/14 shadow-[0_18px_40px_rgba(124,58,237,0.18)]"
                  : "border-[var(--border)] bg-white/4 hover:border-primary-light/24 hover:bg-white/6",
              )}
              onClick={() => {
                setJoinMode("guest");
                setSubmitMessage(undefined);
              }}
            >
              <p className="font-semibold text-text-primary">სტუმრად</p>
              <p className="mt-1 text-sm leading-6 text-text-secondary">
                ითამაშე სწრაფად, ანგარიშის შექმნის გარეშე.
              </p>
            </button>
          </div>
        </fieldset>

        {joinMode === "account" ? (
          <div className="space-y-4">
            <div className="rounded-[28px] border border-primary-light/20 bg-[linear-gradient(180deg,rgba(20,16,61,0.94),rgba(12,9,40,0.98))] p-5 shadow-[0_20px_48px_rgba(6,4,20,0.28)]">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <span className="flex h-16 w-16 items-center justify-center rounded-[22px] border border-primary-light/24 bg-[radial-gradient(circle_at_top,#ffd98a,#fbbf24_42%,#4d248d)] text-xl font-black text-background shadow-[0_16px_36px_rgba(251,191,36,0.22)]">
                    {mockProfile.avatarFallback}
                  </span>
                  <div>
                    <p className="text-xl font-bold text-text-primary">
                      {mockProfile.nickname}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-text-secondary">
                      Level {mockProfile.level}
                    </p>
                    <p className="text-sm leading-6 text-text-secondary">
                      Rating {mockProfile.rating}
                    </p>
                  </div>
                </div>

                <span className="inline-flex w-fit items-center gap-2 rounded-full border border-success/28 bg-success/10 px-3 py-2 text-sm font-semibold text-[#c8f8d7]">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  {mockProfile.activeLabel}
                </span>
              </div>
            </div>

            <p className="text-sm leading-7 text-text-secondary">
              ოთახი ავტომატურად გამოიყენებს შენს პროფილს, nickname-ის დამატებით
              შეყვანა საჭირო არ არის.
            </p>
          </div>
        ) : (
          <div className="space-y-4 rounded-[28px] border border-[var(--border)] bg-white/4 p-5 sm:p-6">
            <div>
              <h2 className="text-xl font-bold text-text-primary">
                რეიტინგული თამაშისთვის საჭიროა ანგარიში
              </h2>
              <p className="mt-2 text-sm leading-7 text-text-secondary">
                რეგისტრირებული მოთამაშეების ქულები, დონე, მიღწევები და თამაშის
                ისტორია ავტომატურად ინახება.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Link
                href="/login"
                className={buttonVariants({
                  variant: "primary",
                  className: "rounded-2xl",
                })}
              >
                შესვლა
              </Link>
              <Link
                href="/register"
                className={buttonVariants({
                  variant: "secondary",
                  className: "rounded-2xl",
                })}
              >
                რეგისტრაცია
              </Link>
            </div>

            <div className="flex items-center gap-4 pt-1">
              <span className="h-px flex-1 bg-white/10" />
              <span className="text-sm text-text-muted">ან</span>
              <span className="h-px flex-1 bg-white/10" />
            </div>

            <button
              type="button"
              aria-expanded={guestExpanded}
              className={buttonVariants({
                variant: "ghost",
                className: "w-full rounded-2xl text-text-primary",
              })}
              onClick={() => setGuestExpanded((current) => !current)}
            >
              სტუმრად გაგრძელება
            </button>

            {guestExpanded ? (
              <div className="space-y-4 rounded-[24px] border border-primary-light/16 bg-primary/8 p-4 sm:p-5">
                <AuthInput
                  id="guest-nickname"
                  icon={UserRound}
                  label="დროებითი სახელი"
                  maxLength={24}
                  name="guestNickname"
                  onChange={(event) => setGuestNickname(event.currentTarget.value)}
                  placeholder="შეიყვანე დროებითი სახელი"
                  value={guestNickname}
                />

                <div className="rounded-[22px] border border-[#ffb26c]/24 bg-[#ffb26c]/10 px-4 py-4">
                  <div className="flex items-start gap-3">
                    <ShieldAlert
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#ffd2af]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-[#ffe7d5]">
                        სტუმრის რეჟიმში:
                      </p>
                      <ul className="mt-2 space-y-1 text-sm leading-7 text-[#ffe0cb]">
                        {guestWarnings.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ffd2af]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="rounded-[22px] border border-primary-light/16 bg-[rgba(15,12,46,0.72)] px-4 py-4 text-sm leading-7 text-text-secondary">
                  ნებისმიერ დროს შეგიძლია შექმნა ანგარიში.
                </div>
              </div>
            ) : null}
          </div>
        )}

        {submitMessage ? (
          <AuthMessage variant={submitMessage.variant}>
            {submitMessage.text}
          </AuthMessage>
        ) : null}

        <button
          type="submit"
          disabled={!canJoin || isSubmitting}
          className={buttonVariants({
            size: "lg",
            variant: "primary",
            className:
              "flex w-full gap-3 rounded-2xl text-base font-bold disabled:translate-y-0 disabled:shadow-none",
          })}
        >
          შეუერთდი ოთახს
          <DoorOpen className="h-5 w-5" aria-hidden="true" />
        </button>
      </form>
    </Card>
  );
}
