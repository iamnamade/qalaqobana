import type { Metadata } from "next";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  BadgeCheck,
  Bird,
  Bot,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clapperboard,
  Globe2,
  House,
  Leaf,
  Lock,
  PawPrint,
  Power,
  Sparkles,
  Star,
  ThumbsDown,
  ThumbsUp,
  Trophy,
  UserRound,
  UsersRound,
  Waves,
  XCircle,
} from "lucide-react";

import { SiteFrame } from "@/components/layout/site-frame";
import { DecorativeCityBackground } from "@/components/shared/decorative-city-background";
import { SectionHeading } from "@/components/shared/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "თამაშის წესები — ქალაქობანა",
  description:
    "გაიგე ქალაქობანას თამაშის სრული წესები, ქულების სისტემა და თამაშის მექანიკა.",
};

const categories: {
  icon: LucideIcon;
  label: string;
  summary?: boolean;
}[] = [
  { icon: UserRound, label: "სახელი" },
  { icon: UsersRound, label: "გვარი" },
  { icon: Building2, label: "ქალაქი" },
  { icon: House, label: "სოფელი" },
  { icon: Leaf, label: "მცენარე" },
  { icon: PawPrint, label: "ცხოველი" },
  { icon: Bird, label: "ფრინველი" },
  { icon: Globe2, label: "ქვეყანა" },
  { icon: Clapperboard, label: "ფილმი" },
  { icon: Waves, label: "მდინარე" },
  { icon: Trophy, label: "ჯამი", summary: true },
];

const letterSelectionSteps = [
  "რაუნდის დაწყებისას სისტემა შემთხვევით ირჩევს ქართული ანბანის ერთ ასოს.",
  "თითოეული გამოყენებული ასო ინახება მიმდინარე თამაშისთვის.",
  "ერთი და იგივე ასო აღარ უნდა განმეორდეს.",
];

const roundFlowSteps = [
  "როდესაც რომელიმე მოთამაშე დააჭერს ღილაკს „სტოპ!“, ყველასთვის იწყება 5-წამიანი ტაიმერი.",
  "ამ დროის განმავლობაში მოთამაშეებს შეუძლიათ დარჩენილი ველების დასრულება.",
  "5 წამის გასვლის შემდეგ ყველა ველი ავტომატურად იბლოკება.",
];

const scoreCards: {
  accent?: boolean;
  description: string;
  points: string;
  title: string;
  icon: LucideIcon;
}[] = [
  {
    points: "5 ქულა",
    title: "დამთხვევა",
    description:
      "თუ ორ ან მეტ მოთამაშეს ერთი და იგივე სწორი პასუხი აქვს.",
    icon: UsersRound,
  },
  {
    points: "10 ქულა",
    title: "სწორი პასუხი",
    description:
      "თუ პასუხი სწორია და განსხვავდება სხვა მოთამაშეების პასუხებისგან.",
    icon: Star,
  },
  {
    points: "15 ქულა",
    title: "უნიკალური პასუხი",
    description:
      "თუ პასუხი სწორია და სხვა მოთამაშეებს ეს ველი საერთოდ ცარიელი აქვთ.",
    accent: true,
    icon: Trophy,
  },
  {
    points: "0 ქულა",
    title: "არასწორი ან ცარიელი",
    description:
      "თუ ველი ცარიელია, პასუხი არასწორია ან სიტყვა საერთოდ არ არსებობს.",
    icon: XCircle,
  },
];

const scoringExamples = [
  {
    letter: "ბ",
    playerA: "ბათუმი",
    playerB: "ბათუმი",
    result: "ორივე მოთამაშე იღებს 5 ქულას",
  },
  {
    letter: "ბ",
    playerA: "ბორჯომი",
    playerB: "ბათუმი",
    result: "ორივე სწორი პასუხი 10 ქულად ითვლება",
  },
  {
    letter: "ბ",
    playerA: "ბახმარო",
    playerB: "—",
    result: "მოთამაშე A იღებს 15 ქულას",
  },
];

