import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { howToPlaySteps } from "@/data/game-rules";

export function HowToPlayPreview() {
  return (
    <section aria-labelledby="how-to-play-title">
      <Card className="h-full p-[1.125rem] sm:p-5">
        <div className="mb-3.5">
          <h2
            id="how-to-play-title"
            className="text-xl font-extrabold tracking-tight text-text-primary sm:text-[1.65rem]"
          >
            როგორ ვითამაშოთ?
          </h2>
        </div>

        <ol className="space-y-2.5">
          {howToPlaySteps.map((step, index) => (
            <li
              key={step}
              className="flex items-center gap-3 rounded-2xl bg-white/3 px-3 py-2"
            >
              <span className="flex h-[1.875rem] w-[1.875rem] shrink-0 items-center justify-center rounded-xl bg-primary/34 text-sm font-bold text-text-primary">
                {index + 1}
              </span>
              <span className="text-sm leading-5 text-text-secondary">{step}</span>
            </li>
          ))}
        </ol>

        <Link
          href="/rules"
          className={buttonVariants({
            variant: "link",
            className:
              "mt-5 min-h-0 justify-start gap-2 px-0 py-0 text-sm font-semibold text-accent hover:text-accent-light",
          })}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          ყველა წესის ნახვა
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Card>
    </section>
  );
}
