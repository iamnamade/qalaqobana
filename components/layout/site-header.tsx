import Link from "next/link";

import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { BrandLogo } from "@/components/shared/brand-logo";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import {
  authNavigation,
  primaryNavigation,
  type NavigationItemId,
} from "@/data/navigation";
import { cn } from "@/lib/utils";

interface SiteHeaderProps {
  activeItemId?: NavigationItemId | undefined;
  compact?: boolean | undefined;
}

export function SiteHeader({ activeItemId, compact }: SiteHeaderProps) {
  const [loginLink, registerLink] = authNavigation;

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[rgba(8,7,29,0.74)] backdrop-blur-xl">
      <Container
        className={cn(
          "flex max-w-[1440px] items-center gap-5",
          compact ? "h-[68px]" : "h-[72px]",
        )}
      >
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          aria-label="ქალაქობანას მთავარი გვერდი"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center sm:h-10 sm:w-10">
            <BrandLogo priority sizes="(max-width: 639px) 36px, 40px" />
          </span>
          <span className="text-xl font-black tracking-tight text-text-primary sm:text-[1.9rem]">
            ქალაქობანა
          </span>
        </Link>

        <nav className="hidden flex-1 justify-center md:flex" aria-label="მთავარი ნავიგაცია">
          <ul className="flex items-center gap-1 lg:gap-3">
            {primaryNavigation.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className={cn(
                    "rounded-2xl px-4 py-2.5 text-sm font-medium text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background hover:text-text-primary lg:px-5",
                    item.id === activeItemId &&
                      "text-text-primary shadow-[inset_0_-2px_0_0_var(--accent)]",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto hidden items-center gap-3 md:flex">
          <Link
            href={loginLink.href}
            className={buttonVariants({
              variant: "ghost",
              className: "min-h-10 rounded-2xl px-5 py-2.5 text-sm",
            })}
          >
            {loginLink.label}
          </Link>
          <Link
            href={registerLink.href}
            className={buttonVariants({
              variant: "primary",
              className: "min-h-10 rounded-2xl px-5 py-2.5 text-sm",
            })}
          >
            {registerLink.label}
          </Link>
        </div>

        <div className="ml-auto md:hidden">
          <MobileNavigation
            activeItemId={activeItemId}
            authItems={authNavigation}
            navigationItems={primaryNavigation}
          />
        </div>
      </Container>
    </header>
  );
}
