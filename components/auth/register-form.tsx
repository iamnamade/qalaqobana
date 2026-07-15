"use client";

import Link from "next/link";
import { LoaderCircle, Mail, UserRound } from "lucide-react";
import { useState } from "react";
import type { ChangeEvent, FocusEvent, FormEvent } from "react";

import { AuthCard } from "@/components/auth/auth-card";
import { AuthHeader } from "@/components/auth/auth-header";
import { AuthInput } from "@/components/auth/auth-input";
import { AuthMessage } from "@/components/auth/auth-message";
import { PasswordField } from "@/components/auth/password-field";
import { PasswordStrength } from "@/components/auth/password-strength";
import { SocialAuthButton } from "@/components/auth/social-auth-button";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  getPasswordStrength,
  hasRegisterFormErrors,
  initialRegisterFormValues,
  normalizeRegisterFormValues,
  validateRegisterField,
  validateRegisterForm,
  type RegisterFieldName,
  type RegisterFormErrors,
  type RegisterFormValues,
} from "@/lib/validation/auth";

type SubmitMessage =
  | {
      text: string;
      variant: "error" | "info" | "success";
    }
  | undefined;

const registerFieldClassName =
  "h-[56px] rounded-[22px] border-[var(--border-strong)] bg-[linear-gradient(180deg,rgba(18,15,58,0.88),rgba(11,9,39,0.96))] pl-12 text-base shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition duration-200 ease-out placeholder:text-text-muted/55 focus:border-primary-light/60 focus:ring-primary-light/28";

const registerFieldWrapperClassName = "space-y-2.5";
const registerFieldLabelClassName = "text-sm font-medium text-text-primary";
const registerFieldIconClassName = "h-[18px] w-[18px]";
const registerPasswordToggleClassName = "h-10 w-10 rounded-full";
const registerPasswordToggleIconClassName = "h-[18px] w-[18px]";

