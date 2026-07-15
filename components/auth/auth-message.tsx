import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type AuthMessageVariant = "error" | "info" | "success";

interface AuthMessageProps {
  children: ReactNode;
  variant: AuthMessageVariant;
}

const variantStyles: Record<
  AuthMessageVariant,
  {
    classes: string;
    Icon: typeof AlertCircle;
    role: "alert" | "status";
  }
> = {
  error: {
    classes:
      "border-danger/45 bg-danger/10 text-[#ffd1d1] shadow-[0_10px_30px_rgba(239,68,68,0.12)]",
    Icon: AlertCircle,
    role: "alert",
  },
  info: {
    classes:
      "border-primary-light/30 bg-primary/14 text-[#e5d6ff] shadow-[0_10px_30px_rgba(124,58,237,0.12)]",
    Icon: Info,
    role: "status",
  },
  success: {
    classes:
      "border-success/35 bg-success/10 text-[#d7f9e3] shadow-[0_10px_30px_rgba(53,199,111,0.12)]",
    Icon: CheckCircle2,
    role: "status",
  },
};

export function AuthMessage({ children, variant }: AuthMessageProps) {
  const { classes, Icon, role } = variantStyles[variant];

  return (
    <div
      role={role}
      aria-live={role === "alert" ? "assertive" : "polite"}
      className={cn(
        "flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm leading-6",
        classes,
      )}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
