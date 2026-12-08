import {
  Briefcase,
  CalendarCheck,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Handshake,
  HeartPulse,
  Home,
  Landmark,
  Languages,
  Map,
  PlaneTakeoff,
  ShieldCheck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

// Services store an icon by name so they can be edited as plain data from the admin page.
export const ICONS = {
  GraduationCap,
  FileText,
  ClipboardCheck,
  ShieldCheck,
  Wallet,
  HeartPulse,
  Home,
  PlaneTakeoff,
  Handshake,
  Briefcase,
  Landmark,
  Languages,
  Map,
  Users,
  CalendarCheck,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as [IconName, ...IconName[]];

export function iconFor(name: string): LucideIcon {
  return (ICONS as Record<string, LucideIcon>)[name] ?? GraduationCap;
}
