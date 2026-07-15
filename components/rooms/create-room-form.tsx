"use client";

import type { FormEvent } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Bird,
  Building2,
  Check,
  ClipboardList,
  Clock3,
  Film,
  Flag,
  Globe2,
  House,
  Infinity as InfinityIcon,
  LayoutGrid,
  Leaf,
  Lock,
  PawPrint,
  Plus,
  User,
  UsersRound,
  Waves,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { AuthMessage } from "@/components/auth/auth-message";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ToggleSwitch } from "@/components/ui/toggle-switch";
import {
  categoryOptions,
  createRoomGuideSteps,
  minimumCategorySelection,
  playerCountOptions,
  roundCountOptions,
  roomTypeOptions,
  stopTimerSeconds,
  type CategoryIcon,
  type RoomTypeId,
} from "@/data/create-room";
import { mockProfile } from "@/data/join-room";
import { writeRoomPlayerSession } from "@/lib/rooms/player-session";
import { cn } from "@/lib/utils";

type SubmitMessage =
  | {
      text: string;
      variant: "error" | "info";
    }
  | undefined;

const roomTypeIconMap = {
  private: Lock,
  public: Globe2,
} as const;

const categoryIconMap: Record<CategoryIcon, LucideIcon> = {
  user: User,
  users: UsersRound,
  building: Building2,
  house: House,
  leaf: Leaf,
  paw: PawPrint,
  bird: Bird,
  globe: Globe2,
  film: Film,
  waves: Waves,
};

