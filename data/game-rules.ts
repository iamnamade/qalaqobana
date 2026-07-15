export const howToPlaySteps = [
  "შექმენი ან შეუერთდი ოთახს.",
  "მოიწვიე მეგობრები მოკლე კოდით ან ბმულით.",
  "დაელოდე შემთხვევითად არჩეულ ასოს.",
  "შეავსე კატეგორიები დროის დასრულებამდე.",
  "დააგროვე ქულები და მოიგე რაუნდები.",
];

export type RuleIcon = "clock" | "type" | "star" | "target" | "x";

export interface QuickRule {
  icon: RuleIcon;
  text: string;
}

export const quickRules: QuickRule[] = [
  {
    icon: "clock",
    text: "თითოეული რაუნდი დროშია შეზღუდული.",
  },
  {
    icon: "type",
    text: "პასუხი უნდა იწყებოდეს მოცემული ასოთი.",
  },
  {
    icon: "star",
    text: "უნიკალური სწორი პასუხი მეტ ქულას გაძლევს.",
  },
  {
    icon: "target",
    text: "განმეორებული სწორი პასუხი ნაკლებ ქულას იღებს.",
  },
  {
    icon: "x",
    text: "არასწორი პასუხი 0 ქულაა.",
  },
];
