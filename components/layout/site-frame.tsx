import type { ReactNode } from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import type { NavigationItemId } from "@/data/navigation";
import { cn } from "@/lib/utils";

interface SiteFrameProps {
  children: ReactNode;
  activeItemId?: NavigationItemId | undefined;
  compactHeader?: boolean | undefined;
  mainClassName?: string | undefined;
}

export function SiteFrame({
  children,
  activeItemId,
  compactHeader,
  mainClassName,
}: SiteFrameProps) {
  return (
    <div className="relative isolate flex min-h-[100svh] flex-col">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[32rem] bg-[radial-gradient(circle_at_top,rgba(124,58,237,0.26),transparent_60%)]" />
      <SiteHeader activeItemId={activeItemId} compact={compactHeader} />
      <main className={cn("flex-1", mainClassName)}>{children}</main>
      <SiteFooter />
    </div>
  );
}
