import Link from "next/link";

import { SectionHeading } from "@/components/shared/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";

const categoryChips = [
  "ქალაქი",
  "ქვეყანა",
  "სახელი",
  "გვარი",
  "ცხოველი",
  "მცენარე",
];

export function FinalCtaSection() {
  return (
    <section id="about" className="pb-16 pt-4 md:pb-20">
      <Container>
        <Card className="relative overflow-hidden p-7 sm:p-8 lg:p-10">
          <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
          <div className="absolute bottom-0 left-0 h-52 w-52 rounded-full bg-primary/16 blur-3xl" aria-hidden="true" />

          <div className="relative grid gap-8 lg:grid-cols-[1.3fr_0.9fr] lg:items-center">
            <div>
              <SectionHeading
                eyebrow="ონლაინ გამოცდილება"
                title="თამაში, რომელიც ყველას გვახსოვს"
                description="ქალაქობანა აერთიანებს კლასიკურ ქართულ სიტყვების თამაშს თანამედროვე ონლაინ გამოცდილებასთან."
              />

              <div className="mt-6 flex flex-wrap gap-3">
                {categoryChips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-[var(--border)] bg-white/4 px-4 py-2 text-sm text-text-secondary"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-4 lg:items-end">
              <p className="max-w-md text-sm leading-7 text-text-secondary lg:text-right">
                საფუძველი უკვე მზადაა რეალურ დროში ოთახების, რეიტინგების და
                მრავალმოთამაშიანი რაუნდების დასამატებლად შემდეგ ფაზაში.
              </p>
              <Link
                href="/rooms/create"
                className={buttonVariants({
                  variant: "primary",
                  size: "lg",
                  className: "rounded-2xl px-7",
                })}
              >
                დაიწყე თამაში
              </Link>
            </div>
          </div>
        </Card>
      </Container>
    </section>
  );
}
