export type StatisticIcon = "controller" | "globe" | "rounds" | "users";

export interface StatisticItem {
  description: string;
  icon: StatisticIcon;
  value: string;
}

export const statistics: StatisticItem[] = [
  {
    value: "12K+",
    description: "დარეგისტრირებული მოთამაშე",
    icon: "users",
  },
  {
    value: "250K+",
    description: "ჩატარებული თამაში",
    icon: "controller",
  },
  {
    value: "50K+",
    description: "დასრულებული მატჩი",
    icon: "rounds",
  },
  {
    value: "24/7",
    description: "აქტიური ხელმისაწვდომობა",
    icon: "globe",
  },
];
