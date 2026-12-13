import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/privacy", "/terms", "/cookies", "/security", "/contact"],
        disallow: [
          "/dashboard",
          "/accounts",
          "/transactions",
          "/categories",
          "/monthly-finance",
          "/budgets",
          "/savings",
          "/recurring",
          "/reports",
          "/settings",
          "/onboarding",
          "/api/",
        ],
      },
    ],
    sitemap: `${SITE_CONFIG.url}/sitemap.xml`,
  };
}
