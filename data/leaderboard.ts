export interface LeaderboardEntry {
  name: string;
  score: number;
}

export const leaderboardEntries: LeaderboardEntry[] = [
  { name: "ნიკა", score: 2450 },
  { name: "მარიამი", score: 2120 },
  { name: "გიორგი", score: 1860 },
  { name: "ლუკა", score: 1520 },
  { name: "ანა", score: 1310 },
];

export type LeaderboardViewIcon = "trophy" | "calendar" | "flame";

export interface LeaderboardView {
  description: string;
  icon: LeaderboardViewIcon;
  id: "overall" | "weekly" | "monthly";
  label: string;
}

export const leaderboardViews: LeaderboardView[] = [
  {
    id: "overall",
    label: "საერთო რეიტინგი",
    description: "ყველა დროის შედეგები",
    icon: "trophy",
  },
  {
    id: "weekly",
    label: "კვირის ლიდერები",
    description: "ბოლო 7 დღის აქტიურობა",
    icon: "calendar",
  },
  {
    id: "monthly",
    label: "თვის ლიდერები",
    description: "მიმდინარე თვის ბრძოლა",
    icon: "flame",
  },
];

export type LeaderboardAvatarTone =
  | "gold"
  | "pink"
  | "violet"
  | "blue"
  | "amber"
  | "emerald"
  | "orange";

export interface LeaderboardPlayer {
  averageScore: number;
  avatarTone: LeaderboardAvatarTone;
  gamesPlayed: number;
  name: string;
  rank: number;
  score: number;
  wins: number;
}

export const leaderboardPlayers: LeaderboardPlayer[] = [
  {
    rank: 1,
    name: "ნიკა",
    score: 2450,
    gamesPlayed: 128,
    wins: 98,
    averageScore: 312,
    avatarTone: "gold",
  },
  {
    rank: 2,
    name: "მარიამი",
    score: 2120,
    gamesPlayed: 114,
    wins: 86,
    averageScore: 298,
    avatarTone: "pink",
  },
  {
    rank: 3,
    name: "გიორგი",
    score: 1860,
    gamesPlayed: 106,
    wins: 73,
    averageScore: 264,
    avatarTone: "violet",
  },
  {
    rank: 4,
    name: "ლუკა",
    score: 1520,
    gamesPlayed: 95,
    wins: 61,
    averageScore: 241,
    avatarTone: "blue",
  },
  {
    rank: 5,
    name: "ანა",
    score: 1310,
    gamesPlayed: 83,
    wins: 52,
    averageScore: 218,
    avatarTone: "amber",
  },
  {
    rank: 6,
    name: "კახა",
    score: 1180,
    gamesPlayed: 78,
    wins: 47,
    averageScore: 202,
    avatarTone: "emerald",
  },
  {
    rank: 7,
    name: "თამარი",
    score: 1050,
    gamesPlayed: 71,
    wins: 43,
    averageScore: 186,
    avatarTone: "orange",
  },
  {
    rank: 8,
    name: "გაბრიელი",
    score: 980,
    gamesPlayed: 65,
    wins: 38,
    averageScore: 175,
    avatarTone: "violet",
  },
  {
    rank: 9,
    name: "ლიზი",
    score: 860,
    gamesPlayed: 59,
    wins: 33,
    averageScore: 163,
    avatarTone: "pink",
  },
  {
    rank: 10,
    name: "დავით",
    score: 750,
    gamesPlayed: 52,
    wins: 28,
    averageScore: 144,
    avatarTone: "blue",
  },
];

export type HighlightIcon = "star" | "target" | "flame";

export interface LeaderboardHighlight {
  icon: HighlightIcon;
  label: string;
  playerName: string;
  value: number;
}

export const leaderboardHighlights: LeaderboardHighlight[] = [
  {
    icon: "star",
    label: "ყველაზე მაღალი რეიტინგი",
    playerName: "ნიკა",
    value: 2450,
  },
  {
    icon: "target",
    label: "ყველაზე დიდი საშუალო ქულა",
    playerName: "მარიამი",
    value: 412,
  },
  {
    icon: "flame",
    label: "ყველაზე დიდი მოგების სერია",
    playerName: "გიორგი",
    value: 15,
  },
];

export const latestChampion = {
  name: "ნიკა",
  avatarTone: "gold" as const,
  summary: "მოიგო 15 თამაში",
  date: "7 ივლისი, 2026",
};
