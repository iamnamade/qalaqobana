import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { officialLogo } from "@/lib/branding";
import "./globals.css";

const qalaqobanaGeorgian = localFont({
  display: "swap",
  fallback: ["sans-serif"],
  src: [
    {
      path: "../public/fonts/bpg_nino_medium.otf",
      style: "normal",
      weight: "500",
    },
  ],
  variable: "--font-qalaqobana-georgian",
});

export const metadata: Metadata = {
  title: {
    default: "ქალაქობანა — ითამაშე მეგობრებთან ერთად",
    template: "%s | ქალაქობანა",
  },
  description:
    "შექმენი ოთახი, მოიწვიე მეგობრები და ითამაშე ქალაქობანა ონლაინ.",
  applicationName: "ქალაქობანა",
  keywords: [
    "ქალაქობანა",
    "ქართული თამაში",
    "ონლაინ სიტყვების თამაში",
    "მეგობრებთან თამაში",
    "ლიდერბორდი",
  ],
  openGraph: {
    images: [
      {
        alt: "Qalaqobana logo",
        height: officialLogo.height,
        url: officialLogo.src,
        width: officialLogo.width,
      },
    ],
    title: "ქალაქობანა — ითამაშე მეგობრებთან ერთად",
    description:
      "შექმენი ოთახი, მოიწვიე მეგობრები და ითამაშე ქალაქობანა ონლაინ.",
    locale: "ka_GE",
    type: "website",
    siteName: "ქალაქობანა",
  },
  icons: {
    apple: [
      {
        sizes: "500x500",
        type: "image/png",
        url: officialLogo.src,
      },
    ],
    icon: [
      {
        sizes: "500x500",
        type: "image/png",
        url: officialLogo.src,
      },
    ],
    shortcut: [
      {
        type: "image/png",
        url: officialLogo.src,
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#08071d",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ka"
      className={`${qalaqobanaGeorgian.variable} h-full scroll-smooth`}
      // Browser extensions (e.g. Dark Reader) inject attributes such as
      // data-darkreader-proxy-injected into <html> before hydration, which
      // would otherwise throw a hydration mismatch on every page load.
      suppressHydrationWarning
    >
      <body
        suppressHydrationWarning
        className="min-h-full bg-background font-sans text-text-primary antialiased"
      >
        {children}
      </body>
    </html>
  );
}
