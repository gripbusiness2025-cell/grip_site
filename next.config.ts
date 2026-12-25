import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  env: {
    NEXT_PUBLIC_PHP_BACKEND_URL:
      process.env.NEXT_PUBLIC_PHP_BACKEND_URL || "https://api.gripforum.com",
    NEXT_PUBLIC_API_URL:
      process.env.NEXT_PUBLIC_API_URL || "https://api.gripforum.com/api/admin",
    NEXT_PUBLIC_IMAGE_URL:
      process.env.NEXT_PUBLIC_IMAGE_URL || "https://api.gripforum.com/api/public",
    GRIP_API_TOKEN: process.env.GRIP_API_TOKEN || "",
  },
  // SEO redirects live here, not in netlify.toml: production is served by
  // `next start` behind Cloudflare, so netlify.toml rules never run.
  async redirects() {
    const ZONE = "/chennai-t-nagar-zone";
    const moved = (source: string, destination: string) => ({ source, destination, statusCode: 301 as const });
    return [
      // One canonical host: www -> non-www
      {
        source: "/:path*",
        has: [{ type: "host" as const, value: "www.gripforum.com" }],
        destination: "https://gripforum.com/:path*",
        statusCode: 301 as const,
      },
      // Chennai West Zone was renamed to Chennai T Nagar Zone
      moved("/chennai-west-zone", ZONE),
      moved("/chennai-west-zone/:chapter(nexor|education)/:rest*", ZONE),
      moved("/chennai-west-zone/:path*", `${ZONE}/:path*`),
      // Old hard-coded Aram pages
      moved("/chennai/aram", `${ZONE}/aram`),
      moved("/chapters/aram", `${ZONE}/aram`),
      moved("/chapter_aram_associates.php", `${ZONE}/aram/members`),
      // Old PHP site
      moved("/index.php", "/"),
      moved("/index.html", "/"),
      moved("/about.php/faq", "/faq"),
      moved("/:old(about|grip_about).php", "/about"),
      moved("/:old(founder|grip_founder).php", "/founder"),
      moved("/:old(careers|grip_careers).php", "/careers"),
      moved("/:old(contact|grip_contact).php", "/contact"),
      moved("/:old(enquiry|grip_enquiry).php", "/enquiry"),
      moved("/:old(faq|grip_faq).php", "/faq"),
      moved("/:old(franchising|grip_franchising).php", "/franchising"),
      moved("/:old(franchise_partners|grip_franchise_partners).php", "/franchise-partners"),
      moved("/:old(founding_executive_directors|grip_founding_executive_directors).php", "/founding-executive-directors"),
      moved("/:old(head_legal_training|grip_head_legal_training).php", "/head-legal-training"),
      moved("/:old(membership_policies|grip_membership_policies).php", "/membership-policies"),
      moved("/:old(upcoming_events|grip_upcoming_events).php", "/upcoming-events"),
      moved("/:old(privacy|grip_privacy).php", "/privacy"),
      moved("/:old(terms|grip_terms).php", "/terms"),
    ];
  },
  async headers() {
    return [
      {
        source: "/sitemap.xml",
        headers: [
          {
            key: "Content-Type",
            value: "application/xml",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
