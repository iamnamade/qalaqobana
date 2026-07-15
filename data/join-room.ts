export type JoinInfoIcon = "clock" | "sparkles" | "target" | "users";
export type JoinFlowIcon = "code" | "user" | "door" | "gamepad";

export interface JoinInfoCard {
  description: string;
  icon: JoinInfoIcon;
  title: string;
}

export interface JoinFlowStep {
  description: string;
  icon: JoinFlowIcon;
  title: string;
}

export const joinInfoCards: JoinInfoCard[] = [
  {
    icon: "users",
    title: "ოთახის ინფორმაცია",
    description:
      "2–10 მოთამაშე, 10 კატეგორია, 5-წამიანი ტაიმერი და ავტომატური ქულების დათვლა.",
  },
  {
    icon: "target",
    title: "რატომ შევქმნა ანგარიში?",
    description:
      "XP, Levels, Leaderboard, History, Achievements და Statistics მომავალშიც შენს პროფილზე დარჩება.",
  },
  {
    icon: "sparkles",
    title: "სტუმრის რეჟიმი",
    description:
      "სტუმარს შეუძლია მეგობრებთან ერთად თამაში, თუმცა პროგრესი და მიღწევები არ შეინახება.",
  },
];

export const guestWarnings = [
  "ქულები არ შეინახება",
  "Level არ გაიზრდება",
  "Rating არ შეიცვლება",
  "თამაშის ისტორია არ შეინახება",
  "მიღწევები არ შეინახება",
] as const;

export const joinFlowSteps: JoinFlowStep[] = [
  {
    icon: "code",
    title: "შეიყვანე ოთახის კოდი",
    description: "მოკლე კოდი ოთახის მფლობელთან მიიღე",
  },
  {
    icon: "user",
    title: "შედი ანგარიშით ან გააგრძელე სტუმრად",
    description: "აირჩიე შენთვის სასურველი შეერთების გზა",
  },
  {
    icon: "door",
    title: "შეუერთდი ოთახს",
    description: "დადასტურე ლობი და შედი სათამაშო სესიაში",
  },
  {
    icon: "gamepad",
    title: "დაელოდე თამაშის დაწყებას",
    description: "როგორც კი ყველა მოთამაშე შეგროვდება, თამაში დაიწყება",
  },
] as const;

export const mockProfile = {
  activeLabel: "ანგარიში აქტიურია",
  avatarFallback: "LK",
  level: 18,
  nickname: "Luka",
  rating: 2140,
};
