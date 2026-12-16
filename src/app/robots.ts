import type { MetadataRoute } from "next";

/** D51: the demo is public, but crawlers stay out. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
