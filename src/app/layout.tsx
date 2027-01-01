import type { Metadata, Viewport } from "next";
import { Anybody, Figtree } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/smooth-scroll-provider";
import { StructuredData } from "@/components/structured-data";
import { site } from "@/data/site";

const anybody = Anybody({ variable: "--font-anybody", subsets: ["latin"], axes: ["wdth"] });
const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });

export const viewport: Viewport = { themeColor: "#8ecbf0" };

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: "%s | Jenish Patel" },
  description: site.description,
  authors: [{ name: site.name }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: site.title,
    description: site.description,
    siteName: site.name,
  },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${anybody.variable} ${figtree.variable}`}>
      <body>
        <StructuredData />
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
