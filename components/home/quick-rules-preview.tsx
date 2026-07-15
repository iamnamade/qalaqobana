import { CircleX, Clock3, Star, Target, Type } from "lucide-react";

import { Card } from "@/components/ui/card";
import { quickRules, type RuleIcon } from "@/data/game-rules";

const iconMap: Record<RuleIcon, typeof Clock3> = {
  clock: Clock3,
  type: Type,
  star: Star,
  target: Target,
  x: CircleX,
};

export function QuickRulesPreview() {
  return (
    <section id="rules" aria-labelledby="quick-rules-title">
      <Card className="h-full p-[1.125rem] sm:p-5">
        <div className="mb-3.5">
          <h2
            id="quick-rules-title"
            className="text-xl font-extrabold tracking-tight text-text-primary sm:text-[1.65rem]"
          >
            სწრაფი წესები
          </h2>
          <p className="mt-2 text-sm leading-5 text-text-secondary">
            რამდენიმე მოკლე წესი, რომ თამაში სწრაფად დაიწყოთ.
          </p>
        </div>

        <ul className="space-y-3">
          {quickRules.map((rule) => {
            const Icon = iconMap[rule.icon];

            return (
              <li key={rule.text} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-white/4 text-accent">
                  <Icon className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
                </span>
                <span className="text-sm leading-5 text-text-secondary">
                  {rule.text}
                </span>
              </li>
            );
          })}
        </ul>
      </Card>
    </section>
  );
}