const faqItems = [
  {
    question: "რა ხდება თუ ინტერნეტი გამიწყდა?",
    answer:
      "დროის სიჩქარე და პასუხების გაგზავნა მოთამაშის კავშირის სტაბილურობაზეა დამოკიდებული. თუ კავშირი დაიკარგა, ბოლო წარმატებით გაგზავნილი პასუხები რჩება, ხოლო დაუსრულებელი ველები შეიძლება ჩაითვალოს ცარიელად.",
  },
  {
    question: "რა ხდება თუ სიტყვა არ არსებობს?",
    answer:
      "თუ სიტყვა ლექსიკონში ან ავტომატურ შემოწმებაში ვერ დადასტურდა, ეს ველი ითვლება არასწორად და მოთამაშე იღებს 0 ქულას.",
  },
  {
    question: "რატომ მივიღე 0 ქულა?",
    answer:
      "0 ქულა ენიჭება ცარიელ ველს, არასწორად დაწერილ პასუხს, არარსებულ სიტყვას ან პასუხს, რომელიც არ იწყება მიმდინარე ასოთი.",
  },
  {
    question: "როგორ ითვლება ქულები?",
    answer:
      "სისტემა ადარებს ყველა მოთამაშის პასუხს თითოეული კატეგორიის მიხედვით. დამთხვევები 5 ქულაა, განსხვავებული სწორი პასუხები 10 ქულა, ხოლო უნიკალური სწორი პასუხი 15 ქულას იძლევა.",
  },
  {
    question: "რამდენი მოთამაშე შეიძლება იყოს?",
    answer:
      "არსებულ დიზაინში ერთი ოთახი მხარს უჭერს პატარა მეგობრულ ჯგუფებს, რათა რაუნდები სწრაფად, მკაფიოდ და კონკურენტულად მიმდინარეობდეს.",
  },
];

function StepBadge({ value }: { value: number }) {
  return (
    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-primary-light/30 bg-[radial-gradient(circle_at_top,rgba(159,103,255,0.55),rgba(82,35,171,0.9))] text-lg font-black text-text-primary shadow-[0_12px_28px_rgba(124,58,237,0.24)]">
      {value}
    </span>
  );
}

