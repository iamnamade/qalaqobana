import Link from "next/link";
import { ArrowLeft, Clock3 } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";

interface PlaceholderPageProps {
  eyebrow: string;
  title: string;
  description: string;
}

export function PlaceholderPage({
  eyebrow,
  title,
    description,
}: PlaceholderPageProps) {
  return (
    <Container className="py-14 sm:py-20 lg:py-24">
      <Card className="mx-auto max-w-3xl p-7 sm:p-9">
        <div className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-4 py-2 text-sm font-semibold text-accent">
          <Clock3 className="h-4 w-4" aria-hidden="true" />
          {eyebrow}
        </div>

        <h1 className="mt-6 text-3xl font-black tracking-tight text-text-primary sm:text-4xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-8 text-text-secondary">
          {description}
        </p>

        <p className="mt-4 text-sm leading-7 text-text-muted">
          ეს გვერდი მინიმალური საწყისი ვერსიაა, რომ ნავიგაცია გამართულად
          იმუშაოს და შემდეგ ფაზაში პირდაპირ აქ დაემატოს რეალური ფუნქციონალი.
        </p>

        <Link
          href="/"
          className={buttonVariants({
            variant: "ghost",
            className: "mt-7 gap-2 rounded-2xl",
          })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          მთავარ გვერდზე დაბრუნება
        </Link>
      </Card>
    </Container>
  );
}
