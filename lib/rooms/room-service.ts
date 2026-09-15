import "server-only";

import { randomInt, randomUUID } from "node:crypto";

import {
  FIXED_STOP_COUNTDOWN_SECONDS,
  GEORGIAN_GAME_LETTERS,
  REVIEW_DURATION_SECONDS,
  ROOM_CODE_ALPHABET,
  ROOM_CODE_LENGTH,
  ROUND_DURATION_SECONDS,
} from "@/lib/rooms/constants";
import { getRoomStore } from "@/lib/rooms/memory-room-store";
import type {
  CreateRoomPayload,
  JoinRoomPayload,
  LeaveRoomPayload,
  NextRoundPayload,
  RoundAnswer,
  RoundAnswers,
  Room,
  RoomApiErrorCode,
  RoomPlayer,
  RoomVisibility,
  StartRoomPayload,
  StopPayload,
  SubmitAnswersPayload,
  TemporaryGameState,
  VotePayload,
} from "@/types/room";

/**
 * Submissions that arrive just after the stop-countdown deadline (network
 * latency) are still accepted so last-buffer edits are not lost.
 */
const SUBMIT_GRACE_MS = 1500;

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

  for (
    let attempt = 0;
    attempt < MAX_ROOM_CODE_GENERATION_ATTEMPTS;
    attempt += 1
  ) {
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
    availableLetters.length > 0
      ? availableLetters
      : [...GEORGIAN_GAME_LETTERS];

  return alphabet[randomInt(0, alphabet.length)] ?? GEORGIAN_GAME_LETTERS[0];
}

function buildScores(room: Room): Record<string, number> {
  return Object.fromEntries(room.players.map((player) => [player.id, 0]));
}

