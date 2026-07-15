import type { Metadata } from "next";
import {
  BriefcaseBusiness,
  Code2,
  Gamepad2,
  Globe2,
  Heart,
  Rocket,
  ShieldCheck,
  Trophy,
  UsersRound,
} from "lucide-react";

import { SiteFrame } from "@/components/layout/site-frame";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import {
  aboutValues,
  developerProfile,
  storyParagraphs,
  type AboutValueIcon,
} from "@/data/about";
import { statistics, type StatisticIcon } from "@/data/statistics";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "ჩვენ შესახებ",
  description: "გაიგე მეტი ქალაქობანას შესახებ.",
};

const statisticIconMap: Record<StatisticIcon, typeof UsersRound> = {
  controller: Gamepad2,
  globe: Globe2,
  rounds: Trophy,
  users: UsersRound,
};

const valueIconMap: Record<AboutValueIcon, typeof Heart> = {
  heart: Heart,
  rocket: Rocket,
  shield: ShieldCheck,
  trophy: Trophy,
};

const developerActions = [
  { icon: Code2, label: "GitHub" },
  { icon: BriefcaseBusiness, label: "Portfolio" },
  { icon: Globe2, label: "Website" },
] as const;

const photoCoverImage = "/images/photo-cover.png";

const aboutPageBackgroundStyle = {
  backgroundImage: `linear-gradient(rgba(5, 4, 20, 0.78), rgba(8, 6, 32, 0.88)), url('${photoCoverImage}')`,
};

const aboutCardIllustrationStyle = {
  backgroundImage: `linear-gradient(180deg, rgba(25, 21, 53, 0.98) 0%, rgba(25, 21, 53, 0.9) 20%, rgba(25, 21, 53, 0.28) 52%, rgba(10, 8, 30, 0.82) 100%), url('${photoCoverImage}')`,
  backgroundPosition: "center bottom",
  backgroundRepeat: "no-repeat",
  backgroundSize: "cover",
};

const aboutCardClassName =
  "flex h-full flex-col rounded-[28px] border border-white/8 bg-[linear-gradient(180deg,rgba(26,22,53,0.92),rgba(22,18,47,0.96))] p-6 shadow-[0_24px_70px_rgba(5,3,18,0.44)] backdrop-blur-md transition duration-200 ease-out hover:shadow-[0_28px_76px_rgba(5,3,18,0.52)] lg:p-6 xl:p-7";

const desktopCardHeightClassName = "xl:min-h-[22rem] 2xl:min-h-[25.5rem]";

function AboutCardTitle({
  title,
  titleClassName,
  wrapperClassName,
}: {
  title: string;
  titleClassName?: string;
  wrapperClassName?: string;
}) {
  return (
    <div className={cn("mb-5 lg:mb-6", wrapperClassName)}>
      <h2
        className={cn(
          "text-[26px] font-extrabold leading-tight tracking-tight text-text-primary sm:text-[28px] 2xl:text-[30px]",
          titleClassName,
        )}
      >
        {title}
      </h2>
      <span className="mt-3 block h-1 w-11 rounded-full bg-primary-light" />
    </div>
  );
}

