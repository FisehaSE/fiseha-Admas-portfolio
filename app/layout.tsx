import type { Metadata, Viewport } from "next";
import { siteBasePath, portfolio } from "@/data/portfolio";
import "./globals.css";

export const metadata: Metadata = {
  title: portfolio.title,
  description: "Full-stack developer working with backend APIs, web interfaces, and databases.",
  icons: { icon: `${siteBasePath}${portfolio.images.favicon}` },
};

export const viewport: Viewport = {
  themeColor: "#090c12",
  colorScheme: "dark light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark">
      <body>{children}</body>
    </html>
  );
}
