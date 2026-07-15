import Link from "next/link";
import { ArrowRight, Trophy } from "lucide-react";

import { LeaderboardRow } from "@/components/shared/leaderboard-row";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { leaderboardEntries } from "@/data/leaderboard";

export function LeaderboardPreview() {
  return (
    <section id="leaderboard" aria-labelledby="leaderboard-title">
      <Card className="h-full p-[1.125rem] sm:p-5">
        <div className="mb-3.5 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl border border-accent/25 bg-accent/10 text-accent">
            <Trophy className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="leaderboard-title"
              className="text-xl font-extrabold tracking-tight text-text-primary sm:text-[1.65rem]"
            >
              ტოპ 5 მოთამაშე
            </h2>
            <p className="text-sm leading-5 text-text-secondary">
              მიმდინარე სეზონის საუკეთესო შედეგები
            </p>
          </div>
        </div>

        <ol className="space-y-2">
          {leaderboardEntries.map((entry, index) => (
            <LeaderboardRow
              key={entry.name}
              rank={index + 1}
              name={entry.name}
              score={entry.score}
            />
          ))}
        </ol>

        <Link
          href="/leaderboard"
          className={buttonVariants({
            variant: "ghost",
            className:
              "mt-4 min-h-10 w-full justify-center gap-2 rounded-2xl px-4 py-2 text-sm font-semibold text-text-primary",
          })}
        >
          სრული ლიდერბორდი
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Card>
    </section>
  );
}
