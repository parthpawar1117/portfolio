import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { SiteNav } from "@/components/SiteNav";
import { Footer } from "@/components/Footer";
import { LoadingScreen } from "@/components/LoadingScreen";
import { PixelField } from "@/components/PixelField";
import { BurstParticles } from "@/components/BurstParticles";
import { SmoothScroll } from "@/components/SmoothScroll";
import { BurstProvider } from "@/components/BurstContext";
import { EasterEggs } from "@/components/EasterEggs";
import { site } from "@/lib/content";
import { siteUrl } from "@/lib/siteUrl";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const TITLE = "Parth Pawar — AI/ML Engineer, Builder & Entrepreneur";
const DESCRIPTION =
  "Parth Pawar — AI/ML engineering student in Pune building intelligent products: machine learning, HCI research, and engineering innovation. Co-founder of FundNexus and inventor of AdvanceMask.";

// external profile URLs (drop mailto: and local files) — ties the name to
// this site and the linked profiles.
const sameAs = site.socials
  .map((s) => s.href)
  .filter((href) => /^https?:\/\//.test(href));

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: TITLE,
    template: "%s · Parth Pawar",
  },
  description: DESCRIPTION,
  applicationName: "Parth Pawar",
  keywords: [
    "Parth Pawar",
    "Parth Pawar portfolio",
    "Parth Pawar AI ML",
    "Parth Pawar Pune",
    "AI/ML engineer",
    "machine learning",
    "AI engineering student",
    "HCI research",
    "FundNexus",
    "AdvanceMask",
    "Jigyasa 2022",
    "EEG Data Analysis",
    "CampusFix",
    "LibraIQ",
    "Vijaybhoomi University",
    "Pune",
    "Maharashtra",
  ],
  authors: [{ name: "Parth Pawar", url: siteUrl }],
  creator: "Parth Pawar",
  publisher: "Parth Pawar",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Parth Pawar",
    title: TITLE,
    description: DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "technology",
};

// Person + WebSite + ProfilePage structured data.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: "Parth Pawar",
      url: siteUrl,
      jobTitle: "AI/ML Engineering Student",
      description: DESCRIPTION,
      image: `${siteUrl}/opengraph-image`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Pune",
        addressRegion: "Maharashtra",
        addressCountry: "IN",
      },
      worksFor: [{ "@type": "Organization", name: "FundNexus Pvt. Ltd." }],
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "Vijaybhoomi University",
      },
      knowsAbout: [
        "Machine learning",
        "Data analysis",
        "Clustering",
        "Classification",
        "HCI research",
        "Information architecture",
        "Product design",
      ],
      sameAs,
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Parth Pawar",
      description: DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": `${siteUrl}/#person` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${siteUrl}/#profile`,
      url: siteUrl,
      name: TITLE,
      isPartOf: { "@id": `${siteUrl}/#website` },
      mainEntity: { "@id": `${siteUrl}/#person` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${GeistSans.variable} ${GeistMono.variable}`}
    >
      <body className="min-h-[100dvh] antialiased">
        {/* structured data: identifies the "Parth Pawar" entity to search + AI */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <div className="inkwash" aria-hidden />
        <SmoothScroll />
        <BurstProvider>
          <PixelField />
          <BurstParticles />
          <div className="grain" aria-hidden />
          <LoadingScreen />
          <EasterEggs />
          <SiteNav />
          <main>{children}</main>
          <Footer />
        </BurstProvider>
      </body>
    </html>
  );
}
