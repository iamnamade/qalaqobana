import { cn } from "@/lib/utils";
import type { PasswordStrengthResult } from "@/lib/validation/auth";

interface PasswordStrengthProps {
  strength: PasswordStrengthResult;
}

const strengthColorClasses: Record<PasswordStrengthResult["score"], string> = {
  0: "bg-white/8",
  1: "bg-danger/80",
  2: "bg-accent/85",
  3: "bg-primary-light/85",
  4: "bg-success/80",
};

const labelColorClasses: Record<PasswordStrengthResult["score"], string> = {
  0: "text-text-muted",
  1: "text-[#ffb4b4]",
  2: "text-accent-light",
  3: "text-[#d4b4ff]",
  4: "text-[#b9f1cc]",
};

export function PasswordStrength({ strength }: PasswordStrengthProps) {
  return (
    <div
      aria-live="polite"
      className="rounded-[20px] border border-white/8 bg-white/4 px-4 py-3"
    >
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-text-secondary">პაროლის სიძლიერე</span>
        <span
          className={cn(
            "font-semibold transition-colors duration-300",
            labelColorClasses[strength.score],
          )}
        >
          {strength.label}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-4 gap-2">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={cn(
              "h-2.5 rounded-full transition-all duration-300 ease-out",
              strength.score >= segment
                ? strengthColorClasses[strength.score]
                : "bg-white/8",
            )}
          />
        ))}
      </div>
    </div>
  );
}
