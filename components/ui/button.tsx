import { forwardRef, type ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "link";
type ButtonSize = "md" | "lg";

interface ButtonOptions {
  className?: string | undefined;
  size?: ButtonSize | undefined;
  variant?: ButtonVariant | undefined;
}

const sizeClasses: Record<ButtonSize, string> = {
  md: "min-h-11 px-5 py-3 text-sm",
  lg: "min-h-14 px-6 py-4 text-base",
};

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "border border-accent/50 bg-linear-to-br from-accent via-accent-light to-[#ffc744] text-background shadow-[0_18px_40px_rgba(251,191,36,0.24)] hover:-translate-y-0.5 hover:shadow-[0_22px_48px_rgba(251,191,36,0.3)]",
  secondary:
    "border border-primary-light/45 bg-linear-to-br from-primary via-primary-light to-[#6e37d4] text-text-primary shadow-[0_18px_40px_rgba(124,58,237,0.24)] hover:-translate-y-0.5 hover:shadow-[0_22px_48px_rgba(124,58,237,0.3)]",
  ghost:
    "border border-[var(--border)] bg-[var(--surface-soft)] text-text-primary hover:-translate-y-0.5 hover:border-accent/40 hover:bg-white/8",
  link: "text-text-secondary hover:text-text-primary",
};

export function buttonVariants({
  className,
  size = "md",
  variant = "primary",
}: ButtonOptions = {}) {
  return cn(
    "inline-flex items-center justify-center rounded-2xl font-semibold tracking-tight transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-60",
    sizeClasses[size],
    variantClasses[variant],
    className,
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & ButtonOptions;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, size, variant, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={buttonVariants({ className, size, variant })}
      {...props}
    />
  ),
);

Button.displayName = "Button";