function FieldsetLegend({
  description,
  icon: Icon,
  title,
}: {
  description?: string;
  icon: LucideIcon;
  title: string;
}) {
  return (
    <legend className="mb-4 w-full">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-primary-light/18 bg-primary/10 text-[#b874ff]">
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        <div>
          <p className="font-semibold text-text-primary">{title}</p>
          {description ? (
            <p className="mt-1 text-sm leading-6 text-text-secondary">
              {description}
            </p>
          ) : null}
        </div>
      </div>
    </legend>
  );
}

function SummaryRow({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/7 py-3.5 last:border-b-0 last:pb-0 first:pt-0">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-primary-light/16 bg-primary/8 text-[#b874ff]">
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        <span className="text-sm font-medium text-text-secondary">{label}</span>
      </div>
      <span className="text-sm font-semibold text-text-primary">{value}</span>
    </div>
  );
}

export function CreateRoomForm() {
  const router = useRouter();
  const [roomType, setRoomType] = useState<RoomTypeId>("private");
  const [playerCount, setPlayerCount] = useState<(typeof playerCountOptions)[number]>(2);
  const [roundCount, setRoundCount] = useState<(typeof roundCountOptions)[number]>(2);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() =>
    categoryOptions.map((category) => category.id),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<SubmitMessage>();

  const selectedCategoryCount = selectedCategories.length;
  const allCategoriesSelected = selectedCategoryCount === categoryOptions.length;
  const hasMinimumCategories = selectedCategoryCount >= minimumCategorySelection;
  const selectedCategoryLabels = categoryOptions
    .filter((category) => selectedCategories.includes(category.id))
    .map((category) => category.label);
  const roomTypeLabel =
    roomTypeOptions.find((option) => option.id === roomType)?.label ?? roomType;

  function clearSubmitMessage() {
    if (submitMessage) {
      setSubmitMessage(undefined);
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!hasMinimumCategories) {
      setSubmitMessage(undefined);
      return;
    }

    setSubmitMessage({
      variant: "info",
      text: `ოთახი მზადაა: ${playerCount} მოთამაშე, ${roundCount} რაუნდი, ${selectedCategoryCount} კატეგორია და ${roomTypeLabel} ოთახი.`,
    });
  }

  async function handleCreateRoom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!hasMinimumCategories) {
      setSubmitMessage(undefined);
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage(undefined);

    try {
      const response = await fetch("/api/rooms", {
        body: JSON.stringify({
          categories: selectedCategoryLabels,
          maxPlayers: playerCount,
          playerName: `${mockProfile.nickname} Host`,
          rounds: roundCount,
          visibility: roomType,
        }),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });

      const payload = (await response.json().catch(() => null)) as
        | {
            error?: {
              message?: string;
            };
            player?: {
              id?: string;
              name?: string;
            };
            room?: {
              code?: string;
            };
          }
        | null;

      if (!response.ok) {
        setSubmitMessage({
          text: payload?.error?.message ?? "ოთახის შექმნა ვერ მოხერხდა",
          variant: "error",
        });
        return;
      }

      const roomCode = payload?.room?.code;
      const playerId = payload?.player?.id;
      const playerName = payload?.player?.name;

      if (!roomCode || !playerId || !playerName) {
        setSubmitMessage({
          text: "ოთახის შექმნა ვერ მოხერხდა",
          variant: "error",
        });
        return;
      }

      writeRoomPlayerSession({
        playerId,
        playerName,
        roomCode,
      });

      router.push(`/rooms/${roomCode}`);
    } catch {
      setSubmitMessage({
        text: "ოთახის შექმნა ვერ მოხერხდა",
        variant: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleCategoryToggle(categoryId: string) {
    clearSubmitMessage();

    setSelectedCategories((current) =>
      current.includes(categoryId)
        ? current.filter((value) => value !== categoryId)
        : [...current, categoryId],
    );
  }

  function handleSelectAllCategories() {
    clearSubmitMessage();
    setSelectedCategories(categoryOptions.map((category) => category.id));
  }

  function handleClearAllCategories() {
    clearSubmitMessage();
    setSelectedCategories([]);
  }

  const activeMessage = !hasMinimumCategories
    ? {
        variant: "error" as const,
        text: "მინიმუმ 5 კატეგორია უნდა იყოს არჩეული.",
      }
    : submitMessage;

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(320px,0.92fr)] xl:items-start">
      <Card className="p-5 sm:p-6 lg:p-7">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-primary-light/22 bg-primary/12 text-[#c995ff]">
            <UsersRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">
            ოთახის შექმნა
          </h1>
        </div>

        <form className="space-y-6" noValidate onSubmit={handleCreateRoom}>
          <fieldset className="border-b border-white/7 pb-6">
            <FieldsetLegend
              icon={UsersRound}
              title="მოთამაშეების რაოდენობა"
              description="აირჩიეთ 2-დან 10 მოთამაშემდე"
            />

            <div className="grid grid-cols-4 gap-3 sm:grid-cols-5 xl:grid-cols-8">
              {playerCountOptions.map((value) => {
                const selected = playerCount === value;

                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={selected}
                    className={cn(
                      "min-h-11 rounded-2xl border px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      selected
                        ? "border-primary-light/40 bg-[linear-gradient(180deg,rgba(124,58,237,0.94),rgba(94,44,205,0.88))] text-text-primary shadow-[0_16px_36px_rgba(124,58,237,0.24)]"
                        : "border-[var(--border)] bg-white/4 text-text-secondary hover:border-primary-light/24 hover:text-text-primary",
                    )}
                    onClick={() => {
                      clearSubmitMessage();
                      setPlayerCount(value);
                    }}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="border-b border-white/7 pb-6">
            <FieldsetLegend
              icon={Flag}
              title="რაუნდების რაოდენობა"
              description="აირჩიეთ 2-დან 10 რაუნდამდე"
            />

            <div className="grid grid-cols-4 gap-3 sm:grid-cols-5 xl:grid-cols-8">
              {roundCountOptions.map((value) => {
                const selected = roundCount === value;

                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={selected}
                    className={cn(
                      "min-h-11 rounded-2xl border px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      selected
                        ? "border-primary-light/40 bg-[linear-gradient(180deg,rgba(124,58,237,0.94),rgba(94,44,205,0.88))] text-text-primary shadow-[0_16px_36px_rgba(124,58,237,0.24)]"
                        : "border-[var(--border)] bg-white/4 text-text-secondary hover:border-primary-light/24 hover:text-text-primary",
                    )}
                    onClick={() => {
                      clearSubmitMessage();
                      setRoundCount(value);
                    }}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="border-b border-white/7 pb-6">
            <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-primary-light/18 bg-primary/10 text-[#b874ff]">
                  <LayoutGrid className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold text-text-primary">
                    კატეგორიების არჩევა
                  </p>
                  <p className="mt-1 text-sm leading-6 text-text-secondary">
                    აირჩიეთ მინიმუმ 5 კატეგორია.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                <button
                  type="button"
                  disabled={allCategoriesSelected}
                  className={cn(
                    "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60",
                    "border-primary-light/18 bg-white/4 text-text-secondary hover:-translate-y-0.5 hover:border-primary-light/28 hover:bg-primary/10 hover:text-text-primary hover:shadow-[0_10px_24px_rgba(124,58,237,0.16)]",
                  )}
                  onClick={handleSelectAllCategories}
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  ყველას მონიშვნა
                </button>

                <button
                  type="button"
                  disabled={selectedCategoryCount === 0}
                  className={cn(
                    "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60",
                    "border-primary-light/18 bg-white/4 text-text-secondary hover:-translate-y-0.5 hover:border-primary-light/28 hover:bg-primary/10 hover:text-text-primary hover:shadow-[0_10px_24px_rgba(124,58,237,0.16)]",
                  )}
                  onClick={handleClearAllCategories}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  ყველას მოხსნა
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-5">
              {categoryOptions.map((category) => {
                const selected = selectedCategories.includes(category.id);
                const Icon = categoryIconMap[category.icon];

                return (
                  <button
                    key={category.id}
                    type="button"
                    aria-pressed={selected}
                    className={cn(
                      "flex min-h-[46px] items-center gap-3 rounded-[14px] border px-4 py-2.5 text-left transition duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background hover:-translate-y-0.5",
                      selected
                        ? "border-primary-light/34 bg-[linear-gradient(180deg,rgba(124,58,237,0.3),rgba(78,38,173,0.2))] text-text-primary shadow-[0_12px_26px_rgba(124,58,237,0.18)] hover:shadow-[0_16px_28px_rgba(124,58,237,0.22)]"
                        : "border-[var(--border)] bg-white/4 text-text-secondary hover:border-primary-light/24 hover:bg-white/6 hover:text-text-primary hover:shadow-[0_10px_24px_rgba(124,58,237,0.12)]",
                    )}
                    onClick={() => handleCategoryToggle(category.id)}
                  >
                    <Icon
                      className={cn(
                        "h-[18px] w-[18px] shrink-0",
                        selected ? "text-text-primary" : "text-text-muted",
                      )}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">
                      {category.label}
                    </span>
                    <span
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition duration-200",
                        selected
                          ? "border-primary-light/24 bg-[#a764ff] text-background"
                          : "border-white/8 bg-transparent text-transparent",
                      )}
                    >
                      <Check className="h-[14px] w-[14px]" aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>

            <p
              className={cn(
                "mt-4 text-sm leading-6",
                hasMinimumCategories ? "text-text-secondary" : "text-[#ffb4b4]",
              )}
            >
              {hasMinimumCategories
                ? `არჩეულია ${selectedCategoryCount} / ${categoryOptions.length} კატეგორია`
                : "მინიმუმ 5 კატეგორია უნდა იყოს არჩეული."}
            </p>
          </fieldset>

          <fieldset className="border-b border-white/7 pb-6">
            <FieldsetLegend icon={Lock} title="ოთახის ტიპი" />

            <div className="grid gap-3 sm:grid-cols-2">
              {roomTypeOptions.map((option) => {
                const Icon = roomTypeIconMap[option.id];
                const selected = roomType === option.id;

                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={cn(
                      "flex items-center gap-4 rounded-[24px] border px-4 py-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      selected
                        ? "border-primary-light/42 bg-primary/16 shadow-[0_18px_44px_rgba(124,58,237,0.18)]"
                        : "border-[var(--border)] bg-white/4 hover:border-primary-light/24 hover:bg-white/6",
                    )}
                    onClick={() => {
                      clearSubmitMessage();
                      setRoomType(option.id);
                    }}
                  >
                    <span
                      className={cn(
                        "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border",
                        selected
                          ? "border-primary-light/34 bg-primary/18 text-[#d6b3ff]"
                          : "border-[var(--border)] bg-white/4 text-text-muted",
                      )}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-text-primary">
                        {option.label}
                      </span>
                      <span className="mt-1 block text-sm leading-6 text-text-secondary">
                        {option.description}
                      </span>
                    </span>

                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition",
                        selected
                          ? "border-primary-light/30 bg-primary/16"
                          : "border-[var(--border)] bg-transparent",
                      )}
                    >
                      <span
                        className={cn(
                          "h-3.5 w-3.5 rounded-full transition",
                          selected ? "bg-[#d6b3ff]" : "bg-transparent",
                        )}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-primary-light/18 bg-primary/10 text-[#b874ff]">
                  <Clock3 className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <div>
                  <p id="stop-timer-label" className="font-semibold text-text-primary">
                    სტოპის ტაიმერი
                  </p>
                  <p
                    id="stop-timer-description"
                    className="mt-1 text-sm leading-6 text-text-secondary"
                  >
                    სტოპის შემდეგ დაიწყება 5 წამი პასუხების დასასრულებლად.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-auto">
                <ToggleSwitch
                  ariaDescribedby="stop-timer-description"
                  ariaLabelledby="stop-timer-label"
                  checked
                  onCheckedChange={() => undefined}
                />
                <span className="text-lg font-semibold text-text-primary">
                  {stopTimerSeconds} წამი
                </span>
              </div>
            </div>

            {activeMessage ? (
              <AuthMessage variant={activeMessage.variant}>
                {activeMessage.text}
              </AuthMessage>
            ) : null}

            <button
              type="submit"
              disabled={!hasMinimumCategories || isSubmitting}
              className={buttonVariants({
                size: "lg",
                variant: "secondary",
                className: "flex w-full gap-3 rounded-[20px] text-base font-bold",
              })}
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
              ოთახის შექმნა
            </button>
          </div>
        </form>
      </Card>

      <aside className="space-y-4">
        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-primary-light/18 bg-primary/10 text-[#c995ff]">
              <ClipboardList className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight text-text-primary">
              ოთახის შეჯამება
            </h2>
          </div>

          <div className="mt-5">
            <SummaryRow icon={UsersRound} label="მოთამაშეები" value={String(playerCount)} />
            <SummaryRow icon={Flag} label="რაუნდები" value={String(roundCount)} />
            <SummaryRow
              icon={LayoutGrid}
              label="კატეგორიები"
              value={String(selectedCategoryCount)}
            />
            <SummaryRow
              icon={roomType === "private" ? Lock : Globe2}
              label="ოთახის ტიპი"
              value={roomTypeLabel}
            />
            <SummaryRow
              icon={Clock3}
              label="სტოპის ტაიმერი"
              value={`${stopTimerSeconds} წამი`}
            />
            <SummaryRow icon={InfinityIcon} label="რაუნდის დრო" value="ულიმიტო" />
          </div>

          <div className="mt-6 rounded-[24px] border border-primary-light/18 bg-primary/10 px-4 py-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-primary-light/16 bg-primary/12 text-[#c995ff]">
                <InfinityIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-semibold text-text-primary">
                  რაუნდის დროის ლიმიტი არ არსებობს.
                </p>
                <p className="mt-2 text-sm leading-6 text-text-secondary">
                  რაუნდი დასრულდება მხოლოდ მაშინ, როცა რომელიმე მოთამაშე დააჭერს
                  „სტოპ!“ ღილაკს.
                </p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="text-2xl font-extrabold tracking-tight text-text-primary">
            როგორ მუშაობს თამაში?
          </h2>

          <ol className="mt-5 space-y-3">
            {createRoomGuideSteps.map((step, index) => (
              <li key={step} className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary-light/24 bg-primary/14 text-sm font-bold text-text-primary">
                  {index + 1}
                </span>
                <span className="pt-1 text-sm leading-6 text-text-secondary">
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </Card>
      </aside>
    </div>
  );
}
