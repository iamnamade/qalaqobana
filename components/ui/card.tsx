import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/utils";

export function Card({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      className={cn(
        "rounded-[28px] border border-[var(--border)] bg-[linear-gradient(180deg,rgba(24,20,72,0.88),rgba(18,16,57,0.92))] shadow-[0_24px_70px_rgba(5,3,18,0.45)] backdrop-blur-sm",
        className,
      )}
      {...props}
    />
  );
}
