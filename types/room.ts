import {
  FIXED_STOP_COUNTDOWN_SECONDS,
  REVIEW_DURATION_SECONDS,
  ROUND_DURATION_SECONDS,
} from "@/lib/rooms/constants";

export type RoomVisibility = "private" | "public";
export type RoomStatus = "lobby" | "playing" | "finished";
export type TemporaryGamePhase =
  | "answering"
  | "stop-countdown"
  | "review"
  | "next-round"
  | "game-over";

export interface RoomSettings {
  categories: string[];
  maxPlayers: number;
  rounds: number;
  roundDurationSeconds: typeof ROUND_DURATION_SECONDS;
  stopCountdownSeconds: typeof FIXED_STOP_COUNTDOWN_SECONDS;
  reviewDurationSeconds: typeof REVIEW_DURATION_SECONDS;
  visibility: RoomVisibility;
}

export interface RoomPlayer {
  id: string;
  isHost: boolean;
  joinedAt: string;
  name: string;
}

export interface TemporaryGameState {
  currentLetter: string;
  currentRound: number;
  phase: TemporaryGamePhase;
  startedAt: string;
  totalRounds: number;
  usedLetters: string[];
  /** Server epoch ms when the current answering phase began. */
  roundStartedAt: number;
  /**
   * Server epoch ms deadline for answering (and later for the stop countdown).
   * Drives all client countdown clocks.
   */
  roundEndsAt: number | null;
  stopTriggeredBy: string | null;
  stopCountdownEndsAt: number | null;
  /** Server epoch ms deadline for the review (voting) phase. */
  reviewEndsAt: number | null;
  /** Cumulative scores keyed by playerId, updated after each round. */
  scores: Record<string, number>;
}

export interface RoundAnswer {
  playerId: string;
  category: string;
  rawAnswer: string;
  normalizedAnswer: string;
  isInvalidLetter: boolean;
  /** Votes keyed by voter playerId; true = approve, false = reject. */
  votes: Record<string, boolean>;
  isApproved: boolean | null;
  score: number | null;
}

export interface RoundAnswers {
  byCategory: Record<string, RoundAnswer[]>;
}

/** Snapshot of one finished round, kept for the round-end scoreboard. */
export interface RoundResults {
  byCategory: Record<string, RoundAnswer[]>;
  /** Points earned this round, keyed by playerId. */
  roundScores: Record<string, number>;
}

export interface Room {
  code: string;
  createdAt: string;
  gameState: TemporaryGameState | null;
  hostPlayerId: string;
  id: string;
  players: RoomPlayer[];
  settings: RoomSettings;
  status: RoomStatus;
  roundAnswers: RoundAnswers | null;
  lastRoundResults: RoundResults | null;
}

export interface CreateRoomPayload {
  categories: string[];
  maxPlayers: number;
  playerName: string;
  rounds: number;
  visibility: RoomVisibility;
}

export interface JoinRoomPayload {
  playerName: string;
}

export interface LeaveRoomPayload {
  playerId: string;
}

export interface StartRoomPayload {
  playerId: string;
}

export interface SubmitAnswersPayload {
  playerId: string;
  answers: Record<string, string>;
}

export interface StopPayload {
  playerId: string;
}

export interface NextRoundPayload {
  playerId: string;
}

export interface VotePayload {
  playerId: string;
  targetPlayerId: string;
  category: string;
  approve: boolean;
}

export type RoomApiErrorCode =
  | "ANSWER_ALREADY_SUBMITTED"
  | "DUPLICATE_PLAYER_NAME"
  | "INVALID_ANSWER"
  | "INVALID_BODY"
  | "INVALID_CATEGORIES"
  | "INVALID_MAX_PLAYERS"
  | "INVALID_PHASE"
  | "INVALID_ROUNDS"
  | "INVALID_ROOM_CODE"
  | "INVALID_VISIBILITY"
  | "PLAYER_NAME_REQUIRED"
  | "PLAYER_NOT_FOUND"
  | "ROOM_ALREADY_STARTED"
  | "ROOM_FULL"
  | "ROOM_NOT_FOUND"
  | "ROOM_NOT_JOINABLE"
  | "ROOM_START_FORBIDDEN"
  | "ROOM_START_REQUIRES_PLAYERS"
  | "STORE_UNAVAILABLE"
  | "NEXT_ROUND_FORBIDDEN"
  | "VOTE_ALREADY_CAST"
  | "VOTE_FOR_OWN_ANSWER";

export interface RoomApiError {
  code: RoomApiErrorCode;
  message: string;
}
