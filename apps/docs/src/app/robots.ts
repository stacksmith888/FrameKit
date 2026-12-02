import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // /test/ holds fixed-progress pages for visual tests, /dev/ the mock checkout (tests only),
    // /api/ the endpoints; /thank-you is for buyers.
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/test/", "/dev/", "/api/", "/thank-you", "/account"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
