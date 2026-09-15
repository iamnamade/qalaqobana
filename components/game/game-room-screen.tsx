"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Copy,
  Crown,
  Hash,
  Info,
  LayoutGrid,
  Play,
  Square,
  Trophy,
  UsersRound,
} from "lucide-react";

import { AuthMessage } from "@/components/auth/auth-message";
import { BrandLogo } from "@/components/shared/brand-logo";
import { ReviewPanel } from "@/components/game/review-panel";
import {
  Scoreboard,
  type ScoreboardEntry,
} from "@/components/game/scoreboard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import {
  FIXED_STOP_COUNTDOWN_SECONDS,
  ROUND_DURATION_SECONDS,
} from "@/lib/rooms/constants";
import { useGameRoom } from "@/lib/rooms/use-game-room";
import type {
  RoundAnswer,
  Room,
  TemporaryGamePhase,
} from "@/types/room";
import { cn } from "@/lib/utils";

const surfaceClassName =
  "rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,rgba(14,12,38,0.92),rgba(9,8,27,0.94))] shadow-[0_22px_64px_rgba(1,1,10,0.45)] backdrop-blur-xl";

type ScreenMessage =
  | {
      text: string;
      variant: "error" | "info" | "success";
    }
  | undefined;

interface GameRoomScreenProps {
  room: Room;
}

