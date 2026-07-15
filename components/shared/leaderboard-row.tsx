import { Crown } from "lucide-react";

import { cn } from "@/lib/utils";

interface LeaderboardRowProps {
  rank: number;
  name: string;
  score: number;
}

const scoreFormatter = new Intl.NumberFormat("ka-GE");

export function LeaderboardRow({
  rank,
  name,
  score,
}: LeaderboardRowProps) {
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-transparent bg-white/3 px-3 py-2.5">
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold",
          rank === 1 && "bg-accent text-background",
          rank === 2 && "bg-white/16 text-text-primary",
          rank === 3 && "bg-[#9a5e33] text-text-primary",
          rank > 3 && "bg-primary/30 text-text-primary",
        )}
      >
        {rank}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-text-primary sm:text-base">{name}</p>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-text-primary sm:text-base">
          {scoreFormatter.format(score)}
        </span>
        {rank === 1 ? (
          <Crown className="h-4 w-4 text-accent" aria-label="პირველი ადგილი" />
        ) : null}
      </div>
    </li>
  );
}
