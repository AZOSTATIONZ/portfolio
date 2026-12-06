import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { profile } from "@/data/profile";
import { siteName, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${profile.name} — Electronic Engineer, Embedded Systems & IoT`,
    template: `%s — ${siteName}`,
  },
  description: profile.description,
  applicationName: `${siteName} — Portfolio`,
  authors: [{ name: profile.name, url: profile.githubUrl }],
  keywords: [
    "Tafadzwa Musendo",
    "electronic engineer",
    "embedded systems",
    "IoT",
    "LoRa",
    "ESP32",
    "Arduino",
    "PIC16F877A",
    "Harare",
    "Zimbabwe",
    "NUST",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName,
    title: `${profile.name} — Electronic Engineer, Embedded Systems & IoT`,
    description: profile.description,
    url: "/",
    locale: "en_ZW",
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} — Electronic Engineer, Embedded Systems & IoT`,
    description: profile.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Arms the reveal-on-scroll styles only when JavaScript is running. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body id="top">
        <a
          href="#main"
          className="sr-only-focusable fixed left-4 top-4 z-50 rounded-lg bg-link px-4 py-3 text-sm font-medium text-white"
        >
          Skip to content
        </a>
        <SiteHeader />
        <div className="pt-16">
          <main id="main">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
