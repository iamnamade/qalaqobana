export type RoomPlayerStatus = "idle" | "ready" | "writing";

export interface RoomPlayer {
  isCurrentPlayer?: boolean;
  isSelected?: boolean;
  name: string;
  score: number;
  status: RoomPlayerStatus;
}

export type GameCategoryIcon =
  | "bird"
  | "film"
  | "food"
  | "globe"
  | "home"
  | "river"
  | "town"
  | "user"
  | "user-round"
  | "wildlife";

export type GameCategoryFieldState = "empty" | "done" | "pending";
export type GameCategoryFieldTone = "default" | "pending" | "success";

export interface GameCategoryField {
  icon: GameCategoryIcon;
  label: string;
  placeholder?: string;
  state: GameCategoryFieldState;
  tone?: GameCategoryFieldTone;
  value?: string;
}

export interface LeaderboardEntry {
  name: string;
  rank: number;
  score: number;
}

export interface ChatMessage {
  author: string;
  message: string;
  time: string;
}

export const gameRoomOverview = {
  currentLetter: "ბ",
  currentRound: "2 / 5",
  gameId: "8393",
  ping: "24 ms",
  roomCode: "QA123",
  timer: "01:18",
};

export const roomPlayers: RoomPlayer[] = [
  { isCurrentPlayer: true, name: "Luka", score: 120, status: "ready" },
  { name: "Nika", score: 90, status: "ready" },
  { name: "Mariam", score: 75, status: "ready" },
  { isSelected: true, name: "Giorgi", score: 60, status: "writing" },
  { name: "Ana", score: 45, status: "idle" },
  { name: "Levan", score: 0, status: "idle" },
];

export const gameplayFields: GameCategoryField[] = [
  { icon: "user", label: "სახელი", state: "done", value: "ბექა" },
  { icon: "user-round", label: "გვარი", state: "done", value: "ბერიძე" },
  { icon: "town", label: "ქალაქი", state: "done", value: "ბათუმი" },
  { icon: "home", label: "სოფელი", state: "done", value: "ბაკურციხე" },
  { icon: "wildlife", label: "ცხოველი", state: "done", value: "ბუ" },
  {
    icon: "bird",
    label: "ფრინველი",
    state: "done",
    tone: "success",
    value: "ბულბული",
  },
  {
    icon: "globe",
    label: "ქვეყანა",
    state: "done",
    tone: "success",
    value: "ბელგია",
  },
  {
    icon: "film",
    label: "ფილმი",
    state: "pending",
    tone: "pending",
    value: "ბორატი",
  },
  { icon: "river", label: "მდინარე", placeholder: "პასუხი...", state: "empty" },
  { icon: "food", label: "საკვები", placeholder: "პასუხი...", state: "empty" },
];

export const leaderboardEntries: LeaderboardEntry[] = [
  { name: "Luka", rank: 1, score: 120 },
  { name: "Nika", rank: 2, score: 90 },
  { name: "Mariam", rank: 3, score: 75 },
  { name: "Giorgi", rank: 4, score: 60 },
  { name: "Ana", rank: 5, score: 45 },
  { name: "Levan", rank: 6, score: 0 },
];

export const roomChatMessages: ChatMessage[] = [
  { author: "Mariam", message: "წავედით! 🎉", time: "20:31" },
  { author: "Luka", message: "წარმატებები ყველას! 💪", time: "20:31" },
  { author: "Giorgi", message: "ბრწყინვალე ბოლომდე! 🔥", time: "20:32" },
];
