import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/login-form";
import { SiteFrame } from "@/components/layout/site-frame";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "შესვლა",
  description: "შედი ქალაქობანას ანგარიშზე და გააგრძელე თამაში.",
};

export default function LoginPage() {
  return (
    <SiteFrame compactHeader mainClassName="flex">
      <section
        className="relative flex flex-1 overflow-hidden bg-[linear-gradient(rgba(8,7,29,0.65),rgba(8,7,29,0.8)),url('/images/cover-img.png')] bg-cover bg-center bg-no-repeat lg:bg-fixed"
        aria-labelledby="login-title"
      >
        <Container className="flex flex-1 items-center justify-center py-1.5 sm:py-2.5">
          <LoginForm />
        </Container>
      </section>
    </SiteFrame>
  );
}
