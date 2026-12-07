import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/"],
      // Green Passport dashboards, account pages and the API proxy are private.
      disallow: [
        "/api/",
        "/blog",
        "/blog-details",
        "/blog-sidebar",
        "/green-passport/school",
        "/green-passport/host",
        "/green-passport/reverta",
        "/green-passport/login",
        "/green-passport/forgot-password",
        "/green-passport/set-password",
        "/green-passport/change-password",
        "/green-passport/onboarding",
      ],
    },
    sitemap: "https://www.ngreentech.org/sitemap.xml",
  };
}
