"use client";

import { ThumbsDown, ThumbsUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { RoundAnswer } from "@/types/room";

interface ReviewPanelProps {
  byCategory: Record<string, RoundAnswer[]>;
  categories: string[];
  isVotingActive: boolean;
  onVote: (category: string, targetPlayerId: string, approve: boolean) => void;
  playerId: string | null;
  playerNameById: Record<string, string>;
  votedKeys: ReadonlySet<string>;
}

function answerStatus(answer: RoundAnswer): {
  label: string;
  className: string;
} {
  if (answer.isApproved === true) {
    return {
      className: "border-success/35 bg-success/10 text-[#d7f9e3]",
      label: "დადასტურებული",
    };
  }

  if (answer.isApproved === false) {
    return {
      className: "border-danger/45 bg-danger/10 text-[#ffd1d1]",
      label: "უარყოფილი",
    };
  }

  return {
    className: "border-primary-light/25 bg-primary/10 text-[#e5d6ff]",
    label: "მოლოდინში",
  };
}

export function ReviewPanel({
  byCategory,
  categories,
  isVotingActive,
  onVote,
  playerId,
  playerNameById,
  votedKeys,
}: ReviewPanelProps) {
  return (
    <div className="grid gap-4">
      {categories.map((category) => {
        const answersInCategory = byCategory[category] ?? [];
        const own = answersInCategory.find(
          (answer) => answer.playerId === playerId,
        );
        const opponents = answersInCategory.filter(
          (answer) => answer.playerId !== playerId,
        );

        return (
          <Card
            key={category}
            className="rounded-[24px] border border-white/10 bg-[rgba(11,10,31,0.78)] p-5"
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/8 pb-3">
              <h3 className="text-lg font-bold text-text-primary">{category}</h3>
              {own ? (
                <span className="rounded-full border border-primary-light/25 bg-primary/10 px-3 py-1.5 text-sm text-[#eadbff]">
                  შენი პასუხი: {own.normalizedAnswer || "—"}
                </span>
              ) : null}
            </div>

            <div className="mt-4 space-y-3">
              {opponents.length === 0 ? (
                <p className="text-sm text-text-secondary">
                  მოწინააღმდეგეებს ამ კატეგორიაში პასუხი არ შემოუტანიათ.
                </p>
              ) : null}

              {opponents.map((answer) => {
                const voteKey = `${category}:${answer.playerId}`;
                const hasVoted = votedKeys.has(voteKey);
                const status = answerStatus(answer);
                const approveCount = Object.values(answer.votes).filter(
                  Boolean,
                ).length;
                const rejectCount = Object.values(answer.votes).filter(
                  (value) => !value,
                ).length;

                return (
                  <div
                    key={answer.playerId}
                    className="rounded-[18px] border border-white/8 bg-white/[0.03] px-4 py-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-text-primary">
                        {playerNameById[answer.playerId] ?? "მოთამაშე"}
                      </p>
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "rounded-full border px-3 py-1 text-xs font-semibold",
                            status.className,
                          )}
                        >
                          {status.label}
                        </span>
                        {answer.isInvalidLetter ? (
                          <span className="rounded-full border border-accent/35 bg-accent/10 px-3 py-1 text-xs font-semibold text-[#ffe7a8]">
                            არასწორი ასო
                          </span>
                        ) : null}
                        {answer.score !== null ? (
                          <span className="rounded-full border border-white/12 bg-white/6 px-3 py-1 text-xs font-bold text-text-primary">
                            +{answer.score}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <p className="mt-2 text-[0.98rem] text-text-primary">
                      {answer.normalizedAnswer || "— ცარიელი პასუხი —"}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 text-sm text-text-secondary">
                        <span className="inline-flex items-center gap-1.5">
                          <ThumbsUp className="h-4 w-4" aria-hidden="true" />
                          {approveCount}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <ThumbsDown className="h-4 w-4" aria-hidden="true" />
                          {rejectCount}
                        </span>
                      </div>

                      {isVotingActive ? (
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="md"
                            disabled={hasVoted}
                            onClick={() => onVote(category, answer.playerId, true)}
                            className="min-h-10 rounded-2xl border-success/30 bg-success/10 px-4 text-sm text-[#d7f9e3]"
                          >
                            <ThumbsUp className="mr-2 h-4 w-4" aria-hidden="true" />
                            {hasVoted ? "მიცემულია" : "ვამტკიცებ"}
                          </Button>
                          <Button
                            variant="ghost"
                            size="md"
                            disabled={hasVoted}
                            onClick={() =>
                              onVote(category, answer.playerId, false)
                            }
                            className="min-h-10 rounded-2xl border-danger/35 bg-danger/10 px-4 text-sm text-[#ffd1d1]"
                          >
                            <ThumbsDown className="mr-2 h-4 w-4" aria-hidden="true" />
                            {hasVoted ? "მიცემულია" : "ვარყოფ"}
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
