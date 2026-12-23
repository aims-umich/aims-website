import type { Metadata } from "next";
import { Geist, Geist_Mono, Mona_Sans, STIX_Two_Text } from "next/font/google";
import "./globals.css";
import "@/components/site/site.css";
import { ThemeProvider } from "./provider";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import { Analytics } from "@vercel/analytics/next"
import { siteConfig, organizationJsonLd } from "@/lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// The site chrome and the redesigned pages. Its width axis separates display
// type from text.
const mona = Mona_Sans({
  variable: "--font-mona",
  subsets: ["latin"],
  axes: ["wdth"],
});

// Variables and equations inside the schematics.
const stix = STIX_Two_Text({
  variable: "--font-stix",
  subsets: ["latin", "greek"],
  style: ["normal", "italic"],
  weight: "400",
  preload: false,
});

const HOME_TITLE =
  "AIMS Lab | Artificial Intelligence and Multiphysics Simulations - University of Michigan";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: HOME_TITLE,
    template: "%s | AIMS Lab",
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [
    "AIMS Lab",
    "AIMS Lab University of Michigan",
    "AIMS Research Lab",
    "Artificial Intelligence and Multiphysics Simulations",
    "Majdi Radaideh",
    "scientific machine learning",
    "nuclear engineering machine learning",
    "nuclear reactor AI",
    "physics-informed machine learning",
    "multiphysics simulation",
    "University of Michigan NERS",
  ],
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  category: "education",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: HOME_TITLE,
    description: siteConfig.description,
    images: [
      {
        url: siteConfig.ogImage,
        alt: `The ${siteConfig.name} at the ${siteConfig.university}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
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
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${mona.variable} ${stix.variable} antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd()),
          }}
        />
        <Header />
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <Analytics />
          <div id="content" tabIndex={-1} className="outline-none">
            {children}
          </div>
        </ThemeProvider>
        <Footer />
      </body>
    </html>
  );
}
