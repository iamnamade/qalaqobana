import type { LeaderboardAvatarTone } from "@/data/leaderboard";
import { cn } from "@/lib/utils";

interface LeaderboardAvatarProps {
  name: string;
  tone: LeaderboardAvatarTone;
  size?: "md" | "lg";
}

const toneClasses: Record<LeaderboardAvatarTone, string> = {
  gold: "from-[#ffd464] via-[#f8b81b] to-[#b67307]",
  pink: "from-[#ffa2df] via-[#ff6ccd] to-[#9f3cb8]",
  violet: "from-[#c5a4ff] via-[#8c63ff] to-[#4f2ba8]",
  blue: "from-[#7dd7ff] via-[#4ca0ff] to-[#2856c7]",
  amber: "from-[#ffe08f] via-[#ffb84d] to-[#c86a0b]",
  emerald: "from-[#9feec9] via-[#51d58c] to-[#1e9a55]",
  orange: "from-[#ffc18c] via-[#ff8b4d] to-[#cf4a17]",
};

const sizeClasses = {
  md: "h-11 w-11 text-base",
  lg: "h-14 w-14 text-lg",
} as const;

export function LeaderboardAvatar({
  name,
  tone,
  size = "md",
}: LeaderboardAvatarProps) {
  const initial = Array.from(name)[0] ?? "?";

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border border-white/18 bg-linear-to-br font-black text-white shadow-[0_12px_30px_rgba(0,0,0,0.28)]",
        toneClasses[tone],
        sizeClasses[size],
      )}
    >
      {initial}
    </span>
  );
}
