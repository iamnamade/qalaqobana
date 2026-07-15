import Image from "next/image";

import { officialLogo } from "@/lib/branding";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  alt?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

export function BrandLogo({
  alt = "",
  className,
  priority = false,
  sizes = "44px",
}: BrandLogoProps) {
  return (
    <Image
      src={officialLogo.src}
      alt={alt}
      width={officialLogo.width}
      height={officialLogo.height}
      sizes={sizes}
      priority={priority}
      className={cn("h-full w-full object-contain", className)}
    />
  );
}
