import type { ReactNode } from "react";

import { Container } from "@/components/ui/container";

interface AuthLayoutProps {
  footerNote?: ReactNode;
  form: ReactNode;
  intro: ReactNode;
}

export function AuthLayout({ footerNote, form, intro }: AuthLayoutProps) {
  return (
    <section className="relative flex flex-1 overflow-hidden bg-[linear-gradient(rgba(8,7,29,0.8),rgba(8,7,29,0.88)),url('/images/cover-img.png')] bg-cover bg-center bg-no-repeat lg:bg-fixed">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_left_top,rgba(124,58,237,0.24),transparent_36%),radial-gradient(circle_at_right_center,rgba(168,85,247,0.12),transparent_28%),linear-gradient(180deg,rgba(8,7,29,0.08)_0%,rgba(8,7,29,0.32)_24%,rgba(8,7,29,0.78)_100%)]"
      />

      <Container className="relative z-10 flex flex-1 items-center py-4 sm:py-6 lg:py-8">
        <div className="mx-auto w-full max-w-[1120px]">
          <div className="overflow-hidden rounded-[34px] border border-primary-light/16 bg-[linear-gradient(180deg,rgba(17,14,55,0.9),rgba(10,8,36,0.96))] shadow-[0_32px_90px_rgba(5,3,18,0.52)] backdrop-blur-xl">
            <div className="grid md:grid-cols-[0.94fr_1.06fr] lg:min-h-[min(78vh,760px)]">
              <div className="border-b border-white/8 md:border-b-0 md:border-r md:border-white/8">
                {intro}
              </div>
              <div>{form}</div>
            </div>
          </div>

          {footerNote ? (
            <div className="mt-6 flex justify-center">{footerNote}</div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
