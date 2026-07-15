"use client";

import { cn } from "@/lib/utils";

interface ToggleSwitchProps {
  ariaDescribedby?: string | undefined;
  ariaLabelledby?: string | undefined;
  checked: boolean;
  className?: string | undefined;
  disabled?: boolean | undefined;
  id?: string | undefined;
  onCheckedChange: (checked: boolean) => void;
}

export function ToggleSwitch({
  ariaDescribedby,
  ariaLabelledby,
  checked,
  className,
  disabled,
  id,
  onCheckedChange,
}: ToggleSwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-describedby={ariaDescribedby}
      aria-labelledby={ariaLabelledby}
      disabled={disabled}
      className={cn(
        "relative inline-flex h-9 w-16 shrink-0 items-center rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60",
        checked
          ? "border-primary-light/36 bg-[linear-gradient(90deg,rgba(124,58,237,0.96),rgba(168,85,247,0.96))] shadow-[0_12px_30px_rgba(124,58,237,0.24)]"
          : "border-[var(--border)] bg-[rgba(255,255,255,0.06)]",
        className,
      )}
      onClick={() => onCheckedChange(!checked)}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute h-7 w-7 rounded-full bg-white shadow-[0_8px_18px_rgba(0,0,0,0.28)] transition-transform",
          checked ? "translate-x-8" : "translate-x-1",
        )}
      />
    </button>
  );
}
