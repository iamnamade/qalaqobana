import type { InputHTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface AuthInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  error?: string | undefined;
  icon: LucideIcon;
  iconClassName?: string | undefined;
  label: string;
  labelClassName?: string | undefined;
  rightSlot?: ReactNode;
  wrapperClassName?: string | undefined;
}

export function AuthInput({
  className,
  disabled,
  error,
  icon: Icon,
  iconClassName,
  id,
  label,
  labelClassName,
  rightSlot,
  value,
  wrapperClassName,
  ...props
}: AuthInputProps) {
  const errorId = error ? `${id}-error` : undefined;
  const isFilled =
    typeof value === "string" ? value.trim().length > 0 : Boolean(value);

  return (
    <div className={cn("space-y-2", wrapperClassName)}>
      <label
        htmlFor={id}
        className={cn("block text-sm font-medium text-text-primary", labelClassName)}
      >
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-text-muted">
          <Icon className={cn("h-5 w-5", iconClassName)} aria-hidden="true" />
        </span>
        <input
          id={id}
          aria-describedby={errorId}
          aria-invalid={Boolean(error)}
          disabled={disabled}
          value={value}
          className={cn(
            "h-14 w-full rounded-2xl border bg-[rgba(11,9,37,0.76)] pl-12 pr-4 text-base text-text-primary outline-none placeholder:text-text-muted/80",
            "focus:border-primary-light/55 focus:ring-2 focus:ring-primary-light/35",
            isFilled && !error && "border-primary-light/25",
            error && "border-danger/70 focus:border-danger/70 focus:ring-danger/25",
            disabled && "cursor-not-allowed opacity-60",
            Boolean(rightSlot) && "pr-14",
            className,
          )}
          {...props}
        />
        {rightSlot ? (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            {rightSlot}
          </div>
        ) : null}
      </div>
      {error ? (
        <p id={errorId} className="text-sm leading-6 text-[#ffb4b4]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
