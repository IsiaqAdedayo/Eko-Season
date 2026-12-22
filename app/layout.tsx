import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Inter, Playfair_Display } from "next/font/google";
import { HashScroll } from "../components/hash-scroll";
import { JsonLd } from "../components/json-ld";
import { LoadingCurtain } from "../components/loading-curtain";
import { ShortlistBar, ShortlistNotice } from "../components/shortlist";
import { SiteHeader } from "../components/site-header";
import { SITE_NAME, SITE_URL } from "../lib/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const TITLE = "Èkó Season — the Lagos guide";
const DESCRIPTION =
  "Where to go, what to eat, who is playing and how to move around Lagos, month after month.";

/**
 * One graph for the whole site: the publication and the website it publishes.
 * Page-level breadcrumbs and FAQ blocks live in their own routes (lib/seo.ts).
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  icons: {
    icon: [{ url: "/icon.svg" }, { url: "/favicon.ico" }],
    apple: [{ url: "/icon.svg", sizes: "any" }],
  },
  openGraph: {
    type: "website",
    siteName: "Èkó Season",
    locale: "en_NG",
    url: "/",
    title: TITLE,
    description: DESCRIPTION,
    // Site-wide card: app/opengraph-image.tsx, generated per request from
    // metadataBase. The card origin is set by ImageResponse from the request
    // Host header, not by metadataBase, so the same build still ships
    // localhost:opengraph-image?… while served from localhost. Fixing the
    // shared card origin means serving this from the real domain so the Host
    // header is the real origin.
  },
  // Card type only: X falls back to each page's og:title/og:image, so this
  // doesn't stomp on a place page's own preview.
  twitter: { card: "summary_large_image" },
};

const siteLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: DESCRIPTION,
      inLanguage: "en-NG",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/icon.svg`,
      areaServed: { "@type": "City", name: "Lagos" },
    },
  ],
};


export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    /* suppressHydrationWarning is load-bearing, not cosmetic: the script below
       writes `data-curtain="skip"` onto this element before React hydrates,
       so the DOM legitimately carries an attribute the server-rendered
       `<html lang="en">` does not. Without this, React compares the root's
       attributes during hydration, reports a mismatch, and — in a production
       build — fails hydration outright and regenerates the tree, which
       remounts the curtain over a guide that had already rendered. React still
       will not patch the attribute up; `skipRequested()` in
       components/loading-curtain.tsx reads both it and `__ekoCurtainSkip`, so
       either half is enough to keep a skipped cover from coming back. */
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${playfair.variable} font-sans`}>
        <JsonLd data={siteLd} />
        {/* Before the cover is parsed, decide whether this load gets the
            opening at all. The curtain is a front door: the first hard load of
            a session that lands on the home page. A deep link (a shared
            /places/… URL wants the place, not a ceremony), a reload, and any
            later load in the same session are marked so the cover never even
            paints. One flag, in sessionStorage, so it dies with the tab. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try {
  var home = location.pathname === "/" || location.pathname === "/index.html";
  var seen = sessionStorage.getItem("eko.curtain.seen") === "1";
  var entry = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
  var type = entry ? entry.type : (performance.navigation && performance.navigation.type);
  var again = type === "reload" || type === 1 || type === "back_forward" || type === 2;
  if (!home || seen || again) {
    document.documentElement.setAttribute("data-curtain", "skip");
    window.__ekoCurtainSkip = true;
  }
} catch (e) {}`,
          }}
        />
        <LoadingCurtain />
        <HashScroll />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-cream"
        >
          Skip to content
        </a>
        <div id="main" tabIndex={-1}>
          <SiteHeader />
          {children}
        </div>
        <ShortlistNotice />
        <ShortlistBar />
        <Analytics />
      </body>
    </html>
  );
}
