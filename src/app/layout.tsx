import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { SettingsProvider } from "@/components/settings-provider";
import { CartProvider } from "@/components/cart-provider";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { CartDrawer } from "@/components/cart-drawer";
import { getPublicSettings } from "@/lib/site-settings";
import { Suspense } from "react";
import VisitTracker from "@/components/visit-tracker";
import { GamingEnhancements } from "@/components/gaming-enhancements";
import ReferWinPopup from "@/components/refer-win-popup";
import WhatsappPrompt from "@/components/whatsapp-prompt";
import MetaPixel from "@/components/meta-pixel";

/**
 * Every route is request-scoped: the root layout reads live site settings from
 * Neon (`cache: "no-store"`) and `src/proxy.ts` resolves the session per
 * request. Forcing dynamic rendering here stops Next.js from trying to
 * prerender pages at build time — which is what produced the noisy
 * "DYNAMIC_SERVER_USAGE / Error connecting to database" logs during deploys.
 * It cascades to every nested route, so individual pages don't need it.
 */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL("https://battlegroundmobileindiastore.netlify.app"),
  title: {
    default: "Battleground Official India Store",
    template: "%s | Battleground Official India Store",
  },
  description:
    "Premium BGMI accounts and UC packages with detailed listings, guided delivery, and dedicated order-based support.",
  keywords: ["BGMI accounts", "BGMI UC", "Battleground Official India Store", "gaming marketplace", "BGMI store"],
  icons: {
    icon: "/api/favicon",
    shortcut: "/api/favicon",
    apple: "/api/favicon",
  },
  openGraph: {
    title: "Battleground Official India Store",
    description: "Premium digital marketplace for the BGMI community.",
    type: "website",
    locale: "en_IN",
    images: ["/og-card.png"],
  },
  robots: { index: true, follow: true },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { values } = await getPublicSettings();

  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      style={
        {
          "--ff-display": "'Work Sans', system-ui, sans-serif",
          "--ff-mono": "'JetBrains Mono', ui-monospace, monospace",
        } as React.CSSProperties
      }
    >
      <head>
        <meta name="theme-color" content="#FFFFFF" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#070707" media="(prefers-color-scheme: dark)" />
        <meta name="color-scheme" content="light dark" />

        {/* Runs before first paint: adopts the saved theme (or the system
            preference when nothing is saved) and only then reveals the page.
            Without this the browser paints the light ground for one frame and
            the dark theme flashes white. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem("bgmi-theme");var d=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.setAttribute("data-theme",d?"dark":"light")}catch(e){document.documentElement.setAttribute("data-theme","light")}})();`,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Work+Sans:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
        />
        <style
          dangerouslySetInnerHTML={{
            __html: `html:not(.reveal-ready) body [data-aos]{opacity:1!important;transform:none!important;transition:none!important}html.reveal-ready body [data-aos]{opacity:0!important;transform:translate3d(0,24px,0) scale(.985)!important;transition:opacity .62s ease,transform .62s cubic-bezier(.2,.8,.2,1)!important}html.reveal-ready body [data-aos=zoom-in]{transform:scale(.955)!important}html.reveal-ready body [data-aos=fade-left]{transform:translate3d(34px,0,0)!important}html.reveal-ready body [data-aos=fade-right]{transform:translate3d(-34px,0,0)!important}html.reveal-ready body [data-aos].reveal-visible{opacity:1!important;transform:none!important}`,
          }}
        />
      </head>
      <body>
        {/* Meta (Facebook) Pixel — reads NEXT_PUBLIC_FACEBOOK_PIXEL_ID and
            renders nothing when the variable is not configured. */}
        <Suspense fallback={null}>
          <MetaPixel />
        </Suspense>
        {/* Shopping cart — React Context + localStorage. Wraps the whole app so
            the navbar badge and the slide-over drawer stay in sync everywhere. */}
        <ThemeProvider>
          <CartProvider>
            <SettingsProvider value={values}>{children}</SettingsProvider>
            <CartDrawer />
          </CartProvider>
        </ThemeProvider>
        <GamingEnhancements />
        {/* "Refer & Win" pop-up — appears once, right after a Google sign-in. */}
        <ReferWinPopup />
        {/* Post-signup prompt for the buyer's active WhatsApp number. */}
        <WhatsappPrompt />
        {/* Logs every page view (user email + IP + URL + timestamp) for the admin panel. */}
        <Suspense fallback={null}>
          <VisitTracker />
        </Suspense>
        <Analytics />
      </body>
    </html>
  );
}
