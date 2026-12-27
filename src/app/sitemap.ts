import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/play"].map((path) => ({ url: `https://eshwarkadam.com${path}`, lastModified: new Date() }));
}
