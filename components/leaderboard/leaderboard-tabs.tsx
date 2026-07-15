import Link from "next/link";
import { CalendarDays, Flame, Trophy } from "lucide-react";

import { Card } from "@/components/ui/card";
import { leaderboardViews, type LeaderboardViewIcon } from "@/data/leaderboard";
import { cn } from "@/lib/utils";

const iconMap: Record<LeaderboardViewIcon, typeof Trophy> = {
  trophy: Trophy,
  calendar: CalendarDays,
  flame: Flame,
};

export function LeaderboardTabs() {
  return (
    <Card className="overflow-hidden p-0">
      <nav aria-label="ლიდერბორდის ხედები">
        <ul className="grid sm:grid-cols-3">
          {leaderboardViews.map((view, index) => {
            const Icon = iconMap[view.icon];
            const isActive = index === 0;

            return (
              <li key={view.id}>
                <Link
                  href="/leaderboard"
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex min-h-[5.25rem] items-center gap-3 px-5 py-4 sm:px-6",
                    "border-b border-[var(--border)] sm:border-b-0 sm:border-r",
                    index === leaderboardViews.length - 1 && "sm:border-r-0",
                    isActive
                      ? "bg-linear-to-r from-primary/58 via-primary/28 to-primary/10 text-text-primary shadow-[inset_0_0_0_1px_rgba(159,103,255,0.32)]"
                      : "text-text-secondary hover:bg-white/4 hover:text-text-primary",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-2xl border",
                      isActive
                        ? "border-primary-light/35 bg-white/10 text-accent"
                        : "border-[var(--border)] bg-white/4 text-text-secondary",
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold sm:text-base">
                      {view.label}
                    </span>
                    <span className="mt-1 block text-xs text-text-muted">
                      {view.description}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </Card>
  );
}
