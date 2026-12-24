import type { MetadataRoute } from "next";
import { isIndexable } from "@/lib/indexing";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: isIndexable()
      ? { userAgent: "*", allow: "/", disallow: "/admin" }
      : { userAgent: "*", disallow: "/" },
  };
}