function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.ceil(Math.max(remainingMs, 0) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function phaseLabel(phase: TemporaryGamePhase): string {
  switch (phase) {
    case "answering":
      return "პასუხები";
    case "stop-countdown":
      return "სტოპის ათვლა";
    case "review":
      return "მიმოხილვა";
    case "next-round":
      return "რაუნდის შედეგები";
    case "game-over":
      return "თამაში დასრულდა";
  }
}

export function GameRoomScreen({ room: initialRoom }: GameRoomScreenProps) {
  const {
    answers,
    castVote,
    currentPlayer,
    now,
    playerId,
    room,
    setAnswer,
    startNextRound,
    submitStatus,
    triggerStop,
  } = useGameRoom({ initialRoom });

  const [message, setMessage] = useState<ScreenMessage>(undefined);
  const [isStartingNextRound, setIsStartingNextRound] = useState(false);

  const gameState = room.gameState;
  const phase: TemporaryGamePhase = gameState?.phase ?? "answering";
  const currentLetter = gameState?.currentLetter ?? "ა";
  const categories = room.settings.categories;

  // Review votes this client has already cast, derived from server state.
  const votedKeys = useMemo(() => {
    const keys = new Set<string>();

    if (!playerId) {
      return keys;
    }

    for (const category of categories) {
      for (const answer of room.roundAnswers?.byCategory[category] ?? []) {
        if (answer.votes[playerId] !== undefined) {
          keys.add(`${category}:${answer.playerId}`);
        }
      }
    }

    return keys;
  }, [categories, playerId, room.roundAnswers]);

  const sortedPlayers = useMemo(
    () =>
      [...room.players].sort(
        (left, right) =>
          (right.id === room.hostPlayerId ? 1 : 0) -
          (left.id === room.hostPlayerId ? 1 : 0),
      ),
    [room.hostPlayerId, room.players],
  );

  const playerNameById = useMemo(() => {
    const map: Record<string, string> = {};

    for (const player of room.players) {
      map[player.id] =
        player.id === playerId ? `${player.name} (შენ)` : player.name;
    }

    return map;
  }, [playerId, room.players]);

  const scoreboardEntries: ScoreboardEntry[] = useMemo(
    () =>
      room.players
        .map((player) => ({
          id: player.id,
          isCurrentPlayer: player.id === playerId,
          name: player.name,
          score: gameState?.scores?.[player.id] ?? 0,
        }))
        .sort(
          (left, right) =>
            right.score - left.score || left.name.localeCompare(right.name),
        ),
    [gameState?.scores, playerId, room.players],
  );

  // ---------- Countdown math, strictly from server timestamps ----------

  const isDeadlinePending =
    phase === "answering" || phase === "stop-countdown";

  // `now` is 0 until the first tick effect runs, so clocks render "—" for a
  // single frame instead of a bogus raw-epoch difference (SSR-safe).
  const deadlineMs =
    isDeadlinePending && gameState?.roundEndsAt != null && now > 0
      ? gameState.roundEndsAt - now
      : null;

  const reviewRemainingMs =
    phase === "review" && gameState?.reviewEndsAt != null && now > 0
      ? gameState.reviewEndsAt - now
      : null;

  const reviewSecondsLeft =
    reviewRemainingMs === null
      ? null
      : Math.max(0, Math.ceil(reviewRemainingMs / 1000));

  const hasAutoStopped =
    phase === "stop-countdown" && gameState?.stopTriggeredBy === null;

  // ---------- Auto-submit + polling live in useGameRoom ----------


  // ---------- Review data ----------

  const reviewSource: Record<string, RoundAnswer[]> | null =
    phase === "review"
      ? room.roundAnswers?.byCategory ?? null
      : room.lastRoundResults?.byCategory ?? null;

  const reviewVotingActive = phase === "review";

  // ---------- Handlers ----------

  async function handleCopyRoomCode() {
    try {
      await navigator.clipboard.writeText(room.code);
      setMessage({ text: "ოთახის კოდი დაკოპირდა", variant: "success" });
    } catch {
      setMessage({ text: "კოდის კოპირება ვერ მოხერხდა", variant: "info" });
    }
  }

  async function handleStopRound() {
    if (phase !== "answering") {
      return;
    }

    await triggerStop();
  }

  function isHost(): boolean {
    return playerId !== null && playerId === room.hostPlayerId;
  }

  async function handleStartNextRound() {
    if (phase !== "next-round" || isStartingNextRound || !isHost()) {
      return;
    }

    setIsStartingNextRound(true);

    try {
      await startNextRound();
    } finally {
      setIsStartingNextRound(false);
    }
  }

  function handleVote(category: string, targetPlayerId: string, approve: boolean) {
    if (!playerId) {
      return;
    }

    const voteKey = `${category}:${targetPlayerId}`;

    if (votedKeys.has(voteKey)) {
      return;
    }

    void castVote(category, targetPlayerId, approve);
  }

  async function handleBackToLobby() {
    try {
      await navigator.clipboard.writeText(room.code);
    } catch {
      // Clipboard is best-effort here.
    }

    window.location.href = `/rooms/${room.code}`;
  }

  // ---------- Render helpers ----------

  const canAnswer = phase === "answering" || phase === "stop-countdown";

  if (phase === "next-round" || phase === "game-over") {
    const isHostNextRound = phase === "next-round" && isHost();
    return (
      <div className="min-h-[100svh] bg-[radial-gradient(circle_at_top,rgba(139,92,246,0.2),transparent_28%),radial-gradient(circle_at_right_top,rgba(168,85,247,0.12),transparent_18%),linear-gradient(180deg,#070616_0%,#09081f_45%,#060616_100%)]">
        <Container className="flex min-h-[100svh] max-w-[1100px] flex-col gap-5 px-4 py-6 sm:px-5 lg:px-6">
          <header className={cn(surfaceClassName, "px-5 py-4")}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[radial-gradient(circle_at_top,rgba(159,103,255,0.22),rgba(66,29,146,0.18)_60%,transparent)]">
                  <BrandLogo priority sizes="48px" />
                </span>
                <div>
                  <p className="text-2xl font-black tracking-tight text-text-primary">
                    {phase === "game-over"
                      ? "თამაში დასრულდა 🎉"
                      : `რაუნდი ${gameState?.currentRound ?? 1} დასრულდა`}
                  </p>
                  <p className="text-sm text-text-secondary">
                    {phase === "game-over"
                      ? `საბოლოო შედეგები · ოთახი ${room.code}`
                      : isHostNextRound
                        ? "დააჭირე „შემდეგი რაუნდი“-ს გასაგრძელებლად"
                        : "მასპინძელი იწყებს შემდეგ რაუნდს..."}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm text-text-secondary">
                <Clock3 className="h-4 w-4" aria-hidden="true" />
                —
              </div>
            </div>
          </header>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <Scoreboard
              title={
                phase === "game-over" ? "საბოლოო ცხრილი" : "დაგროვილი ქულები"
              }
              entries={scoreboardEntries}
            />

            <div className="space-y-5">
              {phase === "next-round" ? (
                isHostNextRound ? (
                  <Button
                    size="lg"
                    variant="secondary"
                    disabled={isStartingNextRound}
                    onClick={handleStartNextRound}
                    className="w-full rounded-[20px]"
                  >
                    <Play className="mr-2 h-5 w-5" aria-hidden="true" />
                    {isStartingNextRound
                      ? "რაუნდი იწყება..."
                      : `შემდეგი რაუნდი (${(gameState?.currentRound ?? 1) + 1}/${gameState?.totalRounds ?? room.settings.rounds})`}
                  </Button>
                ) : (
                  <div className="rounded-[22px] border border-primary-light/18 bg-primary/10 px-4 py-4 text-sm leading-7 text-text-secondary">
                    გთხოვთ მოიცადოთ — მასპინძელი იწყებს შემდეგ რაუნდს.
                  </div>
                )
              ) : null}

              {room.lastRoundResults ? (
                <Card className="rounded-[24px] border border-white/10 bg-[rgba(11,10,31,0.78)] p-5">
                  <h3 className="text-lg font-bold text-text-primary">
                    ქულები ამ რაუნდში
                  </h3>
                  <div className="mt-3 space-y-2">
                    {room.players
                      .map((player) => ({
                        id: player.id,
                        name: player.name,
                        score: room.lastRoundResults?.roundScores[player.id] ?? 0,
                      }))
                      .sort((left, right) => right.score - left.score)
                      .map((entry) => (
                        <div
                          key={entry.id}
                          className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-2.5"
                        >
                          <span className="text-sm font-semibold text-text-primary">
                            {playerNameById[entry.id] ?? entry.name}
                          </span>
                          <span className="text-sm font-black text-text-primary">
                            +{entry.score}
                          </span>
                        </div>
                      ))}
                  </div>
                </Card>
              ) : null}

              <ReviewPanel
                byCategory={room.lastRoundResults?.byCategory ?? {}}
                categories={categories}
                isVotingActive={false}
                onVote={handleVote}
                playerId={playerId}
                playerNameById={playerNameById}
                votedKeys={votedKeys}
              />
            </div>
          </div>

          {phase === "game-over" ? (
            <Button
              size="lg"
              variant="secondary"
              onClick={handleBackToLobby}
              className="rounded-[20px]"
            >
              <Trophy className="mr-2 h-5 w-5" aria-hidden="true" />
              ლობიში დაბრუნება
            </Button>
          ) : null}
        </Container>
      </div>
    );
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
                {currentPlayer ? currentPlayer.name : "სტუმარი"} ·{" "}
                {phaseLabel(phase)}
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
                <Hash className="h-4 w-4 text-accent" aria-hidden="true" />
                <span className="text-text-secondary">რაუნდი:</span>
                <span className="font-bold text-text-primary">
                  {gameState
                    ? `${gameState.currentRound} / ${gameState.totalRounds}`
                    : `1 / ${room.settings.rounds}`}
                </span>
              </div>
            </HeaderMetric>

            <HeaderMetric>
              <div className="flex items-center gap-3 text-base">
                <Clock3 className="h-4 w-4 text-primary-light" aria-hidden="true" />
                <span className="text-text-secondary">
                  {phase === "review" ? "მიმოხილვა:" : "დრო:"}
                </span>
                <span
                  className={cn(
                    "font-black tabular-nums text-text-primary",
                    deadlineMs !== null &&
                      deadlineMs <= 10_000 &&
                      "animate-pulse text-[#ffd1d1]",
                  )}
                >
                  {phase === "review"
                    ? reviewSecondsLeft !== null
                      ? `${reviewSecondsLeft}წმ`
                      : "—"
                    : deadlineMs !== null
                      ? formatCountdown(deadlineMs)
                      : "—"}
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
                  ცოცხალი ქულები მიმდინარე თამაშიდან
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {sortedPlayers.map((player) => (
                <div
                  key={player.id}
                  className={cn(
                    "rounded-[20px] border px-4 py-4",
                    player.id === playerId
                      ? "border-primary-light/28 bg-primary/10"
                      : "border-white/8 bg-white/[0.03]",
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[linear-gradient(180deg,rgba(124,58,237,0.94),rgba(94,44,205,0.88))] text-lg font-black text-text-primary shadow-[0_14px_32px_rgba(124,58,237,0.22)]">
                        {player.name.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <p className="font-semibold text-text-primary">
                          {player.name}
                          {player.id === playerId ? " (შენ)" : ""}
                        </p>
                        <p className="text-sm text-text-secondary">
                          {player.id === room.hostPlayerId
                            ? "მასპინძელი"
                            : "მოთამაშე"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-lg font-black text-text-primary">
                        {gameState?.scores?.[player.id] ?? 0}
                      </span>
                      {player.id === room.hostPlayerId ? (
                        <Crown className="h-5 w-5 text-accent" aria-hidden="true" />
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="flex flex-col gap-4">
            {reviewVotingActive ? (
              <section className="space-y-4">
                <div className={cn(surfaceClassName, "p-5")}>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-text-primary">
                        მიმოხილვა — შეამოწმე მოწინააღმდეგეების პასუხები
                      </h2>
                      <p className="mt-1 text-sm text-text-secondary">
                        დაადასტურე ან უარყავი თითოეული პასუხი. ფაზა მთავრდება,
                        როცა ყველა ხმა შემოვა ან დრო ამოიწურება.
                      </p>
                    </div>
                    {reviewSecondsLeft !== null ? (
                      <span className="rounded-full border border-primary-light/25 bg-primary/10 px-4 py-2 text-sm font-bold tabular-nums text-text-primary">
                        {reviewSecondsLeft}წმ
                      </span>
                    ) : null}
                  </div>
                </div>

                <ReviewPanel
                  byCategory={reviewSource ?? {}}
                  categories={categories}
                  isVotingActive
                  onVote={handleVote}
                  playerId={playerId}
                  playerNameById={playerNameById}
                  votedKeys={votedKeys}
                />
              </section>
            ) : (
              <Card className={cn(surfaceClassName, "p-5")}>
                <div className="flex items-center gap-3 border-b border-white/8 pb-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-primary-light/20 bg-primary/10 text-[#c995ff]">
                    <LayoutGrid className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-xl font-bold text-text-primary">
                      კატეგორიების პასუხები
                    </h2>
                    <p className="text-sm text-text-secondary">
                      {phase === "stop-countdown"
                        ? `დრო იწურება — ბოლო ${FIXED_STOP_COUNTDOWN_SECONDS} წამი!`
                        : hasAutoStopped
                          ? "დრო ამოიწურა — პასუხები ავტომატურად გაიგზავნა"
                          : `შეავსე პასუხები „${currentLetter}“-ზე`}
                    </p>
                  </div>
                  {canAnswer && deadlineMs !== null ? (
                    <span className="ml-auto rounded-full border border-primary-light/25 bg-primary/10 px-4 py-2 text-sm font-bold tabular-nums text-text-primary">
                      {formatCountdown(deadlineMs)}
                    </span>
                  ) : null}
                </div>

                <div className="mt-4 grid gap-3">
                  {categories.map((category) => {
                    const value = answers[category] ?? "";
                    const wrongLetter =
                      value.trim().length > 0 &&
                      !value.trim().startsWith(currentLetter);

                    return (
                      <div
                        key={category}
                        className="grid gap-2.5 md:grid-cols-[12rem_minmax(0,1fr)]"
                      >
                        <div className="flex items-center gap-2 text-sm font-semibold text-text-primary">
                          <Hash className="h-4 w-4 text-primary-light" aria-hidden="true" />
                          {category}
                        </div>
                        <div className="relative">
                          <input
                            aria-label={category}
                            value={value}
                            disabled={!canAnswer}
                            onChange={(event) =>
                              setAnswer(category, event.currentTarget.value)
                            }
                            placeholder={`${currentLetter}-ზე პასუხი`}
                            className={cn(
                              "min-h-[2.9rem] w-full rounded-[16px] border bg-[rgba(8,8,24,0.76)] px-4 text-[0.98rem] text-text-primary outline-none placeholder:text-text-muted focus:border-primary-light/60 disabled:opacity-60",
                              wrongLetter ? "border-danger/60" : "border-white/10",
                            )}
                          />
                          {wrongLetter ? (
                            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#ffd1d1]">
                              უნდა იწყებოდეს „{currentLetter}“-ზე
                            </span>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {submitStatus === "error" ? (
                  <p className="mt-3 text-sm text-[#ffd1d1]">
                    პასუხების გაგზავნა ვერ მოხერხდა — სცადე ხელახლა.
                  </p>
                ) : null}
              </Card>
            )}

            {!reviewVotingActive ? (
              <div className="grid gap-3 md:grid-cols-[1fr_1.2fr]">
                <Button
                  variant="ghost"
                  size="lg"
                  disabled
                  className="min-h-[3.45rem] rounded-[20px] border-white/12 bg-[rgba(11,10,31,0.7)] px-4 text-[1rem] text-text-primary"
                >
                  <CheckCircle2 className="mr-2 h-5 w-5 text-primary-light" aria-hidden="true" />
                  {phase === "stop-countdown"
                    ? "პასუხები ილოკება..."
                    : `ავტო-გაგზავნა ${Math.floor(ROUND_DURATION_SECONDS / 60)}:${String(ROUND_DURATION_SECONDS % 60).padStart(2, "0")}-ზე`}
                </Button>

                <Button
                  variant="secondary"
                  size="lg"
                  disabled={phase !== "answering" || !playerId}
                  onClick={handleStopRound}
                  className="min-h-[3.45rem] rounded-[20px] px-4 text-[1.1rem] font-black shadow-[0_0_0_1px_rgba(168,85,247,0.18),0_18px_34px_rgba(124,58,237,0.28)]"
                >
                  <Square className="mr-2.5 h-4.5 w-4.5 fill-current" aria-hidden="true" />
                  STOP
                </Button>
              </div>
            ) : null}

            {message ? (
              <AuthMessage variant={message.variant}>{message.text}</AuthMessage>
            ) : null}
          </div>

          <div className="flex flex-col gap-4">
            <Card className={cn(surfaceClassName, "p-5")}>
              <div className="flex items-center gap-3 border-b border-white/8 pb-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-primary-light/20 bg-primary/10 text-[#c995ff]">
                  <Info className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-xl font-bold text-text-primary">
                    მიმდინარე მდგომარეობა
                  </h2>
                  <p className="text-sm text-text-secondary">
                    {phaseLabel(phase)}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-[18px] border border-white/8 bg-white/4 px-4 py-4">
                  <p className="text-sm text-text-muted">ფაზა</p>
                  <p className="mt-1 text-lg font-bold text-text-primary">
                    {phaseLabel(phase)}
                  </p>
                </div>

                <div className="rounded-[18px] border border-white/8 bg-white/4 px-4 py-4">
                  <p className="text-sm text-text-muted">ასო</p>
                  <p className="mt-1 text-lg font-bold text-text-primary">
                    {currentLetter}
                  </p>
                </div>

                {phase === "review" ? (
                  <div className="rounded-[18px] border border-primary-light/20 bg-primary/10 px-4 py-4 text-sm leading-6 text-[#e5d6ff]">
                    ხმები ითვლება ავტომატურად. თანაბარი ხმები პასუხს
                    დაადასტურებულად თვლის.
                  </div>
                ) : (
                  <div className="rounded-[18px] border border-success/20 bg-success/10 px-4 py-4 text-sm leading-6 text-[#d7f9e3]">
                    ქულები: უნიკალური და დადასტურებული პასუხი +10,
                    გამეორებული +5, უარყოფილი/ცარიელი/არასწორი ასო 0.
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </Container>
    </div>
  );
}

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
