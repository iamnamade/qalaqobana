import Link from "next/link";
import { Crown, Flame, Star, Target } from "lucide-react";

import { LeaderboardAvatar } from "@/components/leaderboard/leaderboard-avatar";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  latestChampion,
  leaderboardHighlights,
  type HighlightIcon,
} from "@/data/leaderboard";

const numberFormatter = new Intl.NumberFormat("ka-GE");

const iconMap: Record<HighlightIcon, typeof Star> = {
  star: Star,
  target: Target,
  flame: Flame,
};

const iconColorClasses: Record<HighlightIcon, string> = {
  star: "text-accent",
  target: "text-[#baa4ff]",
  flame: "text-[#ff8b4d]",
};

export function LeaderboardSidebar() {
  return (
    <div className="space-y-5 xl:sticky xl:top-24">
      <Card className="p-6">
        <div className="flex items-center gap-3 text-text-primary">
          <Star className="h-5 w-5 text-accent" aria-hidden="true" />
          <h2 className="text-xl font-bold">შენი რეიტინგი</h2>
        </div>

        <div className="mt-8 text-center">
          <p className="text-4xl font-black text-text-primary">-</p>
          <p className="mt-4 text-sm leading-7 text-text-secondary">
            შედი რეიტინგში ბონუსის სანახავად.
          </p>
        </div>

        <Link
          href="/login"
          className={buttonVariants({
            variant: "primary",
            className: "mt-6 flex w-full rounded-2xl",
          })}
        >
          შესვლა / რეგისტრაცია
        </Link>
      </Card>

      <Card className="p-6">
        <h2 className="text-2xl font-extrabold tracking-tight text-text-primary">
          რეკორდი
        </h2>
        <ul className="mt-5 space-y-4">
          {leaderboardHighlights.map((item, index) => {
            const Icon = iconMap[item.icon];

            return (
              <li
                key={`${item.label}-${item.playerName}`}
                className={index > 0 ? "border-t border-[var(--border)] pt-4" : ""}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/4 ${iconColorClasses[item.icon]}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-6 text-text-secondary">
                      {item.label}
                    </p>
                    <div className="mt-1 flex items-center justify-between gap-3">
                      <p className="font-semibold text-text-primary">
                        {item.playerName}
                      </p>
                      <p className="text-xl font-bold text-text-primary">
                        {numberFormatter.format(item.value)}
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card className="p-6">
        <h2 className="text-2xl font-extrabold tracking-tight text-text-primary">
          ბოლო გამარჯვებული
        </h2>
        <div className="mt-5 flex items-center gap-4">
          <LeaderboardAvatar
            name={latestChampion.name}
            tone={latestChampion.avatarTone}
            size="lg"
          />
          <div className="min-w-0 flex-1">
            <p className="text-2xl font-bold text-text-primary">
              {latestChampion.name}
            </p>
            <p className="mt-1 text-sm text-text-secondary">
              {latestChampion.summary}
            </p>
            <p className="mt-2 text-sm text-text-muted">{latestChampion.date}</p>
          </div>
        </div>
      </Card>

      <Card className="bg-linear-to-br from-primary/55 via-primary/26 to-surface p-6">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-accent/14 text-accent">
            <Crown className="h-10 w-10" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#efdcff]">
              ადე ტოპ 1 ადგილი!
            </h2>
            <p className="mt-2 text-sm leading-7 text-text-secondary">
              ითამაშე მეტი და გახდი საუკეთესო!
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
