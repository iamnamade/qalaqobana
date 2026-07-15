"use client";

import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useState } from "react";
import type { InputHTMLAttributes } from "react";

import { AuthInput } from "@/components/auth/auth-input";
import { cn } from "@/lib/utils";

interface PasswordFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  error?: string | undefined;
  iconClassName?: string | undefined;
  label: string;
  labelClassName?: string | undefined;
  toggleButtonClassName?: string | undefined;
  toggleIconClassName?: string | undefined;
  wrapperClassName?: string | undefined;
}

export function PasswordField({
  error,
  id,
  iconClassName,
  label,
  labelClassName,
  toggleButtonClassName,
  toggleIconClassName,
  wrapperClassName,
  ...props
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <AuthInput
      id={id}
      label={label}
      type={visible ? "text" : "password"}
      icon={LockKeyhole}
      iconClassName={iconClassName}
      error={error}
      labelClassName={labelClassName}
      wrapperClassName={wrapperClassName}
      rightSlot={
        <button
          type="button"
          aria-label={visible ? "პაროლის დამალვა" : "პაროლის ჩვენება"}
          className={cn(
            "inline-flex h-10 w-10 items-center justify-center rounded-full text-text-muted hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            toggleButtonClassName,
          )}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? (
            <EyeOff
              className={cn("h-5 w-5", toggleIconClassName)}
              aria-hidden="true"
            />
          ) : (
            <Eye
              className={cn("h-5 w-5", toggleIconClassName)}
              aria-hidden="true"
            />
          )}
        </button>
      }
      {...props}
    />
  );
}
