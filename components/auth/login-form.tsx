"use client";

import Link from "next/link";
import { LoaderCircle, Mail } from "lucide-react";
import { useState } from "react";
import type { ChangeEvent, FocusEvent, FormEvent } from "react";

import { AuthCard } from "@/components/auth/auth-card";
import { AuthHeader } from "@/components/auth/auth-header";
import { AuthInput } from "@/components/auth/auth-input";
import { AuthMessage } from "@/components/auth/auth-message";
import { PasswordField } from "@/components/auth/password-field";
import { BrandLogo } from "@/components/shared/brand-logo";
import { SocialAuthButton } from "@/components/auth/social-auth-button";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  hasLoginFormErrors,
  initialLoginFormValues,
  normalizeLoginFormValues,
  validateLoginField,
  validateLoginForm,
  type LoginFieldName,
  type LoginFormErrors,
  type LoginFormValues,
} from "@/lib/validation/auth";

type SubmitMessage =
  | {
      text: string;
      variant: "error" | "info" | "success";
    }
  | undefined;

export function LoginForm() {
  const [values, setValues] = useState<LoginFormValues>(initialLoginFormValues);
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<LoginFieldName, boolean>>>(
    {},
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<SubmitMessage>();

  function updateField<K extends LoginFieldName>(
    field: K,
    value: LoginFormValues[K],
  ) {
    const nextValues = {
      ...values,
      [field]: value,
    };

    setValues(nextValues);

    setErrors((current) => {
      const nextErrors = { ...current };

      if (touched[field] || current[field]) {
        nextErrors[field] = validateLoginField(field, nextValues);
      }

      return nextErrors;
    });

    if (submitMessage?.variant !== "info") {
      setSubmitMessage(undefined);
    }
  }

  function handleTextChange(field: "email" | "password") {
    return (event: ChangeEvent<HTMLInputElement>) => {
      updateField(field, event.currentTarget.value);
    };
  }

  function handleBlur(field: "email" | "password") {
    return (event: FocusEvent<HTMLInputElement>) => {
      const normalizedValues =
        field === "email"
          ? {
              ...values,
              email: event.currentTarget.value.trim(),
            }
          : values;

      setTouched((current) => ({ ...current, [field]: true }));
      setValues(normalizedValues);
      setErrors((current) => ({
        ...current,
        [field]: validateLoginField(field, normalizedValues),
      }));
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedValues = normalizeLoginFormValues(values);
    const nextErrors = validateLoginForm(normalizedValues);

    setValues(normalizedValues);
    setTouched({
      email: true,
      password: true,
      rememberMe: true,
    });
    setErrors(nextErrors);

    if (hasLoginFormErrors(nextErrors)) {
      setSubmitMessage(undefined);
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage(undefined);

    try {
      await Promise.resolve();
      setSubmitMessage({
        text: "შესვლის სისტემა შემდეგ ეტაპზე დაუკავშირდება ავტორიზაციის სერვისს.",
        variant: "info",
      });
    } catch {
      setSubmitMessage({
        text: "შესვლა ვერ შესრულდა. გთხოვ, სცადო თავიდან.",
        variant: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleGoogleLogin() {
    setSubmitMessage({
      text: "Google-ით შესვლა შემდეგ ფაზაში დაემატება.",
      variant: "info",
    });
  }

  return (
    <AuthCard className="mx-auto w-full max-w-[34rem] border-primary-light/20 bg-[linear-gradient(180deg,rgba(18,14,59,0.96),rgba(11,9,38,0.98))] px-5 py-4 shadow-[0_28px_80px_rgba(6,4,20,0.44)] sm:px-6 sm:py-5">
      <AuthHeader
        align="center"
        className="space-y-2.5"
        contentClassName="space-y-1"
        descriptionClassName="mx-auto max-w-[22rem] text-sm leading-5 sm:text-[0.9375rem]"
        icon={<BrandLogo className="h-8 w-8 sm:h-9 sm:w-9" sizes="36px" />}
        iconWrapperClassName="h-12 w-12 sm:h-14 sm:w-14"
        titleId="login-title"
        titleClassName="text-[2rem] leading-none sm:text-[2.5rem]"
        title="შესვლა"
        description="შედი შენს ანგარიშზე და გააგრძელე თამაში"
      />

      <form
        noValidate
        aria-busy={isSubmitting}
        className="mt-4 space-y-1"
        onSubmit={handleSubmit}
      >
        <AuthInput
          id="login-email"
          autoComplete="email"
          className="h-12 text-[15px]"
          disabled={isSubmitting}
          error={errors.email}
          icon={Mail}
          inputMode="email"
          label="ელ. ფოსტა"
          name="email"
          onBlur={handleBlur("email")}
          onChange={handleTextChange("email")}
          placeholder="შეიყვანე შენი ელ. ფოსტა"
          type="email"
          value={values.email}
          wrapperClassName="space-y-1.5"
        />

        <PasswordField
          id="login-password"
          autoComplete="current-password"
          className="h-12 text-[15px]"
          disabled={isSubmitting}
          error={errors.password}
          label="პაროლი"
          name="password"
          onBlur={handleBlur("password")}
          onChange={handleTextChange("password")}
          placeholder="შეიყვანე შენი პაროლი"
          value={values.password}
          wrapperClassName="space-y-1.5"
        />

        <div className="flex flex-col gap-1.5 pb-1 pt-0.5 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-center gap-3 text-sm leading-6 text-text-secondary">
            <input
              checked={values.rememberMe}
              className="h-5 w-5 rounded border border-[var(--border-strong)] accent-[var(--primary-light)]"
              disabled={isSubmitting}
              name="rememberMe"
              onChange={(event) => {
                setTouched((current) => ({
                  ...current,
                  rememberMe: true,
                }));
                updateField("rememberMe", event.currentTarget.checked);
              }}
              type="checkbox"
            />
            <span>დამიმახსოვრე</span>
          </label>

          <Link
            href="/forgot-password"
            className="text-sm font-medium text-[#c48cff] hover:text-[#dfb2ff]"
          >
            დაგავიწყდა პაროლი?
          </Link>
        </div>

        <div className="space-y-2.5 pt-0.5">
          {submitMessage ? (
            <AuthMessage variant={submitMessage.variant}>
              {submitMessage.text}
            </AuthMessage>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className={cn(
              buttonVariants({
                size: "lg",
                variant: "primary",
                className:
                  "flex min-h-[3.375rem] w-full rounded-2xl text-base font-bold text-background disabled:translate-y-0 disabled:shadow-none",
              }),
            )}
          >
            {isSubmitting ? (
              <span className="inline-flex items-center gap-2">
                <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
                შესვლა მიმდინარეობს...
              </span>
            ) : (
              "შესვლა"
            )}
          </button>
        </div>

        <div className="flex items-center gap-3 py-2.5">
          <span className="h-px flex-1 bg-white/10" />
          <span className="text-sm text-text-muted">ან</span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <SocialAuthButton
          className="min-h-12 text-[15px]"
          disabled={isSubmitting}
          label="შესვლა Google-ით"
          onClick={handleGoogleLogin}
        />
        <p className="pt-2 text-center text-sm leading-6 text-text-secondary">
          არ გაქვს ანგარიში?{" "}
          <Link
            href="/register"
            className="font-semibold text-[#c48cff] hover:text-[#dfb2ff]"
          >
            რეგისტრაცია
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
