import { LoaderCircle } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SocialAuthButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  isPending?: boolean | undefined;
  label: string;
}

function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M21.805 12.23c0-.77-.066-1.39-.21-2.03H12.2v3.83h5.51c-.111.95-.71 2.38-2.043 3.35l-.019.128 3.019 2.291.21.02c1.932-1.75 3.028-4.32 3.028-7.56Z"
        fill="#4285F4"
      />
      <path
        d="M12.2 21.85c2.701 0 4.966-.87 6.621-2.37l-3.21-2.44c-.855.59-2.01 1-3.41 1-2.646 0-4.89-1.75-5.689-4.17l-.124.01-3.138 2.38-.043.116c1.644 3.2 4.999 5.47 8.993 5.47Z"
        fill="#34A853"
      />
      <path
        d="M6.51 13.87a5.664 5.664 0 0 1-.333-1.87c0-.65.122-1.28.322-1.87l-.006-.125-3.179-2.42-.104.048A9.487 9.487 0 0 0 2.2 12c0 1.53.377 2.98 1.01 4.37l3.3-2.5Z"
        fill="#FBBC05"
      />
      <path
        d="M12.2 5.96c1.766 0 2.955.75 3.632 1.38l2.654-2.54C17.155 3.57 14.901 2.15 12.2 2.15c-3.994 0-7.35 2.27-8.994 5.47l3.29 2.49c.81-2.42 3.054-4.15 5.703-4.15Z"
        fill="#EB4335"
      />
    </svg>
  );
}

export function SocialAuthButton({
  className,
  disabled,
  isPending,
  label,
  type = "button",
  ...props
}: SocialAuthButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isPending}
      className={cn(
        buttonVariants({
          variant: "ghost",
          className:
            "flex w-full justify-center gap-3 rounded-2xl border-primary-light/25 bg-[rgba(14,11,46,0.84)] text-text-primary hover:border-primary-light/45 hover:bg-white/6",
        }),
        className,
      )}
      {...props}
    >
      {isPending ? (
        <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
      ) : (
        <GoogleIcon />
      )}
      <span>{label}</span>
    </button>
  );
}
