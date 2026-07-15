import type { Metadata } from "next";

import { LeaderboardSidebar } from "@/components/leaderboard/leaderboard-sidebar";
import { LeaderboardTable } from "@/components/leaderboard/leaderboard-table";
import { LeaderboardTabs } from "@/components/leaderboard/leaderboard-tabs";
import { SiteFrame } from "@/components/layout/site-frame";
import { DecorativeCityBackground } from "@/components/shared/decorative-city-background";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "ლიდერბორდი",
  description: "საუკეთესო მოთამაშეები, რეიტინგები და მთავარი რეკორდები.",
};

export default function LeaderboardPage() {
  return (
    <SiteFrame activeItemId="leaderboard">
      <section className="relative overflow-hidden pb-16 pt-10 lg:pb-20">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[24rem] overflow-hidden"
          aria-hidden="true"
        >
          <DecorativeCityBackground />
        </div>

        <Container className="relative z-10">
          <div className="max-w-3xl">
            <h1 className="text-[clamp(2.7rem,6vw,4.8rem)] font-black tracking-tight text-text-primary">
              ლიდერბორდი
            </h1>
            <p className="mt-3 text-lg leading-8 text-text-secondary">
              საუკეთესო მოთამაშეები რეიტინგით
            </p>
          </div>

          <div className="mt-8">
            <LeaderboardTabs />
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
            <LeaderboardTable />
            <LeaderboardSidebar />
          </div>
        </Container>
      </section>
    </SiteFrame>
  );
}
