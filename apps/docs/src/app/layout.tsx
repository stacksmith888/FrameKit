import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import { Analytics } from "@/components/Analytics";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

// Same families the Remotion studio loads with @remotion/google-fonts. The kit's theme font
// stacks read these variables first, then fall back to the plain family names used in video.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  // Code only, mostly below the fold: fetched when code is first laid out, so it doesn't compete
  // with the page's first paint.
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "FrameKit: animated React components for web and video",
    template: "%s | FrameKit",
  },
  description:
    "One React component, two outputs: animate it live in your Next.js page, or render it to MP4 with Remotion.",
  openGraph: { type: "website", siteName: "FrameKit" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="bg-white text-slate-900 antialiased">
        <SiteHeader />
        {children}
        <SiteFooter />
        <Analytics />
      </body>
    </html>
  );
}
