export const FIXED_STOP_COUNTDOWN_SECONDS = 5 as const;
/**
 * Server-enforced time limit for the answering phase. When it expires the server
 * auto-triggers the STOP countdown for everyone.
 */
export const ROUND_DURATION_SECONDS = 90 as const;
/**
 * Safety timeout for the review phase. When all players have voted on every
 * answer the review ends early; otherwise it ends here and remaining answers
 * are resolved (tie => approved).
 */
export const REVIEW_DURATION_SECONDS = 60 as const;
export const ROOM_CODE_LENGTH = 6 as const;
export const ROOM_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789" as const;
export const ROOM_POLL_INTERVAL_MS = 2_000 as const;
export const GEORGIAN_GAME_LETTERS = [
  "ა",
  "ბ",
  "გ",
  "დ",
  "ე",
  "ვ",
  "ზ",
  "თ",
  "ი",
  "კ",
  "ლ",
  "მ",
  "ნ",
  "ო",
  "პ",
  "ჟ",
  "რ",
  "ს",
  "ტ",
  "უ",
  "ფ",
  "ქ",
  "ღ",
  "ყ",
  "შ",
  "ჩ",
  "ც",
  "ძ",
  "წ",
  "ჭ",
  "ხ",
  "ჯ",
  "ჰ",
] as const;
