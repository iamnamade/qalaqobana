"use client";

import { useMemo, useState } from "react";
import {
  Clock3,
  Copy,
  Crown,
  Flag,
  Hash,
  Info,
  LayoutGrid,
  PlayCircle,
  Square,
  UsersRound,
} from "lucide-react";

import { AuthMessage } from "@/components/auth/auth-message";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";
import type { Room } from "@/types/room";

const surfaceClassName =
  "rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,rgba(14,12,38,0.92),rgba(9,8,27,0.94))] shadow-[0_22px_64px_rgba(1,1,10,0.45)] backdrop-blur-xl";

function HeaderMetric({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-h-[3.1rem] items-center rounded-[20px] border border-white/10 bg-[rgba(11,10,31,0.68)] px-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] backdrop-blur-md",
        className,
      )}
    >
      {children}
    </div>
  );
}

interface GameRoomScreenProps {
  room: Room;
}

export function GameRoomScreen({ room }: GameRoomScreenProps) {
  const [message, setMessage] = useState<
    | {
        text: string;
        variant: "info" | "success";
      }
    | undefined
  >();
  const [answers, setAnswers] = useState<Record<string, string>>(() =>
    Object.fromEntries(room.settings.categories.map((category) => [category, ""])),
  );

  const currentLetter = room.gameState?.currentLetter ?? "ა";
  const roundLabel = room.gameState
    ? `${room.gameState.currentRound} / ${room.gameState.totalRounds}`
    : `1 / ${room.settings.rounds}`;
  const sortedPlayers = useMemo(
    () =>
      [...room.players].sort((leftPlayer, rightPlayer) =>
        leftPlayer.id === room.hostPlayerId ? -1 : rightPlayer.id === room.hostPlayerId ? 1 : 0,
      ),
    [room.hostPlayerId, room.players],
  );

  function handleAnswerChange(category: string, value: string) {
    setAnswers((currentAnswers) => ({
      ...currentAnswers,
      [category]: value,
    }));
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
        text: "კოდის კოპირება ვერ მოხერხდა",
        variant: "info",
      });
    }
  }

  function handleStopRound() {
    setMessage({
      text: "STOP countdown-ის რეალური ლოგიკა შემდეგ ეტაპზე დაემატება. ეს ეკრანი მხოლოდ local-testing flow-სთვისაა.",
      variant: "info",
    });
  }

  return (
    <div className="min-h-[100svh] bg-[radial-gradient(circle_at_top,rgba(139,92,246,0.2),transparent_28%),radial-gradient(circle_at_right_top,rgba(168,85,247,0.12),transparent_18%),linear-gradient(180deg,#070616_0%,#09081f_45%,#060616_100%)]">
      <Container className="flex min-h-[100svh] max-w-[1540px] flex-col px-4 py-4 sm:px-5 lg:px-6">
        <header
          className={cn(
            surfaceClassName,
            "flex flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between",
          )}
        >
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[radial-gradient(circle_at_top,rgba(159,103,255,0.22),rgba(66,29,146,0.18)_60%,transparent)]">
              <BrandLogo priority sizes="48px" />
            </span>
            <div>
              <p className="text-[1.8rem] font-black tracking-tight text-text-primary">
                ქალაქობანა
              </p>
              <p className="text-sm text-text-secondary">
                Temporary Local Game Screen
              </p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <HeaderMetric>
              <div className="flex w-full items-center justify-between gap-3 text-base">
                <span className="text-text-secondary">ოთახი: {room.code}</span>
                <button
                  type="button"
                  aria-label="ოთახის კოდის კოპირება"
                  onClick={handleCopyRoomCode}
                  className="text-primary-light"
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </HeaderMetric>

            <HeaderMetric className="justify-between gap-3">
              <span className="text-base text-text-secondary">ასო:</span>
              <span className="flex h-[3.2rem] w-[3.2rem] items-center justify-center rounded-full border border-primary-light/45 bg-[radial-gradient(circle_at_center,rgba(94,105,255,0.22),rgba(124,58,237,0.9)_55%,rgba(74,28,164,1))] text-[1.9rem] font-black text-text-primary shadow-[0_0_0_1px_rgba(168,85,247,0.25),0_0_28px_rgba(124,58,237,0.34)]">
                {currentLetter}
              </span>
            </HeaderMetric>

            <HeaderMetric>
              <div className="flex items-center gap-3 text-base">
                <Flag className="h-4 w-4 text-accent" aria-hidden="true" />
                <span className="text-text-secondary">რაუნდი:</span>
                <span className="font-bold text-text-primary">{roundLabel}</span>
              </div>
            </HeaderMetric>

            <HeaderMetric>
              <div className="flex items-center gap-3 text-base">
                <Clock3 className="h-4 w-4 text-primary-light" aria-hidden="true" />
                <span className="text-text-secondary">ფაზა:</span>
                <span className="font-bold text-text-primary">
                  {room.gameState?.phase === "answering" ? "პასუხები" : room.gameState?.phase}
                </span>
              </div>
            </HeaderMetric>
          </div>
        </header>

        <div className="mt-4 grid flex-1 gap-4 xl:grid-cols-[18rem_minmax(0,1fr)_20rem]">
          <Card className={cn(surfaceClassName, "p-5")}>
            <div className="flex items-center gap-3 border-b border-white/8 pb-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-primary-light/20 bg-primary/10 text-[#c995ff]">
                <UsersRound className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-xl font-bold text-text-primary">მოთამაშეები</h2>
                <p className="text-sm text-text-secondary">
                  ყველა მოთამაშე ერთსა და იმავე დროებით თამაშშია
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {sortedPlayers.map((player) => (
                <div
                  key={player.id}
                  className="rounded-[20px] border border-white/8 bg-white/[0.03] px-4 py-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[linear-gradient(180deg,rgba(124,58,237,0.94),rgba(94,44,205,0.88))] text-lg font-black text-text-primary shadow-[0_14px_32px_rgba(124,58,237,0.22)]">
                        {player.name.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <p className="font-semibold text-text-primary">{player.name}</p>
                        <p className="text-sm text-text-secondary">
                          {player.id === room.hostPlayerId ? "მასპინძელი" : "მოთამაშე"}
                        </p>
                      </div>
                    </div>

                    {player.id === room.hostPlayerId ? (
                      <Crown className="h-5 w-5 text-accent" aria-hidden="true" />
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="flex flex-col gap-4">
            <Card className={cn(surfaceClassName, "p-5")}>
              <div className="flex items-center gap-3 border-b border-white/8 pb-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-primary-light/20 bg-primary/10 text-[#c995ff]">
                  <LayoutGrid className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-xl font-bold text-text-primary">კატეგორიების პასუხები</h2>
                  <p className="text-sm text-text-secondary">
                    თითო კატეგორიაზე ერთი დროებითი input local testing-ისთვის
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-3">
                {room.settings.categories.map((category) => (
                  <div
                    key={category}
                    className="grid gap-2.5 md:grid-cols-[12rem_minmax(0,1fr)]"
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold text-text-primary">
                      <Hash className="h-4 w-4 text-primary-light" aria-hidden="true" />
                      {category}
                    </div>
                    <input
                      aria-label={category}
                      value={answers[category] ?? ""}
                      onChange={(event) =>
                        handleAnswerChange(category, event.currentTarget.value)
                      }
                      placeholder={`${currentLetter}-ზე პასუხი`}
                      className="min-h-[2.9rem] w-full rounded-[16px] border border-white/10 bg-[rgba(8,8,24,0.76)] px-4 text-[0.98rem] text-text-primary outline-none placeholder:text-text-muted focus:border-primary-light/60"
                    />
                  </div>
                ))}
              </div>
            </Card>

            <div className="grid gap-3 md:grid-cols-[1fr_1.2fr]">
              <Button
                variant="ghost"
                size="lg"
                className="min-h-[3.45rem] rounded-[20px] border-white/12 bg-[rgba(11,10,31,0.7)] px-4 text-[1rem] text-text-primary"
              >
                <PlayCircle className="mr-2 h-5 w-5 text-primary-light" aria-hidden="true" />
                შეუზღუდავი რაუნდი
              </Button>

              <Button
                variant="secondary"
                size="lg"
                onClick={handleStopRound}
                className="min-h-[3.45rem] rounded-[20px] px-4 text-[1.1rem] font-black shadow-[0_0_0_1px_rgba(168,85,247,0.18),0_18px_34px_rgba(124,58,237,0.28)]"
              >
                <Square className="mr-2.5 h-4.5 w-4.5 fill-current" aria-hidden="true" />
                STOP
              </Button>
            </div>

            {message ? <AuthMessage variant={message.variant}>{message.text}</AuthMessage> : null}
          </div>

          <div className="flex flex-col gap-4">
            <Card className={cn(surfaceClassName, "p-5")}>
              <div className="flex items-center gap-3 border-b border-white/8 pb-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-primary-light/20 bg-primary/10 text-[#c995ff]">
                  <Info className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-xl font-bold text-text-primary">დროებითი თამაში</h2>
                  <p className="text-sm text-text-secondary">
                    ეს ეკრანი ამ ეტაპზე მხოლოდ local flow-ის დასამტკიცებლად მუშაობს
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-[18px] border border-white/8 bg-white/4 px-4 py-4">
                  <p className="text-sm text-text-muted">ოთახის კოდი</p>
                  <p className="mt-2 text-lg font-bold text-text-primary">{room.code}</p>
                </div>
                <div className="rounded-[18px] border border-white/8 bg-white/4 px-4 py-4">
                  <p className="text-sm text-text-muted">არჩეული კატეგორიები</p>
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
                <div className="rounded-[18px] border border-success/20 bg-success/10 px-4 py-4 text-sm leading-7 text-[#d7f9e3]">
                  მიმდინარე რაუნდს არ აქვს დროის ლიმიტი. ცალკე 5-წამიანი STOP countdown
                  შემდგომ gameplay logic-ში დარჩება.
                </div>
              </div>
            </Card>
          </div>
        </div>
      </Container>
    </div>
  );
}
