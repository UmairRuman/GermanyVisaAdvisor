"use client";

import { createContext, useContext, type ReactNode } from "react";
import { buildMailLink } from "@/lib/contact";

// Site-wide settings the admin can change (contact email, session fee). The root layout reads
// them once and every client component picks them up here.
export type SiteSettings = { contactEmail: string; feeEur: number; pkrPerEur: number };

const SiteContext = createContext<SiteSettings>({ contactEmail: "info@germanychlo.com", feeEur: 25, pkrPerEur: 316 });

export function SiteProvider({ value, children }: { value: SiteSettings; children: ReactNode }) {
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);

/** mailto: link that points at the current contact email. */
export function useMailLink() {
  const { contactEmail } = useSite();
  return (body?: string, subject?: string) => buildMailLink(body, subject, contactEmail);
}
