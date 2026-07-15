"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

import type { FooterLink, NavigationItem, NavigationItemId } from "@/data/navigation";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface MobileNavigationProps {
  activeItemId?: NavigationItemId | undefined;
  authItems: FooterLink[];
  navigationItems: NavigationItem[];
}

export function MobileNavigation({
  activeItemId,
  authItems,
  navigationItems,
}: MobileNavigationProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "მენიუს დახურვა" : "მენიუს გახსნა"}
        className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        onClick={() => setOpen((current) => !current)}
      >
        {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
      </button>

      {open ? (
        <div className="fixed inset-0 z-40 bg-background/84 backdrop-blur-sm md:hidden">
          <div className="mx-4 mt-24 rounded-[28px] border border-[var(--border-strong)] bg-[linear-gradient(180deg,rgba(24,20,72,0.96),rgba(18,16,57,0.98))] p-5 shadow-[0_26px_80px_rgba(0,0,0,0.45)]">
            <nav id="mobile-menu" aria-label="მობილური ნავიგაცია">
              <ul className="space-y-2">
                {navigationItems.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex min-h-11 items-center rounded-2xl border px-4 py-3 text-base font-medium text-text-secondary",
                        item.id === activeItemId
                          ? "border-accent/50 bg-accent/10 text-text-primary"
                          : "border-transparent bg-white/3 hover:border-[var(--border)] hover:text-text-primary",
                      )}
                      onClick={() => setOpen(false)}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {authItems.map((item, index) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={buttonVariants({
                    variant: index === 0 ? "ghost" : "primary",
                    className: "w-full rounded-2xl",
                  })}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
