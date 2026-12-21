import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import type React from "react";
import Analytics from "@/components/analytics";
import CookiePopup from "@/components/cookie-popup";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/sonner";
import { VersionChecker } from "@/components/version-checker";
import conf from "@/lib/config";
import { PublicConfigProvider } from "@/lib/contexts/public-config-context";
import {
  deployUrl,
  metaDescription,
  metaTitle,
  openGraph,
  robotsPolicy,
} from "@/lib/metadata";
import publicConf from "@/lib/public-config";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"] });

// Without resizes-content the layout viewport ignores the on-screen keyboard, so
// bottom-anchored sheets keep their full height behind it and push their fields
// off the top of the screen.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
};

export const metadata: Metadata = {
  metadataBase: new URL(deployUrl),
  title: metaTitle,
  description: metaDescription,
  icons: {
    icon: "/icon.svg",
    apple: "/apple-icon.png",
  },
  // creator: "",
  robots: robotsPolicy,
  openGraph: {
    ...openGraph,
    url: "/",
  },
  twitter: {
    // creator: "@",
    card: "summary_large_image",
    title: metaTitle,
    description: metaDescription,
  },
  category: "",
  keywords: [],
  generator: "Catalyst",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="dark scroll-smooth"
      data-scroll-behavior="smooth"
    >
      <head>
        <Analytics
          environment={conf.environment}
          consentMode={publicConf.googleConsentMode}
          gaId={publicConf.gaId}
          gtmId={publicConf.gtmId}
          googleAdsId={publicConf.googleAdsId}
          clarityId={publicConf.clarityId}
        />
      </head>
      <body
        className={cn(
          inter.className,
          "flex min-h-svh min-w-[375px] flex-col justify-center"
        )}
      >
        {process.env.NODE_ENV === "development" && process.env.REACT_SCAN === "true" && (
          <script
            src="https://unpkg.com/react-scan/dist/auto.global.js"
            crossOrigin="anonymous"
          />
        )}
        <Providers>
          <PublicConfigProvider config={publicConf}>{children}</PublicConfigProvider>
          <Toaster />
          <VersionChecker />
        </Providers>
        <CookiePopup />
      </body>
    </html>
  );
}
