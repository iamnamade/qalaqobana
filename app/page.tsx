import { HeroSection } from "@/components/home/hero-section";
import { HowToPlayPreview } from "@/components/home/how-to-play-preview";
import { LeaderboardPreview } from "@/components/home/leaderboard-preview";
import { QuickRulesPreview } from "@/components/home/quick-rules-preview";
import { SiteFrame } from "@/components/layout/site-frame";
import { Container } from "@/components/ui/container";

export default function Home() {
  return (
    <SiteFrame activeItemId="home">
      <HeroSection />
      <section className="pb-8 pt-4 md:pb-10 md:pt-5">
        <Container className="max-w-[1440px]">
          <div className="grid gap-5 lg:grid-cols-[1.02fr_1.08fr_1fr]">
            <HowToPlayPreview />
            <LeaderboardPreview />
            <QuickRulesPreview />
          </div>
        </Container>
      </section>
    </SiteFrame>
  );
}
