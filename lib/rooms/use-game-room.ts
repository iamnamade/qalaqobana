"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { readRoomPlayerSession } from "@/lib/rooms/player-session";
import type { Room, TemporaryGamePhase } from "@/types/room";

const TICK_MS = 250;
const POLL_INTERVAL_MS = 2000;

export type SubmitStatus = "idle" | "submitting" | "submitted" | "error";

interface UseGameRoomOptions {
  initialRoom: Room;
}

function subscribeToSessionStore(onStoreChange: () => void) {
  window.addEventListener("focus", onStoreChange);
  window.addEventListener("storage", onStoreChange);

  return () => {
    window.removeEventListener("focus", onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function createSessionPlayerIdSnapshot(roomCode: string) {
  return function getSessionPlayerId(): string | null {
    const session = readRoomPlayerSession();

    return session && session.roomCode === roomCode
      ? session.playerId
      : null;
  };
}

/**
 * Client-side engine for the game screen:
 * - reads the local player session (external sessionStorage store)
 * - short-polls the authoritative room state
 * - exposes a 250ms `now` tick for server-timestamp countdowns
 * - owns the answers draft, auto-submit on answering end, and mutations
 */
export function useGameRoom({ initialRoom }: UseGameRoomOptions) {
  const [room, setRoom] = useState(initialRoom);
  // Start at 0 and move to real time inside an effect: client components are
  // server-rendered too, so a Date.now()-seeded state would make the server
  // HTML and the first client render disagree (hydration mismatch).
  const [now, setNow] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>("idle");

  const answersRef = useRef<Record<string, string>>({});
  const lastEditAtRef = useRef(0);
  const lastSubmitAtRef = useRef(0);
  const lastAutoSubmitKeyRef = useRef<string | null>(null);
  const bufferSubmitKeyRef = useRef<string | null>(null);
  const voteInFlightRef = useRef<Set<string>>(new Set());

  const getSessionPlayerId = useMemo(
    () => createSessionPlayerIdSnapshot(initialRoom.code),
    [initialRoom.code],
  );

  const playerId = useSyncExternalStore(
    subscribeToSessionStore,
    getSessionPlayerId,
    () => null,
  );

  const gameState = room.gameState;
  const phase: TemporaryGamePhase = gameState?.phase ?? "answering";
  const roundKey = gameState
    ? `${gameState.currentRound}:${gameState.currentLetter}`
    : "idle";

  // Reset the answers draft whenever the server flips to a new round/letter.
  // Guarded render-phase setState keeps effects free of cascading updates.
  const [lastAnswersRoundKey, setLastAnswersRoundKey] = useState(roundKey);

  if (lastAnswersRoundKey !== roundKey) {
    setLastAnswersRoundKey(roundKey);
    setAnswers(
      Object.fromEntries(
        room.settings.categories.map((category) => [category, ""]),
      ),
    );
  }

  // Keep the ref (read by auto-submit) in sync with the draft.
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  // 250ms tick drives all countdown clocks from server timestamps.
  useEffect(() => {
    setNow(Date.now());

    const intervalId = window.setInterval(() => {
      setNow(Date.now());
    }, TICK_MS);

    return () => window.clearInterval(intervalId);
  }, []);

  // Short-poll the authoritative room state while the game is running.
  // Paused during "next-round": the host triggers the next round explicitly,
  // and startNextRound swaps in fresh state (which resumes polling).
  useEffect(() => {
    if (room.status === "finished" || phase === "next-round") {
      return;
    }

    let cancelled = false;
    let timerId: number | undefined;

    const poll = async () => {
      if (cancelled) {
        return;
      }

      try {
        const response = await fetch(
          `/api/rooms/${initialRoom.code}/authoritative`,
          { cache: "no-store" },
        );

        if (response.ok && !cancelled) {
          const payload = (await response.json()) as { room: Room };

          setRoom(payload.room);
        }
      } catch {
        // Transient error; retry on the next interval.
      }

      if (!cancelled) {
        timerId = window.setTimeout(poll, POLL_INTERVAL_MS);
      }
    };

    timerId = window.setTimeout(poll, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;

      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  }, [initialRoom.code, phase, room.status]);

  const currentPlayer = useMemo(
    () => room.players.find((player) => player.id === playerId) ?? null,
    [playerId, room.players],
  );

  const setAnswer = useCallback((category: string, value: string) => {
    lastEditAtRef.current = Date.now();
    setAnswers((current) => ({ ...current, [category]: value }));
  }, []);

  const submitAnswers = useCallback(async () => {
    if (!playerId) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/rooms/${initialRoom.code}/answers`, {
        body: JSON.stringify({
          answers: answersRef.current,
          playerId,
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });

      setSubmitStatus(response.ok ? "submitted" : "error");
    } catch {
      setSubmitStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  }, [initialRoom.code, playerId]);

  // Auto-submit exactly once when answering ends (deadline reached or a
  // player pressed STOP and the buffer started).
  useEffect(() => {
    if (!playerId) {
      return;
    }

    if (lastAutoSubmitKeyRef.current === roundKey) {
      return;
    }

    const deadlineReached =
      phase === "answering" &&
      gameState?.roundEndsAt != null &&
      now >= gameState.roundEndsAt;
    const stopBufferStarted = phase === "stop-countdown";

    if (!deadlineReached && !stopBufferStarted) {
      return;
    }

    lastAutoSubmitKeyRef.current = roundKey;

    // Defer so the submit's setState runs outside this effect body.
    window.setTimeout(() => {
      lastSubmitAtRef.current = Date.now();
      void submitAnswers();
    }, 0);
  }, [
    gameState?.roundEndsAt,
    now,
    phase,
    playerId,
    roundKey,
    submitAnswers,
  ]);

  // Final flush at the STOP-buffer deadline if the player edited anything
  // after the baseline submission.
  useEffect(() => {
    if (!playerId) {
      return;
    }

    if (phase !== "stop-countdown" || gameState?.stopCountdownEndsAt == null) {
      return;
    }

    if (now < gameState.stopCountdownEndsAt) {
      return;
    }

    if (lastEditAtRef.current <= lastSubmitAtRef.current) {
      return;
    }

    const bufferKey = `${roundKey}:buffer`;

    if (bufferSubmitKeyRef.current === bufferKey) {
      return;
    }

    bufferSubmitKeyRef.current = bufferKey;

    window.setTimeout(() => {
      lastSubmitAtRef.current = Date.now();
      void submitAnswers();
    }, 0);
  }, [
    gameState?.stopCountdownEndsAt,
    now,
    phase,
    playerId,
    roundKey,
    submitAnswers,
  ]);

  const triggerStop = useCallback(async () => {
    if (!playerId) {
      return;
    }

    try {
      const response = await fetch(`/api/rooms/${initialRoom.code}/stop`, {
        body: JSON.stringify({ playerId }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });

      if (response.ok) {
        const payload = (await response.json()) as { room: Room };

        setRoom(payload.room);
      }
    } catch {
      // Polling continues; the server state remains authoritative.
    }
  }, [initialRoom.code, playerId]);

  /**
   * Decision #3: host-triggered next round. Visible to the host only while
   * the game holds on the "next-round" phase.
   */
  const startNextRound = useCallback(async () => {
    if (!playerId) {
      return false;
    }

    try {
      const response = await fetch(`/api/rooms/${initialRoom.code}/next-round`, {
        body: JSON.stringify({ playerId }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });

      if (response.ok) {
        const payload = (await response.json()) as { room: Room };

        setRoom(payload.room);

        return true;
      }

      return false;
    } catch {
      // Polling continues; the server state remains authoritative.
      return false;
    }
  }, [initialRoom.code, playerId]);

  const castVote = useCallback(
    async (category: string, targetPlayerId: string, approve: boolean) => {
      if (!playerId) {
        return false;
      }

      const voteKey = `${category}:${targetPlayerId}`;

      if (voteInFlightRef.current.has(voteKey)) {
        return false;
      }

      voteInFlightRef.current.add(voteKey);

      try {
        const response = await fetch(`/api/rooms/${initialRoom.code}/vote`, {
          body: JSON.stringify({
            approve,
            category,
            playerId,
            targetPlayerId,
          }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        });

        if (response.ok) {
          const payload = (await response.json()) as { room: Room };

          setRoom(payload.room);

          return true;
        }

        return false;
      } catch {
        return false;
      } finally {
        voteInFlightRef.current.delete(voteKey);
      }
    },
    [initialRoom.code, playerId],
  );

  return {
    answers,
    castVote,
    currentPlayer,
    isSubmitting,
    now,
    playerId,
    room,
    setAnswer,
    startNextRound,
    submitStatus,
    triggerStop,
  };
}
