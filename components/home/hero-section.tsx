import Link from "next/link";
import { Plus, Search } from "lucide-react";

import { GameFeatureStrip } from "@/components/home/game-feature-strip";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

const heroActions = [
  {
    href: "/rooms/create",
    label: "ოთახის შექმნა",
    helper: "შექმენი ახალი ოთახი",
    icon: Plus,
    variant: "primary" as const,
  },
  {
    href: "/join",
    label: "შეუერთდი ოთახს",
    helper: "შეიყვანე ოთახის კოდი",
    icon: Search,
    variant: "secondary" as const,
  },
];

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-white/6 bg-[linear-gradient(180deg,rgba(8,7,29,0.44)_0%,rgba(8,7,29,0.34)_18%,rgba(8,7,29,0.64)_58%,rgba(8,7,29,0.92)_100%),url('/images/cover-img.png')] bg-cover bg-center bg-no-repeat pb-4 pt-3 sm:pb-4 lg:pb-5"
      aria-labelledby="hero-title"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,237,0.18),transparent_38%)]"
      />

      <Container className="relative z-10 max-w-[1440px]">
        <div className="flex flex-col justify-center">
          <div className="mx-auto flex min-h-[18rem] w-full max-w-[52rem] flex-col items-center justify-center text-center sm:min-h-[20rem] lg:min-h-[22rem]">
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent/90 sm:text-xs">
              ქართული სიტყვების თამაში
            </p>
            <h1
              id="hero-title"
              className="max-w-[11ch] text-balance text-[clamp(2.2rem,4.7vw,4.2rem)] font-black leading-[0.95] tracking-tight text-text-primary sm:max-w-[12ch] md:max-w-none"
            >
              <span className="block">ითამაშე</span>
              <span className="block">მეგობრებთან ერთად</span>
              <span className="block font-serif text-accent">ქალაქობანა</span>
            </h1>
            <p className="mt-3.5 max-w-3xl text-sm leading-6 text-text-secondary sm:text-[0.96rem] sm:leading-7">
              შექმენი ოთახი, მოიწვიე მეგობრები და გამოსცადე შენი ცოდნა სწრაფ
              და სახალისო რაუნდებში.
            </p>

            <div className="mt-6 grid w-full max-w-[38rem] gap-3 md:grid-cols-2">
              {heroActions.map((action) => {
                const Icon = action.icon;

                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className={cn(
                      buttonVariants({
                        size: "lg",
                        variant: action.variant,
                        className:
                          "group min-h-14 items-start justify-start rounded-[24px] px-5 py-4 text-left sm:px-5",
                      }),
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="space-y-0.5">
                        <span className="block text-base font-extrabold tracking-tight sm:text-[1.05rem]">
                          {action.label}
                        </span>
                        <span className="block text-xs font-medium opacity-80 sm:text-sm">
                          {action.helper}
                        </span>
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="mt-5 sm:mt-6">
            <GameFeatureStrip />
          </div>
        </div>
      </Container>
    </section>
  );
}
