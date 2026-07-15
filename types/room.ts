import { FIXED_STOP_COUNTDOWN_SECONDS } from "@/lib/rooms/constants";

export type RoomVisibility = "private" | "public";
export type RoomStatus = "lobby" | "playing" | "finished";
export type TemporaryGamePhase =
  | "answering"
  | "stop-countdown"
  | "review"
  | "finished";

export interface RoomSettings {
  categories: string[];
  maxPlayers: number;
  rounds: number;
  stopCountdownSeconds: typeof FIXED_STOP_COUNTDOWN_SECONDS;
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

export type RoomApiErrorCode =
  | "DUPLICATE_PLAYER_NAME"
  | "INVALID_BODY"
  | "INVALID_CATEGORIES"
  | "INVALID_MAX_PLAYERS"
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
  | "ROOM_START_REQUIRES_PLAYERS";

export interface RoomApiError {
  code: RoomApiErrorCode;
  message: string;
}
