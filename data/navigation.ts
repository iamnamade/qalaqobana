export type NavigationItemId = "home" | "leaderboard" | "about" | "rules";

export interface NavigationItem {
  id: NavigationItemId;
  label: string;
  href: string;
}

export interface FooterLink {
  label: string;
  href: string;
}

export const primaryNavigation: NavigationItem[] = [
  { id: "home", label: "მთავარი", href: "/" },
  { id: "leaderboard", label: "ლიდერბორდი", href: "/leaderboard" },
  { id: "about", label: "ჩვენ შესახებ", href: "/about" },
  { id: "rules", label: "წესები", href: "/rules" },
];

export const authNavigation: [FooterLink, FooterLink] = [
  { label: "შესვლა", href: "/login" },
  { label: "რეგისტრაცია", href: "/register" },
];

export const footerLinks: FooterLink[] = [
  { label: "წესები", href: "/rules" },
  { label: "ლიდერბორდი", href: "/leaderboard" },
  { label: "კონფიდენციალურობა", href: "/privacy" },
];
