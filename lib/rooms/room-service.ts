import "server-only";

import { randomInt, randomUUID } from "node:crypto";

import {
  FIXED_STOP_COUNTDOWN_SECONDS,
  GEORGIAN_GAME_LETTERS,
  ROOM_CODE_ALPHABET,
  ROOM_CODE_LENGTH,
} from "@/lib/rooms/constants";
import { getRoomStore } from "@/lib/rooms/memory-room-store";
import type {
  CreateRoomPayload,
  JoinRoomPayload,
  LeaveRoomPayload,
  Room,
  RoomApiErrorCode,
  RoomPlayer,
  RoomVisibility,
  StartRoomPayload,
  TemporaryGameState,
} from "@/types/room";

const MIN_CATEGORY_COUNT = 5;
const MAX_CATEGORY_COUNT = 10;
const MIN_PLAYER_COUNT = 2;
const MAX_PLAYER_COUNT = 10;
const MIN_ROUND_COUNT = 2;
const MAX_ROUND_COUNT = 10;
const MAX_PLAYER_NAME_LENGTH = 24;
const MAX_ROOM_CODE_GENERATION_ATTEMPTS = 256;

const allowedVisibilities = new Set<RoomVisibility>(["private", "public"]);

function cloneRoom(room: Room): Room {
  return structuredClone(room);
}

function clonePlayer(player: RoomPlayer): RoomPlayer {
  return structuredClone(player);
}

export class RoomServiceError extends Error {
  readonly code: RoomApiErrorCode;
  readonly status: number;

