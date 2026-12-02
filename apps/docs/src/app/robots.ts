import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // /test/ holds fixed-progress pages for visual tests; /api/ is the waitlist endpoint.
    rules: { userAgent: "*", allow: "/", disallow: ["/test/", "/api/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
