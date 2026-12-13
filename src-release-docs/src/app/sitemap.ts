import type { MetadataRoute } from "next";
import { SITE_URL } from "../constants/site";
import { DOCS, hrefFor } from "../constants/docs";

export default function sitemap(): MetadataRoute.Sitemap {
  return DOCS.map((d) => ({ url: `${SITE_URL}${hrefFor(d.slug)}` }));
}