export default function AboutPage() {
  return (
    <SiteFrame activeItemId="about" mainClassName="flex">
      <section
        className="relative flex-1 overflow-hidden bg-cover bg-center bg-no-repeat xl:bg-fixed"
        style={aboutPageBackgroundStyle}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_left_top,rgba(124,58,237,0.16),transparent_30%),radial-gradient(circle_at_right_center,rgba(139,92,246,0.12),transparent_24%),linear-gradient(180deg,rgba(7,6,19,0.14)_0%,rgba(7,6,19,0.34)_22%,rgba(7,6,19,0.72)_100%)] backdrop-blur-[1px]"
        />

        <Container className="relative z-10 max-w-[1500px] px-5 py-4 sm:px-6 sm:py-4 lg:w-[calc(100%-48px)] lg:px-8 lg:py-4">
          <div className="grid items-stretch gap-4 md:gap-4 xl:grid-cols-3">
            <Card
              className={cn(
                aboutCardClassName,
                desktopCardHeightClassName,
                "relative overflow-hidden",
              )}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%] opacity-75"
                style={aboutCardIllustrationStyle}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,rgba(18,16,47,0),rgba(18,16,47,0.78))]"
              />

              <div className="relative z-10 flex h-full flex-col">
                <AboutCardTitle title="ჩვენ შესახებ" />

                <div className="max-w-[24rem] space-y-4 text-[14px] leading-[1.68] text-text-secondary lg:text-[15px] 2xl:text-[16px] xl:pr-4">
                  {storyParagraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </Card>

            <Card className={cn(aboutCardClassName, desktopCardHeightClassName)}>
              <AboutCardTitle title="ჩვენი ფასეულობები" />

              <div className="flex h-full flex-col">
                {aboutValues.map((value, index) => {
                  const Icon = valueIconMap[value.icon];

                  return (
                    <div
                      key={value.title}
                      className={cn(
                        "flex items-start gap-4 py-3 xl:py-3.5",
                        index > 0 && "border-t border-white/8",
                        index === 0 && "pt-0",
                        index === aboutValues.length - 1 && "pb-0",
                      )}
                    >
                      <span className="mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-primary-light/20 bg-primary/10 text-[#c994ff] shadow-[0_12px_28px_rgba(124,58,237,0.14)]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-[17px] font-bold leading-tight text-text-primary lg:text-[18px] 2xl:text-[19px]">
                          {value.title}
                        </h3>
                        <p className="mt-1.5 max-w-[21rem] text-[13px] leading-5 text-text-secondary lg:text-[14px] 2xl:text-[15px]">
                          {value.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className={cn(aboutCardClassName, desktopCardHeightClassName)}>
              <AboutCardTitle title="დეველოპერი" />

              <div className="flex h-full flex-col">
                <div className="flex items-center gap-4">
                  <span className="flex h-[88px] w-[88px] shrink-0 items-center justify-center rounded-[28px] border border-[#ffd56b]/30 bg-[linear-gradient(180deg,#ffd463,#f8bc31_52%,#d78869)] text-[2rem] font-black text-background shadow-[0_20px_42px_rgba(246,196,83,0.22)]">
                    LK
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[22px] font-extrabold leading-tight text-text-primary sm:text-[24px] lg:text-[25px]">
                      {developerProfile.name}
                    </h3>
                    <p className="mt-1.5 text-[15px] leading-6 text-primary-light lg:text-[16px]">
                      {developerProfile.role}
                    </p>
                  </div>
                </div>

                <p className="mt-5 max-w-[24rem] text-[14px] leading-[1.68] text-text-secondary lg:text-[15px] 2xl:text-[16px]">
                  {developerProfile.description}
                </p>

                <div className="mt-6 flex items-center gap-3">
                  {developerActions.map((action) => {
                    const Icon = action.icon;

                    return (
                      <button
                        key={action.label}
                        type="button"
                        disabled
                        aria-label={action.label}
                        className="inline-flex h-12 w-12 cursor-default items-center justify-center rounded-full border border-white/12 bg-[rgba(255,255,255,0.03)] text-[#c994ff] shadow-[0_12px_28px_rgba(5,3,18,0.22)] opacity-90"
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </Card>
          </div>

          <Card className="mt-3.5 rounded-[28px] border border-white/8 bg-[linear-gradient(180deg,rgba(26,22,53,0.92),rgba(22,18,47,0.96))] px-5 py-3 shadow-[0_24px_70px_rgba(5,3,18,0.44)] backdrop-blur-md sm:px-6 lg:px-7 lg:py-3.5">
            <div className="grid gap-4 xl:grid-cols-[minmax(220px,0.95fr)_repeat(4,minmax(0,1fr))] xl:items-center xl:gap-0">
              <AboutCardTitle
                title="ქალაქობანა რიცხვებში"
                titleClassName="text-[20px] sm:text-[22px] lg:text-[24px]"
                wrapperClassName="mb-2 xl:mb-0 xl:pr-6"
              />

              {statistics.map((item, index) => {
                const Icon = statisticIconMap[item.icon];

                return (
                  <div
                    key={item.value + item.description}
                    className={cn(
                      "flex flex-col items-center justify-center gap-1.5 py-1 text-center xl:px-4",
                      index > 0 && "xl:border-l xl:border-white/8",
                    )}
                  >
                    <Icon className="h-6 w-6 text-primary-light lg:h-7 lg:w-7" aria-hidden="true" />
                    <p className="text-[clamp(1.7rem,2vw,2rem)] font-black leading-none tracking-tight text-text-primary">
                      {item.value}
                    </p>
                    <p className="max-w-[9rem] text-[12px] leading-4 text-text-secondary lg:text-[13px]">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </Card>
        </Container>
      </section>
    </SiteFrame>
  );
}