function createTemporaryGameState(totalRounds: number): TemporaryGameState {
  const currentLetter = pickRandomGeorgianLetter();
  const now = Date.now();

  return {
    currentLetter,
    currentRound: 1,
    phase: "answering",
    startedAt: new Date().toISOString(),
    totalRounds,
    usedLetters: [currentLetter],
    roundStartedAt: now,
    roundEndsAt: now + ROUND_DURATION_SECONDS * 1000,
    stopTriggeredBy: null,
    stopCountdownEndsAt: null,
    reviewEndsAt: null,
    scores: {},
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

function normalizeGeorgianAnswer(rawAnswer: string): string {
  if (typeof rawAnswer !== "string") {
    return "";
  }

  return rawAnswer.trim().normalize("NFC");
}

function isAnswerStartingWithCurrentLetter(
  normalizedAnswer: string,
  currentLetter: string,
): boolean {
  if (!normalizedAnswer || !currentLetter) {
    return false;
  }

  return normalizedAnswer.startsWith(currentLetter);
}

function buildEmptyRoundAnswers(categories: string[]): RoundAnswers {
  const byCategory: Record<string, RoundAnswer[]> = Object.fromEntries(
    categories.map((category) => [category, []]),
  );

  return { byCategory };
}

function ensureRoundAnswers(room: Room): RoundAnswers {
  if (!room.roundAnswers) {
    room.roundAnswers = buildEmptyRoundAnswers(room.settings.categories);
  }

  return room.roundAnswers;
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
      roundDurationSeconds: ROUND_DURATION_SECONDS,
      stopCountdownSeconds: FIXED_STOP_COUNTDOWN_SECONDS,
      reviewDurationSeconds: REVIEW_DURATION_SECONDS,
      visibility: validateVisibility(payload.visibility),
    },
    status: "lobby" as const,
    roundAnswers: null,
    lastRoundResults: null,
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
    (player) =>
      player.name.toLocaleLowerCase() === playerName.toLocaleLowerCase(),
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

  const hostPlayer = room.players.find(
    (player) => player.id === room.hostPlayerId,
  );

  if (!hostPlayer) {
    throw new RoomServiceError(
      "ROOM_START_FORBIDDEN",
      "თამაშის დაწყება მხოლოდ მასპინძელს შეუძლია.",
      403,
    );
  }

  room.gameState = createTemporaryGameState(room.settings.rounds);
  room.gameState.scores = buildScores(room);
  room.status = "playing";
  room.roundAnswers = buildEmptyRoundAnswers(room.settings.categories);
  room.lastRoundResults = null;
  syncHostFlags(room);

  return {
    destination: getRoomGamePath(room.code),
    room: cloneRoom(room),
  };
}

function requirePlayingRoom(rawCode: string): {
  room: Room;
  gameState: TemporaryGameState;
} {
  const room = findRoomOrThrow(rawCode);

  if (room.status !== "playing" || !room.gameState) {
    throw new RoomServiceError(
      "ROOM_ALREADY_STARTED",
      "თამაში აქტიური არაა",
      409,
    );
  }

  return { room, gameState: room.gameState };
}

function requirePlayerId(room: Room, rawPlayerId: string): string {
  const playerId = rawPlayerId.trim();

  if (!playerId || !room.players.some((player) => player.id === playerId)) {
    throw new RoomServiceError(
      "PLAYER_NOT_FOUND",
      "მოთამაშე არ მოიძებნა",
      404,
    );
  }

  return playerId;
}

/**
 * Lazy phase advancement driven entirely by server timestamps. Called by every
 * game-facing read/write so state is always consistent, regardless of which
 * route got hit first.
 *
 * answering --(STOP pressed | roundEndsAt reached)--> stop-countdown
 * stop-countdown --(stopCountdownEndsAt reached)--> review
 * review --(all votes in | reviewEndsAt reached)--> scoring -> next-round | game-over
 * next-round --(host clicks "Next Round")--> answering (see beginNextRound)
 */
function advancePhase(room: Room): Room {
  if (!room.gameState) {
    return room;
  }

  const gameState = room.gameState;
  const now = Date.now();

  if (gameState.phase === "next-round") {
    // Host decides when the next round starts — no timer, no auto-advance.
    return room;
  }

  if (gameState.phase === "answering") {
    if (gameState.roundEndsAt !== null && now >= gameState.roundEndsAt) {
      // Auto-STOP: the round deadline expired; give everyone the fixed buffer.
      gameState.phase = "stop-countdown";
      gameState.stopTriggeredBy = null;
      gameState.stopCountdownEndsAt =
        gameState.roundEndsAt + FIXED_STOP_COUNTDOWN_SECONDS * 1000;
      gameState.roundEndsAt = gameState.stopCountdownEndsAt;
    } else {
      return room;
    }
  }

  if (gameState.phase === "stop-countdown") {
    if (
      gameState.stopCountdownEndsAt === null ||
      now < gameState.stopCountdownEndsAt
    ) {
      return room;
    }

    gameState.phase = "review";
    gameState.roundEndsAt = null;
    gameState.reviewEndsAt = now + REVIEW_DURATION_SECONDS * 1000;
  }

  if (gameState.phase === "review") {
    const reviewDeadlineReached =
      gameState.reviewEndsAt !== null && now >= gameState.reviewEndsAt;

    if (!reviewDeadlineReached && !allReviewVotesCast(room)) {
      return room;
    }

    finalizeRoundScoring(room, gameState);

    room.lastRoundResults = {
      byCategory: structuredClone(room.roundAnswers?.byCategory ?? {}),
      roundScores: sumRoundScores(room),
    };

    if (gameState.currentRound >= gameState.totalRounds) {
      gameState.phase = "game-over";
      room.status = "finished";
      room.roundAnswers = null;
      gameState.roundEndsAt = null;
      gameState.reviewEndsAt = null;
      gameState.stopTriggeredBy = null;
      gameState.stopCountdownEndsAt = null;
      return room;
    }

    // Hold on the scoreboard; the host starts the next round explicitly via
    // beginNextRound (decision #3).
    gameState.phase = "next-round";
    gameState.roundEndsAt = null;
    gameState.reviewEndsAt = null;
    gameState.stopTriggeredBy = null;
    gameState.stopCountdownEndsAt = null;

    return room;
  }

  return room;
}

function allReviewVotesCast(room: Room): boolean {
  if (!room.roundAnswers) {
    return true;
  }

  const otherPlayerCount = Math.max(room.players.length - 1, 0);

  if (otherPlayerCount === 0) {
    return true;
  }

  for (const category of room.settings.categories) {
    for (const answer of room.roundAnswers.byCategory[category] ?? []) {
      if (Object.keys(answer.votes).length < otherPlayerCount) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Scoring rules:
 * - rejected / empty / wrong starting letter => 0
 * - approved and unique across players in the category => 10
 * - approved but duplicate of another approved answer => 5
 * Ties in voting (equal approve/reject) count as approved.
 */
function finalizeRoundScoring(
  room: Room,
  gameState: TemporaryGameState,
): void {
  const roundAnswers = ensureRoundAnswers(room);

  for (const category of room.settings.categories) {
    const answersInCategory = roundAnswers.byCategory[category] ?? [];

    for (const answer of answersInCategory) {
      const hasText = answer.normalizedAnswer.length > 0;

      if (answer.isInvalidLetter || !hasText) {
        answer.isApproved = false;
        answer.score = 0;
        continue;
      }

      const approveCount = Object.values(answer.votes).filter(Boolean).length;
      const rejectCount = Object.values(answer.votes).filter((v) => !v).length;

      answer.isApproved = rejectCount <= approveCount;
      answer.score = null;
    }

    const approvedAnswerTexts = answersInCategory
      .filter((answer) => answer.isApproved)
      .map((answer) => answer.normalizedAnswer);

    for (const answer of answersInCategory) {
      if (answer.isApproved !== true) {
        answer.score = 0;
        continue;
      }

      const duplicateCount = approvedAnswerTexts.filter(
        (text) => text === answer.normalizedAnswer,
      ).length;

      answer.score = duplicateCount > 1 ? 5 : 10;
    }
  }

  for (const player of room.players) {
    let roundScore = 0;

    for (const category of room.settings.categories) {
      const playerAnswer = (roundAnswers.byCategory[category] ?? []).find(
        (answer) => answer.playerId === player.id,
      );

      if (playerAnswer?.score) {
        roundScore += playerAnswer.score;
      }
    }

    gameState.scores[player.id] = (gameState.scores[player.id] ?? 0) + roundScore;
  }
}

function sumRoundScores(room: Room): Record<string, number> {
  const roundScores: Record<string, number> = {};

  for (const category of room.settings.categories) {
    for (const answer of room.roundAnswers?.byCategory[category] ?? []) {
      roundScores[answer.playerId] =
        (roundScores[answer.playerId] ?? 0) + (answer.score ?? 0);
    }
  }

  return roundScores;
}

function startNextRound(
  room: Room,
  gameState: TemporaryGameState,
  now: number,
): void {
  const nextLetter = pickRandomGeorgianLetter(gameState.usedLetters);

  gameState.phase = "answering";
  gameState.currentRound += 1;
  gameState.currentLetter = nextLetter;
  gameState.usedLetters.push(nextLetter);
  gameState.roundStartedAt = now;
  gameState.roundEndsAt = now + ROUND_DURATION_SECONDS * 1000;
  gameState.stopTriggeredBy = null;
  gameState.stopCountdownEndsAt = null;
  gameState.reviewEndsAt = null;
  room.roundAnswers = buildEmptyRoundAnswers(room.settings.categories);
}

export function getRoomForGameClient(rawCode: string): Room {
  const room = findRoomOrThrow(rawCode);

  if (room.status !== "playing" && room.status !== "finished") {
    return cloneRoom(room);
  }

  return cloneRoom(advancePhase(room));
}

export function submitAnswers(
  rawCode: string,
  payload: SubmitAnswersPayload,
): { room: Room; submittedCount: number } {
  const { room, gameState } = requirePlayingRoom(rawCode);
  const previousPhase = gameState.phase;
  const stopCountdownEndsAtBefore = gameState.stopCountdownEndsAt;

  advancePhase(room);

  const withinStopBufferGrace =
    previousPhase === "stop-countdown" &&
    gameState.phase === "review" &&
    stopCountdownEndsAtBefore !== null &&
    Date.now() <= stopCountdownEndsAtBefore + SUBMIT_GRACE_MS;

  if (
    gameState.phase !== "answering" &&
    gameState.phase !== "stop-countdown" &&
    !withinStopBufferGrace
  ) {
    throw new RoomServiceError(
      "INVALID_PHASE",
      "პასუხების შეტანა ამ ფაზაში არ შეიძლება",
      409,
    );
  }

  const playerId = requirePlayerId(room, payload.playerId);
  const roundAnswers = ensureRoundAnswers(room);

  let submittedCount = 0;

  for (const category of room.settings.categories) {
    const rawValue = payload.answers[category];
    const rawAnswer = typeof rawValue === "string" ? rawValue : "";
    const normalizedAnswer = normalizeGeorgianAnswer(rawAnswer);
    const isInvalidLetter = !isAnswerStartingWithCurrentLetter(
      normalizedAnswer,
      gameState.currentLetter,
    );

    const existing = roundAnswers.byCategory[category]?.find(
      (answer) => answer.playerId === playerId,
    );

    if (existing) {
      existing.rawAnswer = rawAnswer;
      existing.normalizedAnswer = normalizedAnswer;
      existing.isInvalidLetter = isInvalidLetter;
    } else {
      roundAnswers.byCategory[category]!.push({
        playerId,
        category,
        rawAnswer,
        normalizedAnswer,
        isInvalidLetter,
        votes: {},
        isApproved: null,
        score: null,
      });
    }

    submittedCount += 1;
  }

  return {
    room: cloneRoom(room),
    submittedCount,
  };
}

export function triggerStop(rawCode: string, payload: StopPayload): Room {
  const { room, gameState } = requirePlayingRoom(rawCode);

  advancePhase(room);

  if (gameState.phase !== "answering") {
    throw new RoomServiceError(
      "INVALID_PHASE",
      "STOP ღილაკი მხოლოდ პასუხების ფაზაში მუშაობს",
      409,
    );
  }

  const playerId = requirePlayerId(room, payload.playerId);
  const now = Date.now();
  const stopCountdownSeconds =
    room.settings.stopCountdownSeconds ?? FIXED_STOP_COUNTDOWN_SECONDS;

  gameState.phase = "stop-countdown";
  gameState.stopTriggeredBy = playerId;
  gameState.stopCountdownEndsAt = now + stopCountdownSeconds * 1000;
  gameState.roundEndsAt = gameState.stopCountdownEndsAt;

  return cloneRoom(room);
}

/**
 * Decision #3 (Phase 1): the host explicitly advances to the next round from
 * the post-review scoreboard. Only the host may press it, and only while the
 * game is holding on the "next-round" phase.
 */
export function beginNextRound(
  rawCode: string,
  payload: NextRoundPayload,
): Room {
  const { room, gameState } = requirePlayingRoom(rawCode);

  if (gameState.phase !== "next-round") {
    throw new RoomServiceError(
      "INVALID_PHASE",
      "შემდეგი რაუნდის დაწყება ამ ფაზაში არ შეიძლება",
      409,
    );
  }

  const playerId = requirePlayerId(room, payload.playerId);

  if (playerId !== room.hostPlayerId) {
    throw new RoomServiceError(
      "NEXT_ROUND_FORBIDDEN",
      "შემდეგ რაუნდზე გადასვლა მხოლოდ მასპინძელს შეუძლია.",
      403,
    );
  }

  startNextRound(room, gameState, Date.now());

  return cloneRoom(room);
}

export function castVote(
  rawCode: string,
  payload: VotePayload,
): { room: Room; finalized: boolean } {
  const { room, gameState } = requirePlayingRoom(rawCode);

  advancePhase(room);

  const playerId = requirePlayerId(room, payload.playerId);

  if (gameState.phase !== "review") {
    throw new RoomServiceError(
      "INVALID_PHASE",
      "ხმის მიცემა მხოლოდ მიმოხილვის ფაზაში შეიძლება",
      409,
    );
  }

  const category = payload.category.trim();

  if (!category || !room.settings.categories.includes(category)) {
    throw new RoomServiceError("INVALID_BODY", "კატეგორია არასწორია", 400);
  }

  if (payload.targetPlayerId === playerId) {
    throw new RoomServiceError(
      "VOTE_FOR_OWN_ANSWER",
      "საკუთარ პასუხზე ხმის მიცემა არ შეიძლება",
      400,
    );
  }

  const targetAnswer = room.roundAnswers?.byCategory[category]?.find(
    (answer) => answer.playerId === payload.targetPlayerId,
  );

  if (!targetAnswer) {
    throw new RoomServiceError(
      "INVALID_BODY",
      "პასუხი არ მოიძებნა",
      404,
    );
  }

  if (targetAnswer.votes[playerId] !== undefined) {
    throw new RoomServiceError(
      "VOTE_ALREADY_CAST",
      "ამ პასუხზე უკვე მიგიცია ხმა",
      409,
    );
  }

  targetAnswer.votes[playerId] = payload.approve;

  const wasFinalized = gameState.phase;

  advancePhase(room);

  return {
    room: cloneRoom(room),
    finalized: wasFinalized !== room.gameState?.phase,
  };
}
