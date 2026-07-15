export type FeatureIcon = "users" | "trophy" | "zap" | "shield";

export interface GameFeature {
  title: string;
  description: string;
  icon: FeatureIcon;
}

export const gameFeatures: GameFeature[] = [
  {
    title: "2–10 მოთამაშე",
    description: "ითამაშეთ მეგობრებთან ერთად ერთ ოთახში.",
    icon: "users",
  },
  {
    title: "ქულები და რეიტინგი",
    description: "დააგროვე ქულები და აიწიე საერთო ლიდერბორდზე.",
    icon: "trophy",
  },
  {
    title: "სწრაფი რაუნდები",
    description: "თითოეული რაუნდი დროშია შეზღუდული და დინამიკური.",
    icon: "zap",
  },
  {
    title: "სუფთა და სამართლიანი",
    description: "ყველასთვის გასაგები წესები და სტაბილური გამოცდილება.",
    icon: "shield",
  },
];
