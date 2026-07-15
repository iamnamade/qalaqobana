import { ShieldCheck, Trophy, UsersRound, Zap } from "lucide-react";

import type { FeatureIcon } from "@/data/game-features";
import { cn } from "@/lib/utils";

interface FeatureItemProps {
  title: string;
  description: string;
  icon: FeatureIcon;
  className?: string;
}

const iconMap = {
  users: UsersRound,
  trophy: Trophy,
  zap: Zap,
  shield: ShieldCheck,
} as const;

export function FeatureItem({
  title,
  description,
  icon,
  className,
}: FeatureItemProps) {
  const Icon = iconMap[icon];

  return (
    <div className={cn("flex min-h-[88px] items-center gap-3.5 px-4 py-4 sm:px-5", className)}>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-soft)] text-accent">
        <Icon className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <h3 className="text-[0.98rem] font-semibold text-text-primary sm:text-base">{title}</h3>
        <p className="text-sm leading-5 text-text-secondary">{description}</p>
      </div>
    </div>
  );
}
