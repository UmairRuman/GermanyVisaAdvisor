import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { JsonLd } from "@/components/json-ld";
import { SiteProvider } from "@/components/site-provider";
import { getContent } from "@/lib/server/content-store";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["opsz", "SOFT", "WONK"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Study in Germany, Guided Every Step`,
    template: `%s`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    title: `${SITE_NAME} — Study in Germany, Guided Every Step`,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Study in Germany, Guided Every Step`,
    description: SITE_DESCRIPTION,
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { settings } = await getContent();
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${jakarta.variable}`}
      style={{ colorScheme: "light" }}
    >
      <body className="min-h-screen bg-paper font-sans text-ink antialiased">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "EducationalOrganization",
            name: SITE_NAME,
            url: SITE_URL,
            description: SITE_DESCRIPTION,
            areaServed: ["PK", "DE"],
          }}
        />
        <SiteProvider value={{ contactEmail: settings.contactEmail, feeEur: settings.feeEur, pkrPerEur: settings.pkrPerEur }}>
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter contactEmail={settings.contactEmail} />
        </SiteProvider>
      </body>
    </html>
  );
}
