import { ChevronDown, Crown, Star } from "lucide-react";

import { LeaderboardAvatar } from "@/components/leaderboard/leaderboard-avatar";
import { Card } from "@/components/ui/card";
import { leaderboardPlayers } from "@/data/leaderboard";
import { cn } from "@/lib/utils";

const numberFormatter = new Intl.NumberFormat("ka-GE");

const medalClasses: Record<number, string> = {
  1: "bg-linear-to-br from-[#ffd65d] via-[#fbbf24] to-[#d68408] text-background shadow-[0_12px_32px_rgba(251,191,36,0.26)]",
  2: "bg-linear-to-br from-[#e7e8f7] via-[#a7afd4] to-[#6b7296] text-white shadow-[0_12px_32px_rgba(128,137,178,0.24)]",
  3: "bg-linear-to-br from-[#ffb37a] via-[#cb7b34] to-[#7f4416] text-white shadow-[0_12px_32px_rgba(171,94,39,0.22)]",
};

export function LeaderboardTable() {
  return (
    <Card className="overflow-hidden p-4 sm:p-5 lg:p-6">
      <div className="overflow-x-auto">
        <table className="min-w-[760px] w-full border-separate border-spacing-y-3">
          <thead>
            <tr className="text-left text-sm text-text-muted">
              <th className="px-4 py-2 font-medium">#</th>
              <th className="px-4 py-2 font-medium">მოთამაშე</th>
              <th className="px-4 py-2 font-medium">
                <span className="inline-flex items-center gap-2">
                  <Star className="h-4 w-4 text-accent" aria-hidden="true" />
                  რეიტინგი
                </span>
              </th>
              <th className="px-4 py-2 font-medium">თამაშები</th>
              <th className="px-4 py-2 font-medium">გამარჯვება</th>
              <th className="px-4 py-2 font-medium">საშ. ქულა</th>
            </tr>
          </thead>
          <tbody>
            {leaderboardPlayers.map((player) => {
              const isTopThree = player.rank <= 3;

              return (
                <tr key={player.rank}>
                  <td
                    className={cn(
                      "rounded-l-2xl bg-white/4 px-4 py-3",
                      isTopThree && "bg-white/6",
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold",
                        medalClasses[player.rank] ?? "bg-white/6 text-text-primary",
                      )}
                    >
                      {player.rank}
                    </span>
                  </td>
                  <td
                    className={cn(
                      "bg-white/4 px-4 py-3",
                      isTopThree && "bg-white/6",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <LeaderboardAvatar name={player.name} tone={player.avatarTone} />
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate text-lg font-semibold text-text-primary">
                          {player.name}
                        </span>
                        {player.rank === 1 ? (
                          <Crown
                            className="h-4 w-4 shrink-0 text-accent"
                            aria-label="ლიდერი"
                          />
                        ) : null}
                      </div>
                    </div>
                  </td>
                  <td
                    className={cn(
                      "bg-white/4 px-4 py-3 text-lg font-bold",
                      player.rank === 1 && "text-accent",
                      player.rank === 2 && "text-[#dcb9ff]",
                      player.rank === 3 && "text-[#d09cff]",
                      player.rank > 3 && "text-text-primary",
                      isTopThree && "bg-white/6",
                    )}
                  >
                    {numberFormatter.format(player.score)}
                  </td>
                  <td
                    className={cn(
                      "bg-white/4 px-4 py-3 text-base text-text-secondary",
                      isTopThree && "bg-white/6",
                    )}
                  >
                    {numberFormatter.format(player.gamesPlayed)}
                  </td>
                  <td
                    className={cn(
                      "bg-white/4 px-4 py-3 text-base text-text-secondary",
                      isTopThree && "bg-white/6",
                    )}
                  >
                    {numberFormatter.format(player.wins)}
                  </td>
                  <td
                    className={cn(
                      "rounded-r-2xl bg-white/4 px-4 py-3 text-base text-text-primary",
                      isTopThree && "bg-white/6",
                    )}
                  >
                    {numberFormatter.format(player.averageScore)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-3 rounded-2xl border border-primary-light/20 bg-linear-to-r from-primary/28 to-primary/16 px-4 py-3 text-center text-sm font-semibold text-[#d4b7ff]">
        <span className="inline-flex items-center gap-2">
          მეტის ჩვენება
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </Card>
  );
}
