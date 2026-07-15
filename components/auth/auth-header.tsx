import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface AuthHeaderProps {
  align?: "left" | "center";
  caption?: string;
  className?: string;
  contentClassName?: string;
  description: string;
  descriptionClassName?: string;
  icon: ReactNode;
  iconWrapperClassName?: string;
  title: string;
  titleClassName?: string;
  titleId?: string;
}

export function AuthHeader({
  align = "left",
  caption,
  className,
  contentClassName,
  description,
  descriptionClassName,
  icon,
  iconWrapperClassName,
  title,
  titleClassName,
  titleId,
}: AuthHeaderProps) {
  return (
    <div
      className={cn("space-y-4", align === "center" && "text-center", className)}
    >
      <div
        className={cn(
          "flex",
          align === "center" ? "justify-center" : "justify-start",
        )}
      >
        <span
          className={cn(
            "flex h-20 w-20 items-center justify-center rounded-full border border-primary-light/25 bg-[radial-gradient(circle_at_top,rgba(159,103,255,0.35),rgba(66,29,146,0.4)_58%,rgba(37,19,88,0.88))] text-[#c88bff] shadow-[0_18px_44px_rgba(124,58,237,0.22)]",
            iconWrapperClassName,
          )}
        >
          {icon}
        </span>
      </div>
      <div className={cn("space-y-2", contentClassName)}>
        <h1
          id={titleId}
          className={cn(
            "text-4xl font-black tracking-tight text-text-primary sm:text-5xl",
            titleClassName,
          )}
        >
          {title}
        </h1>
        <p
          className={cn(
            "text-base leading-7 text-text-secondary sm:text-lg",
            descriptionClassName,
          )}
        >
          {description}
        </p>
        {caption ? (
          <p className="text-sm leading-7 text-text-muted">{caption}</p>
        ) : null}
      </div>
    </div>
  );
}
