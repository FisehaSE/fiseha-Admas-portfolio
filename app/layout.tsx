import type { Metadata, Viewport } from "next";
import { DM_Mono, Manrope } from "next/font/google";
import { siteBasePath, siteUrl, portfolio } from "@/data/portfolio";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], display: "swap", variable: "--font-manrope" });
const dmMono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], display: "swap", variable: "--font-dm-mono" });

export const metadata: Metadata = {
  title: portfolio.title,
  description: portfolio.description,
  metadataBase: new URL(siteUrl),
  alternates: { canonical: siteUrl },
  icons: { icon: `${process.env.NODE_ENV === "development" ? "" : siteBasePath}${portfolio.images.favicon}` },
  openGraph: {
    type: "website",
    url: siteUrl,
    title: portfolio.title,
    description: portfolio.description,
    siteName: portfolio.name,
    images: [{ url: `${siteUrl}images/profile-512.webp`, width: 512, height: 512, alt: `Portrait of ${portfolio.name}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: portfolio.title,
    description: portfolio.description,
    images: [`${siteUrl}images/profile-512.webp`],
  },
};

export const viewport: Viewport = {
  themeColor: "#f3f6fb",
  colorScheme: "dark light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: portfolio.name,
    jobTitle: portfolio.role,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Addis Ababa",
      addressCountry: "ET",
    },
    url: siteUrl,
    sameAs: portfolio.primaryLinks.map((link) => link.url),
  };

  return (
    <html lang="en" data-theme="light">
      {/* Browser extensions such as Grammarly may add body attributes before hydration. */}
      <body className={`${manrope.variable} ${dmMono.variable}`} suppressHydrationWarning>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
        {children}
      </body>
    </html>
  );
}