export function RegisterForm() {
  const [values, setValues] = useState<RegisterFormValues>(
    initialRegisterFormValues,
  );
  const [errors, setErrors] = useState<RegisterFormErrors>({});
  const [touched, setTouched] = useState<
    Partial<Record<RegisterFieldName, boolean>>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<SubmitMessage>();

  const passwordStrength = getPasswordStrength(values.password);

  function updateField<K extends RegisterFieldName>(
    field: K,
    value: RegisterFormValues[K],
  ) {
    const nextValues = {
      ...values,
      [field]: value,
    };

    setValues(nextValues);

    setErrors((current) => {
      const nextErrors = { ...current };

      if (touched[field] || current[field]) {
        nextErrors[field] = validateRegisterField(field, nextValues);
      }

      if (
        field === "password" &&
        (touched.confirmPassword || current.confirmPassword)
      ) {
        nextErrors.confirmPassword = validateRegisterField(
          "confirmPassword",
          nextValues,
        );
      }

      return nextErrors;
    });

    if (submitMessage?.variant !== "info") {
      setSubmitMessage(undefined);
    }
  }

  function handleTextChange(
    field: "name" | "email" | "password" | "confirmPassword",
  ) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      updateField(field, event.currentTarget.value);
    };
  }

  function handleBlur(field: RegisterFieldName) {
    return (event: FocusEvent<HTMLInputElement>) => {
      const normalizedValues =
        field === "name" || field === "email"
          ? {
              ...values,
              [field]: event.currentTarget.value.trim(),
            }
          : values;

      setTouched((current) => ({ ...current, [field]: true }));
      setValues(normalizedValues);
      setErrors((current) => ({
        ...current,
        [field]: validateRegisterField(field, normalizedValues),
        ...(field === "password" &&
        (touched.confirmPassword || current.confirmPassword)
          ? {
              confirmPassword: validateRegisterField(
                "confirmPassword",
                normalizedValues,
              ),
            }
          : {}),
      }));
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedValues = normalizeRegisterFormValues(values);
    const nextErrors = validateRegisterForm(normalizedValues);

    setValues(normalizedValues);
    setTouched({
      confirmPassword: true,
      email: true,
      name: true,
      password: true,
      termsAccepted: true,
    });
    setErrors(nextErrors);

    if (hasRegisterFormErrors(nextErrors)) {
      setSubmitMessage(undefined);
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage(undefined);

    try {
      await Promise.resolve();
      setSubmitMessage({
        text: "რეგისტრაციის სისტემა შემდეგ ეტაპზე დაუკავშირდება მონაცემთა ბაზას.",
        variant: "info",
      });
    } catch {
      setSubmitMessage({
        text: "რეგისტრაცია ვერ დასრულდა. გთხოვ, სცადო თავიდან.",
        variant: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleGoogleRegistration() {
    setSubmitMessage({
      text: "Google-ით რეგისტრაცია შემდეგ ფაზაში დაემატება.",
      variant: "info",
    });
  }

  return (
    <AuthCard
      embedded
      className="flex h-full flex-col justify-center px-6 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-10"
    >
      <div className="mx-auto w-full max-w-[34rem]">
        <AuthHeader
          icon={<UserRound className="h-7 w-7" aria-hidden="true" />}
          iconWrapperClassName="h-16 w-16 rounded-[24px] border-primary-light/20 text-[#d39fff]"
          title="რეგისტრაცია"
          titleClassName="text-[clamp(2.25rem,4vw,3.5rem)]"
          description="შექმენი ახალი ანგარიში და დაიწყე თამაში."
          descriptionClassName="text-base leading-7 text-text-secondary"
          caption="შეავსე რამდენიმე ველი და დაამატე საკუთარი სივრცე ქალაქობანაში."
          className="max-w-[30rem]"
          contentClassName="space-y-3"
        />

        <form
          noValidate
          aria-busy={isSubmitting}
          className="mt-8 space-y-5 sm:mt-9"
          onSubmit={handleSubmit}
        >
          <AuthInput
            id="register-name"
            autoComplete="name"
            className={registerFieldClassName}
            disabled={isSubmitting}
            error={errors.name}
            icon={UserRound}
            iconClassName={registerFieldIconClassName}
            label="სახელი"
            labelClassName={registerFieldLabelClassName}
            maxLength={40}
            name="name"
            onBlur={handleBlur("name")}
            onChange={handleTextChange("name")}
            placeholder="შეიყვანე შენი სახელი"
            value={values.name}
            wrapperClassName={registerFieldWrapperClassName}
          />

          <AuthInput
            id="register-email"
            autoComplete="email"
            className={registerFieldClassName}
            disabled={isSubmitting}
            error={errors.email}
            icon={Mail}
            iconClassName={registerFieldIconClassName}
            inputMode="email"
            label="ელ. ფოსტა"
            labelClassName={registerFieldLabelClassName}
            name="email"
            onBlur={handleBlur("email")}
            onChange={handleTextChange("email")}
            placeholder="შეიყვანე ელ. ფოსტა"
            type="email"
            value={values.email}
            wrapperClassName={registerFieldWrapperClassName}
          />

          <PasswordField
            id="register-password"
            autoComplete="new-password"
            className={registerFieldClassName}
            disabled={isSubmitting}
            error={errors.password}
            iconClassName={registerFieldIconClassName}
            label="პაროლი"
            labelClassName={registerFieldLabelClassName}
            name="password"
            onBlur={handleBlur("password")}
            onChange={handleTextChange("password")}
            placeholder="შეიყვანე პაროლი"
            toggleButtonClassName={registerPasswordToggleClassName}
            toggleIconClassName={registerPasswordToggleIconClassName}
            value={values.password}
            wrapperClassName={registerFieldWrapperClassName}
          />

          <div className="pt-1">
            <PasswordStrength strength={passwordStrength} />
          </div>

          <PasswordField
            id="register-confirm-password"
            autoComplete="new-password"
            className={registerFieldClassName}
            disabled={isSubmitting}
            error={errors.confirmPassword}
            iconClassName={registerFieldIconClassName}
            label="გაიმეორე პაროლი"
            labelClassName={registerFieldLabelClassName}
            name="confirmPassword"
            onBlur={handleBlur("confirmPassword")}
            onChange={handleTextChange("confirmPassword")}
            placeholder="გაიმეორე პაროლი"
            toggleButtonClassName={registerPasswordToggleClassName}
            toggleIconClassName={registerPasswordToggleIconClassName}
            value={values.confirmPassword}
            wrapperClassName={registerFieldWrapperClassName}
          />

          <div className="space-y-2.5 pt-1">
            <label className="flex items-start gap-3 rounded-[18px] border border-white/8 bg-white/4 px-4 py-3.5 text-sm leading-6 text-text-secondary transition duration-200 hover:border-primary-light/18 hover:bg-white/6">
              <input
                aria-describedby={errors.termsAccepted ? "terms-error" : undefined}
                aria-invalid={Boolean(errors.termsAccepted)}
                checked={values.termsAccepted}
                className="mt-0.5 h-5 w-5 rounded-md border border-[var(--border-strong)] bg-transparent accent-[var(--primary-light)]"
                disabled={isSubmitting}
                name="termsAccepted"
                onChange={(event) => {
                  setTouched((current) => ({
                    ...current,
                    termsAccepted: true,
                  }));
                  updateField("termsAccepted", event.currentTarget.checked);
                }}
                type="checkbox"
              />
              <span>
                ვეთანხმები{" "}
                <Link
                  href="/rules"
                  className="font-medium text-accent hover:text-accent-light"
                >
                  წესებს
                </Link>{" "}
                და{" "}
                <Link
                  href="/privacy"
                  className="font-medium text-accent hover:text-accent-light"
                >
                  პირობებს
                </Link>
              </span>
            </label>

            <div className="min-h-6">
              {errors.termsAccepted ? (
                <p id="terms-error" className="text-sm leading-6 text-[#ffb4b4]">
                  {errors.termsAccepted}
                </p>
              ) : null}
            </div>
          </div>

          <div className="space-y-4 pt-1">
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
                    "flex h-14 w-full rounded-[22px] text-base font-bold text-background shadow-[0_18px_42px_rgba(251,191,36,0.24)] disabled:translate-y-0 disabled:shadow-none",
                }),
              )}
            >
              {isSubmitting ? (
                <span className="inline-flex items-center gap-2">
                  <LoaderCircle
                    className="h-5 w-5 animate-spin"
                    aria-hidden="true"
                  />
                  ანგარიში იქმნება...
                </span>
              ) : (
                "რეგისტრაცია"
              )}
            </button>
          </div>

          <div className="flex items-center gap-4 py-4">
            <span className="h-px flex-1 bg-white/10" />
            <span className="text-sm text-text-muted">ან</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <SocialAuthButton
            aria-describedby="google-register-note"
            className="min-h-[56px] rounded-[22px] border border-white/10 bg-[rgba(13,11,44,0.88)] text-text-primary shadow-[0_12px_30px_rgba(5,3,18,0.18)] transition duration-200 hover:-translate-y-0.5 hover:border-primary-light/28 hover:bg-white/6 hover:shadow-[0_18px_34px_rgba(124,58,237,0.16)]"
            disabled={isSubmitting}
            label="რეგისტრაცია Google-ით"
            onClick={handleGoogleRegistration}
          />
          <p
            id="google-register-note"
            className="mt-3 text-center text-sm leading-6 text-text-muted"
          >
            Google-ით რეგისტრაცია მომავალ ფაზაში დაემატება.
          </p>

          <p className="pt-3 text-center text-sm leading-7 text-text-secondary">
            უკვე გაქვს ანგარიში?{" "}
            <Link
              href="/login"
              className="font-semibold text-accent hover:text-accent-light"
            >
              შესვლა
            </Link>
          </p>
        </form>
      </div>
    </AuthCard>
  );
}
