import type { Metadata } from "next";

import { SiteFrame } from "@/components/layout/site-frame";
import { CreateRoomForm } from "@/components/rooms/create-room-form";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "ოთახის შექმნა — ქალაქობანა",
  description:
    "შექმენი ქალაქობანას ოთახი, აირჩიე მოთამაშეები, რაუნდები და კატეგორიები და დაიწყე თამაში მეგობრებთან ერთად.",
};

export default function CreateRoomPage() {
  return (
    <SiteFrame compactHeader>
      <section className="relative overflow-hidden bg-[linear-gradient(rgba(8,7,29,0.72),rgba(8,7,29,0.84)),url('/images/cover-img.png')] bg-cover bg-center bg-no-repeat lg:bg-fixed">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_left,rgba(124,58,237,0.18),transparent_42%),radial-gradient(circle_at_right,rgba(251,191,36,0.1),transparent_34%)]" />

        <Container className="relative max-w-[1440px] py-5 sm:py-6 lg:py-7">
          <CreateRoomForm />
        </Container>
      </section>
    </SiteFrame>
  );
}