export default function RulesPage() {
  return (
    <SiteFrame activeItemId="rules">
      <section className="relative overflow-hidden pb-16 pt-8 lg:pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[30rem] overflow-hidden lg:h-[32rem]"
        >
          <DecorativeCityBackground />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,7,29,0.14)_0%,rgba(8,7,29,0.24)_18%,rgba(8,7,29,0.76)_100%)]"
        />

        <Container className="relative z-10">
          <section
            aria-labelledby="rules-hero-title"
            className="mx-auto max-w-4xl pt-4 text-center sm:pt-6 lg:pt-10"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-4 py-2 text-sm font-semibold text-accent">
              <Trophy className="h-4 w-4" aria-hidden="true" />
              5 წუთში წასაკითხი
            </div>

            <div className="relative mx-auto mt-6 flex h-24 w-24 items-center justify-center rounded-[30px] border border-primary-light/28 bg-[radial-gradient(circle_at_top,rgba(255,208,84,0.3),rgba(124,58,237,0.16)_45%,rgba(15,12,46,0.95))] shadow-[0_24px_64px_rgba(124,58,237,0.28)]">
              <div className="absolute inset-2 rounded-[24px] border border-white/10 bg-[radial-gradient(circle_at_top,rgba(124,58,237,0.24),rgba(14,11,46,0.94))]" />
              <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-[radial-gradient(circle_at_top,#ffdc79,#fbbf24_58%,#8f5200)] text-background shadow-[0_16px_34px_rgba(251,191,36,0.3)]">
                <Trophy className="h-7 w-7" aria-hidden="true" />
              </div>
            </div>

            <h1
              id="rules-hero-title"
              className="mt-7 text-[clamp(2.8rem,7vw,5rem)] font-black tracking-tight text-text-primary"
            >
              თამაშის წესები
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-text-secondary sm:text-lg">
              გაიგე თამაშის წესები, დააგროვე მეტი ქულა და გახდი საუკეთესო
              მოთამაშე.
            </p>
          </section>

          <div className="mt-10 space-y-8">
            <section aria-labelledby="rules-categories-title">
              <Card className="overflow-hidden p-6 sm:p-7 lg:p-8">
                <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr] xl:items-start">
                  <div className="space-y-5">
                    <StepBadge value={1} />
                    <SectionHeading
                      titleId="rules-categories-title"
                      title="კატეგორიები"
                      description="თამაშში გამოიყენება 10 ძირითადი კატეგორია."
                    />

                    <div className="rounded-[24px] border border-[var(--border)] bg-white/4 p-5">
                      <p className="text-sm leading-7 text-text-secondary sm:text-base">
                        თითოეული ასო 10 სხვადასხვა თემაში მოწმდება. რაც უფრო
                        მეტ სწორ ველს ავსებ, მით უფრო სწრაფად აგროვებ ქულებს და
                        ლიდერბორდზეც მაღლა ადიხარ.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-4">
                    {categories.map((category) => {
                      const Icon = category.icon;

                      return (
                        <div
                          key={category.label}
                          className={cn(
                            "rounded-[24px] border px-4 py-4",
                            category.summary
                              ? "border-accent/35 bg-accent/10 shadow-[0_12px_30px_rgba(251,191,36,0.14)]"
                              : "border-[var(--border)] bg-white/4",
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-12 w-12 items-center justify-center rounded-2xl border",
                              category.summary
                                ? "border-accent/40 bg-accent/16 text-accent"
                                : "border-primary-light/20 bg-primary/10 text-[#c995ff]",
                            )}
                          >
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <p className="mt-4 font-semibold text-text-primary">
                            {category.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 rounded-[24px] border border-primary-light/16 bg-primary/8 px-4 py-4 text-sm leading-7 text-text-secondary sm:px-5">
                  ყველა კატეგორიის შევსება სავალდებულო არ არის, თუმცა მეტი სწორი
                  პასუხი ნიშნავს მეტ ქულას.
                </div>
              </Card>
            </section>

            <section aria-labelledby="rules-letter-title">
              <Card className="overflow-hidden p-6 sm:p-7 lg:p-8">
                <div className="grid gap-6 xl:grid-cols-[1.02fr_0.7fr_0.9fr]">
                  <div className="space-y-5">
                    <StepBadge value={2} />
                    <SectionHeading
                      titleId="rules-letter-title"
                      title="ასოს არჩევა"
                      description="სისტემა ასოს არჩევას მართავს ისე, რომ ყოველი ახალი რაუნდი განსხვავებული და სამართლიანი იყოს."
                    />

                    <ol className="space-y-3">
                      {letterSelectionSteps.map((step, index) => (
                        <li
                          key={step}
                          className="flex items-start gap-4 rounded-[24px] border border-[var(--border)] bg-white/4 px-4 py-4"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/28 text-sm font-bold text-text-primary">
                            {index + 1}
                          </span>
                          <p className="text-sm leading-7 text-text-secondary">
                            {step}
                          </p>
                        </li>
                      ))}
                    </ol>

                    <div className="rounded-[24px] border border-accent/22 bg-accent/10 px-5 py-4">
                      <p className="text-sm font-semibold text-accent">
                        მნიშვნელოვანი წესი
                      </p>
                      <p className="mt-2 text-sm leading-7 text-text-secondary">
                        ერთი და იგივე ასო აღარ უნდა განმეორდეს, რათა თამაში
                        კონკურენტული და მრავალფეროვანი დარჩეს.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-[28px] border border-primary-light/20 bg-[linear-gradient(180deg,rgba(25,18,74,0.94),rgba(17,13,52,0.96))] p-5 shadow-[0_20px_48px_rgba(6,4,20,0.32)] sm:p-6">
                    <p className="text-center text-sm font-medium text-text-muted">
                      არჩეული ასო
                    </p>
                    <div className="mt-6 flex justify-center">
                      <div className="flex h-40 w-40 items-center justify-center rounded-[30px] border border-primary-light/28 bg-[radial-gradient(circle_at_top,rgba(170,112,255,0.55),rgba(88,42,180,0.78)_58%,rgba(22,18,63,0.96))] text-[4.25rem] font-black text-text-primary shadow-[0_24px_60px_rgba(124,58,237,0.3)]">
                        ბ
                      </div>
                    </div>
                    <p className="mt-6 text-center text-sm leading-7 text-text-secondary">
                      ახალი რაუნდი იწყება მხოლოდ მაშინ, როცა ყველა მოთამაშისთვის
                      ერთი და იგივე საწყისი ასო დადასტურდება.
                    </p>
                  </div>

                  <div className="rounded-[28px] border border-primary-light/20 bg-[linear-gradient(180deg,rgba(18,16,57,0.96),rgba(12,9,40,0.98))] p-5 sm:p-6">
                    <div className="flex items-start gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-primary-light/24 bg-primary/12 text-[#c995ff]">
                        <ThumbsUp className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-xl font-bold text-text-primary">
                          Vote სისტემა
                        </h3>
                        <p className="mt-2 text-sm leading-7 text-text-secondary">
                          თუ იშვიათ შემთხვევაში იგივე ასო ისევ ამოვიდა,
                          მოთამაშეებს გამოუჩნდებათ Vote ფანჯარა.
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 space-y-3">
                      <div className="flex items-center justify-between rounded-2xl border border-[#2ebd7f]/30 bg-[#2ebd7f]/10 px-4 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2ebd7f]/18 text-[#70e0aa]">
                            <ThumbsUp className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span className="font-semibold text-[#bbf4d3]">
                            ვითამაშოთ
                          </span>
                        </div>
                        <span className="text-sm text-[#d7ffea]">7 ხმა</span>
                      </div>

                      <div className="flex items-center justify-between rounded-2xl border border-[#ff5d7a]/24 bg-[#ff5d7a]/10 px-4 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ff5d7a]/16 text-[#ff97ab]">
                            <ThumbsDown className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span className="font-semibold text-[#ffd2da]">
                            ახალი ასო
                          </span>
                        </div>
                        <span className="text-sm text-[#ffd9e0]">3 ხმა</span>
                      </div>
                    </div>

                    <p className="mt-5 text-sm leading-7 text-text-secondary">
                      თუ მოთამაშეთა უმრავლესობა აირჩევს ახალ ასოს, სისტემა
                      ავტომატურად დაატრიალებს ახალ შემთხვევით ასოს.
                    </p>
                  </div>
                </div>
              </Card>
            </section>

            <section aria-labelledby="rules-round-title">
              <Card className="overflow-hidden p-6 sm:p-7 lg:p-8">
                <div className="grid gap-6 xl:grid-cols-[0.95fr_0.8fr_0.95fr]">
                  <div className="space-y-5">
                    <StepBadge value={3} />
                    <SectionHeading
                      titleId="rules-round-title"
                      title="რაუნდის დასრულება"
                      description="როდესაც რომელიმე მოთამაშე დააჭერს ღილაკს „სტოპ!“, თამაში შედის ბოლო სწრაფ ფაზაში."
                    />

                    <div className="inline-flex w-fit items-center gap-3 rounded-full border border-[#ff7d7d]/25 bg-[#ff5f5f]/10 px-4 py-2 text-sm font-semibold text-[#ffb1b1]">
                      <Power className="h-4 w-4" aria-hidden="true" />
                      სტოპ!
                    </div>

                    <ul className="space-y-3">
                      {roundFlowSteps.map((step, index) => (
                        <li
                          key={step}
                          className="flex items-start gap-4 rounded-[24px] border border-[var(--border)] bg-white/4 px-4 py-4"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/28 text-sm font-bold text-text-primary">
                            {index + 1}
                          </span>
                          <p className="text-sm leading-7 text-text-secondary">
                            {step}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-[28px] border border-[var(--border)] bg-white/4 p-5 sm:p-6">
                    <p className="text-center text-sm font-medium text-text-muted">
                      ბოლო 5 წამი
                    </p>

                    <div className="mx-auto mt-6 flex h-52 w-52 items-center justify-center rounded-full bg-[conic-gradient(from_180deg_at_50%_50%,#ff6868_0deg,#ff6868_265deg,rgba(255,255,255,0.09)_265deg,rgba(255,255,255,0.09)_360deg)] p-3 shadow-[0_24px_60px_rgba(255,92,92,0.14)]">
                      <div className="flex h-full w-full flex-col items-center justify-center rounded-full border border-white/8 bg-[linear-gradient(180deg,rgba(15,12,46,0.96),rgba(10,8,34,0.98))]">
                        <span className="text-[3.7rem] font-black leading-none text-[#ff7878]">
                          5
                        </span>
                        <span className="mt-2 text-sm font-semibold uppercase tracking-[0.22em] text-text-secondary">
                          წამი
                        </span>
                      </div>
                    </div>

                    <p className="mt-6 text-center text-sm leading-7 text-text-secondary">
                      ამ დროის განმავლობაში მოთამაშეებს შეუძლიათ დარჩენილი
                      ველების დასრულება.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-[28px] border border-[var(--border)] bg-white/4 p-5 sm:p-6">
                      <p className="text-sm font-semibold text-text-primary">
                        ველების ბლოკირება
                      </p>

                      <div className="mt-4 overflow-hidden rounded-2xl border border-[var(--border)]">
                        <div className="grid grid-cols-[1.2fr_repeat(3,minmax(0,1fr))] border-b border-[var(--border)] bg-white/4 text-center text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">
                          <span className="px-3 py-3 text-left">მოთამაშე</span>
                          <span className="px-2 py-3">A</span>
                          <span className="px-2 py-3">B</span>
                          <span className="px-2 py-3">C</span>
                        </div>

                        {["სახელი", "გვარი", "ქალაქი", "სოფელი", "..."].map(
                          (label, index) => (
                            <div
                              key={label}
                              className={cn(
                                "grid grid-cols-[1.2fr_repeat(3,minmax(0,1fr))] text-sm text-text-secondary",
                                index > 0 && "border-t border-[var(--border)]",
                              )}
                            >
                              <span className="px-3 py-3 text-text-primary">
                                {label}
                              </span>
                              {["A", "B", "C"].map((player) => (
                                <span
                                  key={player + label}
                                  className="flex items-center justify-center px-2 py-3"
                                >
                                  <Lock
                                    className="h-4 w-4 text-text-muted"
                                    aria-hidden="true"
                                  />
                                </span>
                              ))}
                            </div>
                          ),
                        )}
                      </div>
                    </div>

                    <div className="rounded-[28px] border border-[#ff8a6c]/28 bg-[#ff8a6c]/10 px-5 py-4">
                      <div className="flex items-start gap-3">
                        <AlertTriangle
                          className="mt-0.5 h-5 w-5 shrink-0 text-[#ffc0af]"
                          aria-hidden="true"
                        />
                        <p className="text-sm leading-7 text-[#ffd9cf]">
                          ინტერნეტის სიჩქარე და ბეჭდვის სისწრაფე მოთამაშის
                          პასუხისმგებლობაა.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </section>

            <section aria-labelledby="rules-validation-title">
              <Card className="overflow-hidden p-6 sm:p-7 lg:p-8">
                <div className="grid gap-6 xl:grid-cols-[0.96fr_1.04fr]">
                  <div className="space-y-5">
                    <StepBadge value={4} />
                    <SectionHeading
                      titleId="rules-validation-title"
                      title="პასუხების შემოწმება"
                      description="სწორი პასუხი უნდა იწყებოდეს სწორ ასოზე, იწერებოდეს უშეცდომოდ და არსებობდეს ლექსიკონში."
                    />

                    <div className="space-y-3 rounded-[28px] border border-[var(--border)] bg-white/4 p-5">
                      <div className="flex items-center justify-between rounded-2xl border border-[#2ebd7f]/26 bg-[#2ebd7f]/10 px-4 py-4">
                        <div>
                          <p className="text-sm font-semibold text-[#b8f2d0]">
                            სწორი
                          </p>
                          <p className="mt-2 text-2xl font-black text-text-primary">
                            თბილისი
                          </p>
                        </div>
                        <CheckCircle2
                          className="h-7 w-7 text-[#6fe0a9]"
                          aria-hidden="true"
                        />
                      </div>

                      <div className="flex items-center justify-between rounded-2xl border border-[#ff6b7b]/24 bg-[#ff6b7b]/10 px-4 py-4">
                        <div>
                          <p className="text-sm font-semibold text-[#ffd3d9]">
                            არასწორი
                          </p>
                          <p className="mt-2 text-2xl font-black text-text-primary">
                            თბილის
                          </p>
                        </div>
                        <XCircle
                          className="h-7 w-7 text-[#ff8c9b]"
                          aria-hidden="true"
                        />
                      </div>

                      <p className="text-sm leading-7 text-text-secondary">
                        თუ სიტყვას თუნდაც ერთი ასო აკლია, ველი ითვლება
                        არასწორად და მოთამაშე იღებს 0 ქულას.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-[28px] border border-primary-light/18 bg-primary/10 p-5 sm:p-6">
                      <div className="flex items-start gap-3">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-primary-light/20 bg-primary/14 text-[#c995ff]">
                          <Bot className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                          <h3 className="text-xl font-bold text-text-primary">
                            AI / ლექსიკონის შემოწმება
                          </h3>
                          <p className="mt-2 text-sm leading-7 text-text-secondary">
                            ყველა პასუხი ავტომატურად მოწმდება ქართული სიტყვების
                            ბაზით ან AI სისტემით. თუ სიტყვა არ არსებობს,
                            მოთამაშე იღებს 0 ქულას.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-[24px] border border-[var(--border)] bg-white/4 p-5">
                        <p className="text-sm font-semibold text-text-primary">
                          სწორად ჩაწერე
                        </p>
                        <p className="mt-3 text-sm leading-7 text-text-secondary">
                          ასო, მართლწერა და სრული სიტყვა ერთნაირად მნიშვნელოვანია
                          ყველა კატეგორიაში.
                        </p>
                      </div>

                      <div className="rounded-[24px] border border-[var(--border)] bg-white/4 p-5">
                        <p className="text-sm font-semibold text-text-primary">
                          ავტომატური ქულა
                        </p>
                        <p className="mt-3 text-sm leading-7 text-text-secondary">
                          ვალიდაცია თითოეული ველის შედეგს მაშინვე გადასცემს
                          ქულების სისტემას.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </section>

            <section aria-labelledby="rules-scoring-title">
              <Card className="overflow-hidden p-6 sm:p-7 lg:p-8">
                <div className="space-y-6">
                  <div className="space-y-5">
                    <StepBadge value={5} />
                    <SectionHeading
                      titleId="rules-scoring-title"
                      title="ქულების სისტემა"
                      description="თითოეულ ველს თავისი ღირებულება აქვს. შედეგი დამოკიდებულია სისწორეზე, უნიკალურობაზე და სხვა მოთამაშეების პასუხებზე."
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {scoreCards.map((card) => {
                      const Icon = card.icon;

                      return (
                        <div
                          key={card.points}
                          className={cn(
                            "rounded-[28px] border p-5 sm:p-6",
                            card.accent
                              ? "border-accent/36 bg-[linear-gradient(180deg,rgba(251,191,36,0.14),rgba(18,16,57,0.96))] shadow-[0_22px_50px_rgba(251,191,36,0.12)]"
                              : "border-[var(--border)] bg-white/4",
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-12 w-12 items-center justify-center rounded-2xl border",
                              card.accent
                                ? "border-accent/40 bg-accent/16 text-accent"
                                : "border-primary-light/20 bg-primary/10 text-[#c995ff]",
                            )}
                          >
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>

                          <p
                            className={cn(
                              "mt-5 text-3xl font-black tracking-tight",
                              card.accent ? "text-accent" : "text-text-primary",
                            )}
                          >
                            {card.points}
                          </p>
                          <h3 className="mt-2 text-lg font-bold text-text-primary">
                            {card.title}
                          </h3>
                          <p className="mt-3 text-sm leading-7 text-text-secondary">
                            {card.description}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid gap-4 xl:grid-cols-[0.88fr_1.12fr]">
                    <div className="rounded-[28px] border border-[var(--border)] bg-white/4 p-5 sm:p-6">
                      <div className="flex items-start gap-3">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-accent/30 bg-accent/12 text-accent">
                          <BadgeCheck className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                          <h3 className="text-xl font-bold text-text-primary">
                            მაგალითები
                          </h3>
                          <p className="mt-2 text-sm leading-7 text-text-secondary">
                            ერთი და იგივე ასოზე განსხვავებული პასუხები სხვადასხვანაირ
                            ქულას იძლევა.
                          </p>
                        </div>
                      </div>

                      <ul className="mt-5 space-y-3">
                        {scoringExamples.map((example, index) => (
                          <li
                            key={example.playerA + example.result}
                            className="rounded-2xl border border-[var(--border)] bg-[rgba(14,11,46,0.72)] px-4 py-4"
                          >
                            <p className="text-sm font-semibold text-text-primary">
                              მაგალითი {index + 1} · ასო {example.letter}
                            </p>
                            <p className="mt-2 text-sm leading-7 text-text-secondary">
                              A: {example.playerA} · B: {example.playerB}
                            </p>
                            <p className="mt-2 text-sm font-medium text-accent">
                              {example.result}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-[28px] border border-[var(--border)] bg-white/4 p-5 sm:p-6">
                      <div className="hidden md:block">
                        <table className="w-full border-separate border-spacing-0 overflow-hidden rounded-2xl border border-[var(--border)] text-left">
                          <thead>
                            <tr className="bg-white/5 text-sm text-text-muted">
                              <th className="border-b border-[var(--border)] px-4 py-3 font-medium">
                                ასო
                              </th>
                              <th className="border-b border-[var(--border)] px-4 py-3 font-medium">
                                მოთამაშე A
                              </th>
                              <th className="border-b border-[var(--border)] px-4 py-3 font-medium">
                                მოთამაშე B
                              </th>
                              <th className="border-b border-[var(--border)] px-4 py-3 font-medium">
                                შედეგი
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {scoringExamples.map((example, index) => (
                              <tr key={example.playerA + example.result}>
                                <td
                                  className={cn(
                                    "px-4 py-4 text-sm font-semibold text-text-primary",
                                    index < scoringExamples.length - 1 &&
                                      "border-b border-[var(--border)]",
                                  )}
                                >
                                  {example.letter}
                                </td>
                                <td
                                  className={cn(
                                    "px-4 py-4 text-sm text-text-secondary",
                                    index < scoringExamples.length - 1 &&
                                      "border-b border-[var(--border)]",
                                  )}
                                >
                                  {example.playerA}
                                </td>
                                <td
                                  className={cn(
                                    "px-4 py-4 text-sm text-text-secondary",
                                    index < scoringExamples.length - 1 &&
                                      "border-b border-[var(--border)]",
                                  )}
                                >
                                  {example.playerB}
                                </td>
                                <td
                                  className={cn(
                                    "px-4 py-4 text-sm font-medium text-accent",
                                    index < scoringExamples.length - 1 &&
                                      "border-b border-[var(--border)]",
                                  )}
                                >
                                  {example.result}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="space-y-3 md:hidden">
                        {scoringExamples.map((example, index) => (
                          <div
                            key={example.playerA + example.result}
                            className="rounded-2xl border border-[var(--border)] bg-[rgba(14,11,46,0.72)] px-4 py-4"
                          >
                            <p className="text-sm font-semibold text-text-primary">
                              მაგალითი {index + 1} · ასო {example.letter}
                            </p>
                            <p className="mt-2 text-sm leading-7 text-text-secondary">
                              მოთამაშე A: {example.playerA}
                            </p>
                            <p className="text-sm leading-7 text-text-secondary">
                              მოთამაშე B: {example.playerB}
                            </p>
                            <p className="mt-2 text-sm font-medium text-accent">
                              {example.result}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </section>

            <section aria-labelledby="rules-faq-title">
              <Card className="p-6 sm:p-7 lg:p-8">
                <SectionHeading
                  titleId="rules-faq-title"
                  align="center"
                  eyebrow="FAQ"
                  title="ხშირად დასმული კითხვები"
                  description="სწრაფი პასუხები ყველაზე გავრცელებულ სიტუაციებზე."
                  className="mx-auto mb-6 max-w-2xl"
                />

                <div className="space-y-3">
                  {faqItems.map((item) => (
                    <details
                      key={item.question}
                      className="group rounded-[24px] border border-[var(--border)] bg-white/4"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-left text-base font-semibold text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background [&::-webkit-details-marker]:hidden">
                        <span>{item.question}</span>
                        <ChevronDown
                          className="h-5 w-5 shrink-0 text-text-muted transition group-open:rotate-180"
                          aria-hidden="true"
                        />
                      </summary>
                      <div className="px-5 pb-5 text-sm leading-7 text-text-secondary">
                        {item.answer}
                      </div>
                    </details>
                  ))}
                </div>
              </Card>
            </section>

            <section aria-labelledby="rules-cta-title">
              <Card className="relative overflow-hidden p-6 sm:p-8 lg:p-10">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(251,191,36,0.12),transparent_32%),radial-gradient(circle_at_bottom_left,rgba(124,58,237,0.18),transparent_34%)]"
                />
                <div className="relative mx-auto max-w-3xl text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl border border-accent/24 bg-accent/12 text-accent">
                    <Sparkles className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <h2
                    id="rules-cta-title"
                    className="mt-6 text-3xl font-black tracking-tight text-text-primary sm:text-[2.5rem]"
                  >
                    ახლა უკვე მზად ხარ!
                  </h2>
                  <p className="mx-auto mt-3 max-w-2xl text-base leading-8 text-text-secondary">
                    შექმენი ოთახი და გამოსცადე შენი ცოდნა მეგობრებთან ერთად.
                  </p>

                  <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                    <Link
                      href="/rooms/create"
                      className={buttonVariants({
                        size: "lg",
                        variant: "primary",
                        className: "rounded-2xl px-6",
                      })}
                    >
                      ოთახის შექმნა
                    </Link>
                    <Link
                      href="/join"
                      className={buttonVariants({
                        size: "lg",
                        variant: "secondary",
                        className: "rounded-2xl px-6",
                      })}
                    >
                      შეუერთდი ოთახს
                    </Link>
                  </div>
                </div>
              </Card>
            </section>
          </div>
        </Container>
      </section>
    </SiteFrame>
  );
}
