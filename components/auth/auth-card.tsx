import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/utils";

interface AuthCardProps extends ComponentPropsWithoutRef<"div"> {
  embedded?: boolean | undefined;
}

export function AuthCard({
  className,
  embedded,
  ...props
}: AuthCardProps) {
  return (
    <div
      className={cn(
        "rounded-[30px] border border-[var(--border-strong)] bg-[linear-gradient(180deg,rgba(17,14,55,0.94),rgba(10,8,36,0.98))] p-6 shadow-[0_24px_70px_rgba(5,3,18,0.44)] backdrop-blur-md sm:p-8",
        embedded &&
          "md:rounded-none md:border-0 md:bg-transparent md:p-9 md:shadow-none md:backdrop-blur-none lg:p-10",
        className,
      )}
      {...props}
    />
  );
}