  constructor(code: RoomApiErrorCode, message: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export function isRoomServiceError(error: unknown): error is RoomServiceError {
  return error instanceof RoomServiceError;
}

export function normalizeRoomCode(rawCode: string): string {
  return rawCode.replace(/[^a-z0-9]/gi, "").toUpperCase();
}

export function getRoomGamePath(rawCode: string): string {
  return `/rooms/${normalizeRoomCode(rawCode)}/game`;
}

function validateRoomCode(rawCode: string): string {
  const normalizedCode = normalizeRoomCode(rawCode);

  if (normalizedCode.length !== ROOM_CODE_LENGTH) {
    throw new RoomServiceError(
      "INVALID_ROOM_CODE",
      "ოთახის კოდი არასწორია",
      400,
    );
  }

  return normalizedCode;
}

function validatePlayerName(rawName: string): string {
  const normalizedName = rawName.trim();

  if (!normalizedName) {
    throw new RoomServiceError(
      "PLAYER_NAME_REQUIRED",
      "შეიყვანე მოთამაშის სახელი",
      400,
    );
  }

  if (normalizedName.length > MAX_PLAYER_NAME_LENGTH) {
    throw new RoomServiceError(
      "PLAYER_NAME_REQUIRED",
      "მოთამაშის სახელი ძალიან გრძელია",
      400,
    );
  }

  return normalizedName;
}

function validateCategories(rawCategories: string[]): string[] {
  const cleanedCategories = rawCategories
    .map((category) => category.trim())
    .filter(
      (category, index, array) =>
        category.length > 0 && array.indexOf(category) === index,
    );

  if (
    cleanedCategories.length < MIN_CATEGORY_COUNT ||
    cleanedCategories.length > MAX_CATEGORY_COUNT
  ) {
    throw new RoomServiceError(
      "INVALID_CATEGORIES",
      "აირჩიე 5-დან 10-მდე კატეგორია",
      400,
    );
  }

  return cleanedCategories;
}

function validateIntegerOption(
  rawValue: number,
  min: number,
  max: number,
  code: RoomApiErrorCode,
  message: string,
): number {
  if (!Number.isInteger(rawValue) || rawValue < min || rawValue > max) {
    throw new RoomServiceError(code, message, 400);
  }

  return rawValue;
}

function validateVisibility(rawVisibility: string): RoomVisibility {
  if (!allowedVisibilities.has(rawVisibility as RoomVisibility)) {
    throw new RoomServiceError(
      "INVALID_VISIBILITY",
      "ოთახის ტიპი არასწორია",
      400,
    );
  }

  return rawVisibility as RoomVisibility;
}

function generateRoomCode(): string {
  const store = getRoomStore();

  for (let attempt = 0; attempt < MAX_ROOM_CODE_GENERATION_ATTEMPTS; attempt += 1) {
    let code = "";

    for (let index = 0; index < ROOM_CODE_LENGTH; index += 1) {
      const randomIndex = randomInt(0, ROOM_CODE_ALPHABET.length);
      code += ROOM_CODE_ALPHABET[randomIndex] ?? "";
    }

    if (!store.has(code)) {
      return code;
    }
  }

  throw new RoomServiceError(
    "INVALID_ROOM_CODE",
    "ოთახის კოდის გენერაცია ვერ მოხერხდა",
    500,
  );
}

function createPlayer(name: string, isHost: boolean): RoomPlayer {
  return {
    id: randomUUID(),
    isHost,
    joinedAt: new Date().toISOString(),
    name,
  };
}

function syncHostFlags(room: Room) {
  room.players = room.players.map((player) => ({
    ...player,
    isHost: player.id === room.hostPlayerId,
  }));
}

function pickRandomGeorgianLetter(excludedLetters: string[] = []): string {
  const availableLetters = GEORGIAN_GAME_LETTERS.filter(
    (letter) => !excludedLetters.includes(letter),
  );
  const alphabet =
    availableLetters.length > 0 ? availableLetters : [...GEORGIAN_GAME_LETTERS];

  return alphabet[randomInt(0, alphabet.length)] ?? GEORGIAN_GAME_LETTERS[0];
}

function createTemporaryGameState(totalRounds: number): TemporaryGameState {
  const currentLetter = pickRandomGeorgianLetter();

  return {
    currentLetter,
    currentRound: 1,
    phase: "answering",
    startedAt: new Date().toISOString(),
    totalRounds,
    usedLetters: [currentLetter],
  };
}

function findRoomOrThrow(rawCode: string): Room {
  const store = getRoomStore();
  const code = validateRoomCode(rawCode);
  const room = store.get(code);

  if (!room) {
    throw new RoomServiceError("ROOM_NOT_FOUND", "ოთახი ვერ მოიძებნა", 404);
  }

  return room;
}

export function createRoom(payload: CreateRoomPayload) {
  const hostName = validatePlayerName(payload.playerName);
  const hostPlayer = createPlayer(hostName, true);
  const room = {
    code: generateRoomCode(),
    createdAt: new Date().toISOString(),
    gameState: null,
    hostPlayerId: hostPlayer.id,
    id: randomUUID(),
    players: [hostPlayer],
    settings: {
      categories: validateCategories(payload.categories),
      maxPlayers: validateIntegerOption(
        payload.maxPlayers,
        MIN_PLAYER_COUNT,
        MAX_PLAYER_COUNT,
        "INVALID_MAX_PLAYERS",
        "მოთამაშეების რაოდენობა არასწორია",
      ),
      rounds: validateIntegerOption(
        payload.rounds,
        MIN_ROUND_COUNT,
        MAX_ROUND_COUNT,
        "INVALID_ROUNDS",
        "რაუნდების რაოდენობა არასწორია",
      ),
      stopCountdownSeconds: FIXED_STOP_COUNTDOWN_SECONDS,
      visibility: validateVisibility(payload.visibility),
    },
    status: "lobby" as const,
  } satisfies Room;

  getRoomStore().set(room.code, room);

  return {
    player: clonePlayer(hostPlayer),
    room: cloneRoom(room),
  };
}

export function getRoomByCode(rawCode: string): Room | null {
  const normalizedCode = normalizeRoomCode(rawCode);

  if (normalizedCode.length !== ROOM_CODE_LENGTH) {
    return null;
  }

  const room = getRoomStore().get(normalizedCode);

  return room ? cloneRoom(room) : null;
}

export function joinRoom(rawCode: string, payload: JoinRoomPayload) {
  const room = findRoomOrThrow(rawCode);
  const playerName = validatePlayerName(payload.playerName);

  if (room.status !== "lobby") {
    throw new RoomServiceError(
      "ROOM_NOT_JOINABLE",
      "ოთახში შესვლა ვერ მოხერხდა",
      409,
    );
  }

  if (room.players.length >= room.settings.maxPlayers) {
    throw new RoomServiceError("ROOM_FULL", "ოთახი უკვე სავსეა", 409);
  }

  const hasDuplicateName = room.players.some(
    (player) => player.name.toLocaleLowerCase() === playerName.toLocaleLowerCase(),
  );

  if (hasDuplicateName) {
    throw new RoomServiceError(
      "DUPLICATE_PLAYER_NAME",
      "ამ სახელით მოთამაშე უკვე ოთახშია",
      409,
    );
  }

  const player = createPlayer(playerName, false);
  room.players.push(player);

  return {
    player: clonePlayer(player),
    room: cloneRoom(room),
  };
}

export function leaveRoom(rawCode: string, payload: LeaveRoomPayload) {
  const room = findRoomOrThrow(rawCode);
  const playerId = payload.playerId.trim();

  if (!playerId) {
    throw new RoomServiceError(
      "ROOM_NOT_JOINABLE",
      "ოთახიდან გასვლა ვერ მოხერხდა",
      400,
    );
  }

  const playerIndex = room.players.findIndex((player) => player.id === playerId);

  if (playerIndex === -1) {
    throw new RoomServiceError("PLAYER_NOT_FOUND", "ოთახი ვერ მოიძებნა", 404);
  }

  const [removedPlayer] = room.players.splice(playerIndex, 1);

  if (room.players.length === 0) {
    getRoomStore().delete(room.code);

    return {
      removedPlayer: removedPlayer ? clonePlayer(removedPlayer) : null,
      room: null,
    };
  }

  if (removedPlayer?.id === room.hostPlayerId) {
    room.hostPlayerId = room.players[0]!.id;
    syncHostFlags(room);
  }

  return {
    removedPlayer: removedPlayer ? clonePlayer(removedPlayer) : null,
    room: cloneRoom(room),
  };
}

export function startRoom(rawCode: string, payload: StartRoomPayload) {
  const room = findRoomOrThrow(rawCode);
  const playerId = payload.playerId.trim();

  if (room.status !== "lobby") {
    throw new RoomServiceError(
      "ROOM_ALREADY_STARTED",
      "თამაშის დაწყება ვერ მოხერხდა. გთხოვ, სცადო თავიდან.",
      409,
    );
  }

  if (room.players.length < 2) {
    throw new RoomServiceError(
      "ROOM_START_REQUIRES_PLAYERS",
      "თამაშის დასაწყებად საჭიროა მინიმუმ 2 მოთამაშე.",
      400,
    );
  }

  if (!playerId || room.hostPlayerId !== playerId) {
    throw new RoomServiceError(
      "ROOM_START_FORBIDDEN",
      "თამაშის დაწყება მხოლოდ მასპინძელს შეუძლია.",
      403,
    );
  }

  const hostPlayer = room.players.find((player) => player.id === room.hostPlayerId);

  if (!hostPlayer) {
    throw new RoomServiceError(
      "ROOM_START_FORBIDDEN",
      "თამაშის დაწყება მხოლოდ მასპინძელს შეუძლია.",
      403,
    );
  }

  room.gameState = createTemporaryGameState(room.settings.rounds);
  room.status = "playing";
  syncHostFlags(room);

  return {
    destination: getRoomGamePath(room.code),
    room: cloneRoom(room),
  };
}
