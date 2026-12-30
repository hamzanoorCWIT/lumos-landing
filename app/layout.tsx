import { EnquiryForm } from "@/components/consultation";
import { getSiteData } from "@/lib/cms";
import { getCmsContent } from "@/lib/cms";
import { CmsProvider } from "@/components/cms-provider";
import type { Metadata } from "next";
import { Suspense } from "react";
import localFont from "next/font/local";
import { MobileBookingBar } from "@/components/layout/mobile-booking-bar";
import { FloatingWhatsApp } from "@/components/layout/floating-whatsapp";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHeader } from "@/components/landing/landing-header";
import { SiteMotion } from "@/components/ui/site-motion";
import { ClarityConsent } from "@/components/clarity-consent";
import { SmoothScroll } from "@/components/ui/smooth-scroll";
import "lenis/dist/lenis.css";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";
import "./landing.css";

const inter = localFont({
  src: [
    {
      path: "../public/fonts/inter-normal-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/inter-normal-500.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../public/fonts/inter-normal-600.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../public/fonts/inter-normal-700.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-inter",
  display: "swap",
});
const cormorant = localFont({
  src: [
    {
      path: "../public/fonts/cormorant-garamond-normal-500.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../public/fonts/cormorant-garamond-italic-500.woff2",
      weight: "500",
      style: "italic",
    },
  ],
  variable: "--font-cormorant",
  display: "swap",
});
export async function generateMetadata(): Promise<Metadata> {
  const { copy: uiCopy, site } = await getSiteData();
  const title = uiCopy.global_labels.seoTitle;
  const description = uiCopy["app__layout"]["text_1"];

  return {
    // Absolute base for the canonical and Open Graph URLs (this page's public address).
    metadataBase: new URL(siteUrl()),
    title,
    description,
    alternates: { canonical: "/" },
    // A campaign page: visitors arrive from ads and links, not from search results.
    robots: { index: false, follow: true },
    openGraph: { type: "website", siteName: site.name, url: "/", title, description },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const content = await getCmsContent();
  const { copy: uiCopy, href } = await getSiteData();

  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${cormorant.variable}`}>
      {/* Browser extensions (e.g. ColorZilla, Grammarly) inject attributes on
          <body> before hydration; ignore those attribute mismatches only. */}
      <body suppressHydrationWarning>
        <CmsProvider content={{ site: content.site, navigation: content.navigation, copy: content.copy, mainSite: content.mainSite }}>
          <a className="skip-link" href="#main">{uiCopy["app__layout"]["text_3"]}</a>
          <SmoothScroll />
          <SiteMotion />
          <LandingHeader />
          <main id="main">
            <Suspense fallback={null}>{children}</Suspense>
          </main>
          <LandingFooter />
          <MobileBookingBar />
          <FloatingWhatsApp />
          <EnquiryForm />
        </CmsProvider>
        <ClarityConsent privacyHref={href("/privacy-policy")} />
      </body>
    </html>
  );
}
