import Link from "next/link";
import type { SVGProps } from "react";

import { BrandLogo } from "@/components/shared/brand-logo";
import { Container } from "@/components/ui/container";
import { primaryNavigation } from "@/data/navigation";
import { cn } from "@/lib/utils";

function DiscordIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M8.7 8.2a7.2 7.2 0 0 0-.6 1.1 10.5 10.5 0 0 1 3.2-1.1 10.7 10.7 0 0 1 3.4 0c1.1.2 2.2.6 3.2 1.1a7.2 7.2 0 0 0-.6-1.1 13 13 0 0 0-2-.6l-.2.4a8.3 8.3 0 0 1 2.7 1.2c-.3 1.8-.9 3.6-1.8 5.2a8.9 8.9 0 0 1-2.3-.9l.5-.7c-.4.2-.8.3-1.2.4a4.8 4.8 0 0 1-2.2 0c-.4-.1-.8-.2-1.2-.4l.5.7c-.7.4-1.5.7-2.3.9a14.7 14.7 0 0 1-1.8-5.2 8.3 8.3 0 0 1 2.7-1.2l-.2-.4c-.7.2-1.4.4-2 .6Z"
        className="fill-current"
      />
      <path
        d="M10.1 12.5c.5 0 .9-.5.9-1s-.4-1-.9-1-.9.5-.9 1 .4 1 .9 1ZM13.9 12.5c.5 0 .9-.5.9-1s-.4-1-.9-1-.9.5-.9 1 .4 1 .9 1Z"
        className="fill-[rgba(22,18,54,0.85)]"
      />
    </svg>
  );
}

function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <rect
        x="4.25"
        y="4.25"
        width="15.5"
        height="15.5"
        rx="4.75"
        className="stroke-current"
        strokeWidth="1.7"
      />
      <circle
        cx="12"
        cy="12"
        r="3.4"
        className="stroke-current"
        strokeWidth="1.7"
      />
      <circle cx="17.1" cy="6.95" r="1" className="fill-current" />
    </svg>
  );
}

function YouTubeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M20.2 8.4a2.5 2.5 0 0 0-1.76-1.76C16.9 6.2 12 6.2 12 6.2s-4.9 0-6.44.44A2.5 2.5 0 0 0 3.8 8.4c-.44 1.54-.44 3.6-.44 3.6s0 2.06.44 3.6a2.5 2.5 0 0 0 1.76 1.76c1.54.44 6.44.44 6.44.44s4.9 0 6.44-.44a2.5 2.5 0 0 0 1.76-1.76c.44-1.54.44-3.6.44-3.6s0-2.06-.44-3.6Z"
        className="fill-current"
      />
      <path d="M10.4 9.7v4.6l4.1-2.3-4.1-2.3Z" fill="rgba(22,18,54,0.85)" />
    </svg>
  );
}

const socialLinks = [
  { label: "Discord", href: "https://discord.com", Icon: DiscordIcon },
  { label: "Instagram", href: "https://instagram.com", Icon: InstagramIcon },
  { label: "YouTube", href: "https://youtube.com", Icon: YouTubeIcon },
] as const;

export function SiteFooter() {
  return (
    <footer className="pb-4 pt-3 sm:pb-5 sm:pt-4">
      <Container className="max-w-[1440px]">
        <div
          data-testid="site-footer-shell"
          className="rounded-[24px] border border-white/8 bg-[rgba(22,18,54,0.85)] px-5 py-4 shadow-[0_18px_44px_rgba(6,4,20,0.28)] backdrop-blur-sm sm:px-6 sm:py-5 lg:px-8"
        >
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)_auto] lg:items-center">
            <div className="flex flex-col items-center gap-2.5 text-center lg:flex-row lg:text-left">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[radial-gradient(circle_at_top,rgba(159,103,255,0.24),rgba(66,29,146,0.12)_60%,transparent)]">
                <BrandLogo sizes="44px" />
              </span>
              <div className="space-y-1">
                <p className="text-[1.55rem] font-black tracking-tight text-text-primary">
                  ქალაქობანა
                </p>
                <p className="text-xs leading-5 text-text-muted sm:text-sm">
                  ქართული მრავალმოთამაშიანი სიტყვების თამაში
                </p>
              </div>
            </div>

            <nav
              aria-label="ქვედა ნავიგაცია"
              className="flex justify-center lg:border-x lg:border-white/8 lg:px-6"
            >
              <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-sm text-text-secondary lg:w-full lg:justify-evenly">
                {primaryNavigation.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      className="rounded-full px-1 py-0.5 transition duration-200 hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[rgba(22,18,54,0.85)]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="flex items-center justify-center gap-2.5 lg:justify-end">
              {socialLinks.map(({ href, Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-full border border-primary-light/30 bg-[rgba(15,12,40,0.72)] text-text-primary shadow-[0_10px_24px_rgba(5,3,18,0.22)] transition duration-200",
                    "hover:scale-105 hover:border-primary-light/50 hover:text-white hover:shadow-[0_0_0_1px_rgba(168,85,247,0.25),0_0_24px_rgba(124,58,237,0.28)]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-light/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[rgba(22,18,54,0.85)]",
                  )}
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          <div className="mt-4 h-px bg-white/10" />

          <div className="pt-3 text-center">
            <p className="text-sm leading-5 text-text-muted">
              © 2026 ქალაქობანა. ყველა უფლება დაცულია.
            </p>
            <p className="mt-1 text-sm leading-5 text-text-muted">
              შექმნილია <span className="font-medium text-accent">Luka Kharaishvili-ს</span> მიერ
            </p>
          </div>
        </div>
      </Container>
    </footer>
  );
}
