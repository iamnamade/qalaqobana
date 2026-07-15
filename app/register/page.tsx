import type { Metadata } from "next";
import Link from "next/link";
import { History, ShieldCheck, Trophy, UsersRound } from "lucide-react";

import { AuthCard } from "@/components/auth/auth-card";
import { AuthHeader } from "@/components/auth/auth-header";
import { AuthLayout } from "@/components/auth/auth-layout";
import { RegisterForm } from "@/components/auth/register-form";
import { SiteFrame } from "@/components/layout/site-frame";
import { BrandLogo } from "@/components/shared/brand-logo";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "რეგისტრაცია",
  description:
    "შექმენი ქალაქობანას ანგარიში, ითამაშე მეგობრებთან ერთად და დააგროვე ქულები.",
};

const registerBenefits = [
  {
    description: "დაიმახსოვრე შენი შედეგები, პროგრესი და მომავალი ოთახები ერთ ანგარიშში.",
    icon: Trophy,
    title: "შეინახე შენი პროგრესი",
  },
  {
    description: "დააგროვე ქულები, აიმაღლე შედეგები და დაიკავე ადგილი საერთო რეიტინგში.",
    icon: History,
    title: "გაიუმჯობესე რეიტინგი",
  },
  {
    description: "მოიწვიე მეგობრები და ერთ სივრცეში ითამაშე რეალურ დროში შეფერხების გარეშე.",
    icon: UsersRound,
    title: "ითამაშე მეგობრებთან ერთად",
  },
] as const;

export default function RegisterPage() {
  return (
    <SiteFrame mainClassName="flex">
      <AuthLayout
        intro={
          <AuthCard
            embedded
            className="flex h-full flex-col justify-between px-6 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-10"
          >
            <div>
              <AuthHeader
                icon={<BrandLogo className="h-11 w-11" sizes="44px" />}
                iconWrapperClassName="h-16 w-16 rounded-[24px] border-primary-light/22 shadow-[0_18px_46px_rgba(124,58,237,0.2)]"
                title="შემოუერთდი ქალაქობანას"
                titleClassName="text-[clamp(2.4rem,5vw,4rem)] sm:text-[clamp(2.8rem,5vw,4.2rem)]"
                description="შექმენი ახალი ანგარიში და დაუმატე თამაშს საკუთარი პროგრესი, შედეგები და მომავალი ოთახები."
                descriptionClassName="max-w-[30rem] text-base leading-8 text-text-secondary sm:text-lg"
                caption="იგივე იისფერი ატმოსფერო, უფრო დახვეწილი გამოცდილებით და მზად მრავალმოთამაშიანი თამაშისთვის."
                className="max-w-[32rem]"
                contentClassName="space-y-3"
              />

              <ul className="mt-8 grid gap-3">
                {registerBenefits.map((benefit) => {
                  const Icon = benefit.icon;

                  return (
                    <li
                      key={benefit.title}
                      className="group rounded-[24px] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.03))] px-4 py-4 transition duration-200 ease-out hover:-translate-y-0.5 hover:border-primary-light/22 hover:shadow-[0_18px_40px_rgba(124,58,237,0.16)]"
                    >
                      <div className="flex items-start gap-4">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-primary-light/20 bg-primary/12 text-[#d2a5ff] transition duration-200 group-hover:bg-primary/18 group-hover:text-text-primary">
                          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                        </span>
                        <div>
                          <h2 className="text-lg font-semibold text-text-primary">
                            {benefit.title}
                          </h2>
                          <p className="mt-1 text-sm leading-6 text-text-secondary">
                            {benefit.description}
                          </p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-8 space-y-4">
              <div className="rounded-[24px] border border-primary-light/16 bg-primary/10 px-4 py-4 text-sm leading-6 text-text-secondary shadow-[0_18px_40px_rgba(8,7,29,0.18)]">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary-light/18 bg-primary/12 text-[#d2a5ff]">
                    <ShieldCheck className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <p>
                    უსაფრთხო და დაცული გამოცდილება. რეგისტრაციის რეალური ავტორიზაცია
                    უსაფრთხოდ დაემატება backend ეტაპზე.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-[22px] border border-white/8 bg-white/4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm leading-6 text-text-secondary">
                  უკვე გაქვს ანგარიში? დაბრუნდი ავტორიზაციაზე.
                </p>
                <Link
                  href="/login"
                  className={buttonVariants({
                    variant: "ghost",
                    className:
                      "min-h-10 rounded-full border-primary-light/18 px-4 text-sm",
                  })}
                >
                  შესვლა
                </Link>
              </div>
            </div>
          </AuthCard>
        }
        form={<RegisterForm />}
      />
    </SiteFrame>
  );
}
