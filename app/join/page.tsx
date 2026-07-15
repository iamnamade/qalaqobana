import type { Metadata } from "next";
import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  ChevronRight,
  Clock3,
  DoorOpen,
  Gamepad2,
  Hash,
  Sparkles,
  Target,
  UsersRound,
} from "lucide-react";

import { SiteFrame } from "@/components/layout/site-frame";
import { JoinRoomPanel } from "@/components/rooms/join-room-panel";
import { SectionHeading } from "@/components/shared/section-heading";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import {
  joinFlowSteps,
  joinInfoCards,
  type JoinFlowIcon,
  type JoinInfoIcon,
} from "@/data/join-room";

export const metadata: Metadata = {
  title: "ოთახში შესვლა — ქალაქობანა",
  description:
    "შეუერთდი ქალაქობანას არსებულ ოთახს, შეიყვანე კოდი და დაიწყე თამაში მეგობრებთან ერთად.",
};

const infoIconMap: Record<JoinInfoIcon, LucideIcon> = {
  clock: Clock3,
  sparkles: Sparkles,
  target: Target,
  users: UsersRound,
};

const flowIconMap: Record<JoinFlowIcon, LucideIcon> = {
  code: Hash,
  door: DoorOpen,
  gamepad: Gamepad2,
  user: UsersRound,
};

export default function JoinPage() {
  return (
    <SiteFrame>
      <section className="relative min-h-screen overflow-hidden bg-[linear-gradient(rgba(8,7,29,0.7),rgba(8,7,29,0.7)),url('/images/cover-img.png')] bg-cover bg-center bg-no-repeat lg:bg-fixed">
        <Container className="py-8 sm:py-10 lg:py-12">
          <JoinRoomPanel />

          <section className="mt-8" aria-labelledby="join-info-title">
            <h2 id="join-info-title" className="sr-only">
              ოთახის დამატებითი ინფორმაცია
            </h2>

            <div className="grid gap-4 lg:grid-cols-3">
              {joinInfoCards.map((item) => {
                const Icon = infoIconMap[item.icon];

                return (
                  <Card key={item.title} className="p-6 sm:p-7">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-primary-light/20 bg-primary/10 text-[#c995ff]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-xl font-bold text-text-primary">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-text-secondary">
                      {item.description}
                    </p>
                  </Card>
                );
              })}
            </div>
          </section>

          <section className="mt-8" aria-labelledby="join-flow-title">
            <Card className="p-6 sm:p-7 lg:p-8">
              <SectionHeading
                align="center"
                titleId="join-flow-title"
                title="როგორ მუშაობს?"
                className="mb-8"
              />

              <div className="grid gap-4 lg:grid-cols-4">
                {joinFlowSteps.map((step, index) => {
                  const Icon = flowIconMap[step.icon];

                  return (
                    <div key={step.title} className="relative">
                      <div className="flex flex-col items-center text-center">
                        <span className="flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-[24px] border border-primary-light/22 bg-[radial-gradient(circle_at_top,rgba(159,103,255,0.34),rgba(52,29,109,0.92))] p-5 shadow-[0_18px_40px_rgba(124,58,237,0.18)]">
                          <Icon className="h-8 w-8 text-text-primary" aria-hidden="true" />
                        </span>
                        <span className="mt-4 flex h-10 w-10 items-center justify-center rounded-full border border-primary-light/20 bg-primary/10 text-sm font-bold text-text-primary">
                          {index + 1}
                        </span>
                        <h3 className="mt-4 text-lg font-bold text-text-primary">
                          {step.title}
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-text-secondary">
                          {step.description}
                        </p>
                      </div>

                      {index < joinFlowSteps.length - 1 ? (
                        <span className="hidden lg:flex absolute right-[-0.85rem] top-7 h-8 w-8 items-center justify-center text-primary-light">
                          <ChevronRight className="h-5 w-5" aria-hidden="true" />
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 rounded-[24px] border border-[var(--border)] bg-white/4 p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-primary-light/20 bg-primary/10 text-[#c995ff]">
                      <BarChart3 className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-lg font-bold text-text-primary">
                        ვერ პოულობ ოთახს?
                      </h3>
                      <p className="mt-1 text-sm leading-6 text-text-secondary">
                        შეამოწმე ოთახის კოდი ან სთხოვე მასპინძელს თავიდან გააზიაროს.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </section>
        </Container>
      </section>
    </SiteFrame>
  );
}
