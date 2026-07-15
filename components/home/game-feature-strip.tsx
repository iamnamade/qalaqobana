import { FeatureItem } from "@/components/shared/feature-item";
import { Card } from "@/components/ui/card";
import { gameFeatures } from "@/data/game-features";
import { cn } from "@/lib/utils";

export function GameFeatureStrip() {
  return (
    <Card className="overflow-hidden p-0">
      <div className="grid md:grid-cols-2 xl:grid-cols-4">
        {gameFeatures.map((feature, index) => (
          <FeatureItem
            key={feature.title}
            {...feature}
            className={cn(
              "border-b border-[var(--border)] last:border-b-0",
              index >= 2 && "md:border-b-0",
              index % 2 === 0 && "md:border-r",
              index < gameFeatures.length - 1 && "xl:border-r",
            )}
          />
        ))}
      </div>
    </Card>
  );
}
