"use client";

import { Crown, Trophy } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface ScoreboardEntry {
  id: string;
  isCurrentPlayer: boolean;
  name: string;
  score: number;
}

interface ScoreboardProps {
  entries: ScoreboardEntry[];
  title: string;
}

export function Scoreboard({ entries, title }: ScoreboardProps) {
  const leaderScore = entries[0]?.score ?? 0;

  return (
    <Card className="rounded-[24px] border border-white/10 bg-[rgba(11,10,31,0.78)] p-5">
      <div className="flex items-center gap-3 border-b border-white/8 pb-4">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-accent/25 bg-accent/10 text-[#ffe7a8]">
          <Trophy className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-xl font-bold text-text-primary">{title}</h2>
          <p className="text-sm text-text-secondary">
            ქულები განახლდა მიმდინარე რაუნდის შემდეგ
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {entries.map((entry, index) => {
          const isLeader = index === 0 && leaderScore > 0;

          return (
            <div
              key={entry.id}
              className={cn(
                "flex items-center justify-between gap-3 rounded-[18px] border px-4 py-3",
                entry.isCurrentPlayer
                  ? "border-primary-light/30 bg-primary/10"
                  : "border-white/8 bg-white/[0.03]",
              )}
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border text-sm font-black",
                    isLeader
                      ? "border-accent/40 bg-accent/12 text-[#ffe7a8]"
                      : "border-white/12 bg-white/6 text-text-primary",
                  )}
                >
                  {index + 1}
                </span>
                <div>
                  <p className="font-semibold text-text-primary">
                    {entry.name}
                    {entry.isCurrentPlayer ? " (შენ)" : ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isLeader ? (
                  <Crown className="h-4 w-4 text-accent" aria-hidden="true" />
                ) : null}
                <span className="text-lg font-black text-text-primary">
                  {entry.score}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
