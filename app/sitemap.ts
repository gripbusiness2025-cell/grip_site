import type { MetadataRoute } from "next";
import { MAIN_ZONE, SITE_URL, getChapterList, getGalleryPhotoCount, slugify, visibleZoneChapters, zoneSlugs } from "@/lib/seo";
import { getAllMembers, isMemberId, isTestMember } from "@/lib/members";
import { getAllPosts } from "@/lib/blog";

// Rebuilt at most once an hour, so new zones, chapters and members appear automatically
export const revalidate = 3600;

const STATIC_PAGES = [
  "/",
  "/about",
  "/founder",
  "/founding-executive-directors",
  "/franchising",
  "/franchise-partners",
  "/upcoming-events",
  "/blog",
  "/membership-policies",
  "/enquiry",
  "/faq",
  "/careers",
  "/contact",
  "/policies",
  "/privacy",
  "/terms",
];

// /home, /faq and /membership-policies repeat the main pages (canonical points there)
const ZONE_SUBPAGES = ["", "/events", "/enquiry", "/contact"];

// Used only if the API is down when the sitemap is built (main zone only)
const FALLBACK = [{ zone: MAIN_ZONE, chapters: [{ slug: "aram", id: "" }] }];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urls: MetadataRoute.Sitemap = STATIC_PAGES.map((p) => ({
    url: `${SITE_URL}${p === "/" ? "" : p}`,
    changeFrequency: p === "/" || p === "/upcoming-events" ? "weekly" : "monthly",
    priority: p === "/" ? 1 : 0.7,
  }));

  const list = await getChapterList();
  const zones = list
    ? zoneSlugs(list).map((z) => ({
        zone: z.slug,
        chapters: visibleZoneChapters(list, z.slug).map((c) => ({ slug: slugify(c.chapterName), id: c._id })),
      }))
    : FALLBACK;

  const members = (await getAllMembers()) || [];
  const chaptersWithMembers = new Set(members.map((m) => m.chapterPath));

  for (const { zone, chapters } of zones) {
    for (const sub of ZONE_SUBPAGES) {
      urls.push({ url: `${SITE_URL}/${zone}${sub}`, changeFrequency: "weekly", priority: sub === "" ? 0.8 : 0.6 });
    }
    for (const { slug, id } of chapters) {
      const path = `/${zone}/${slug}`;
      urls.push({ url: `${SITE_URL}${path}`, changeFrequency: "weekly", priority: 0.8 });
      // Empty member lists and galleries are noindex, so leave them out here too
      if (chaptersWithMembers.has(path)) {
        urls.push({ url: `${SITE_URL}${path}/members`, changeFrequency: "weekly", priority: 0.7 });
      }
      if (id && (await getGalleryPhotoCount(id))) {
        urls.push({ url: `${SITE_URL}${path}/gallery`, changeFrequency: "monthly", priority: 0.5 });
      }
    }
  }

  for (const post of getAllPosts()) {
    urls.push({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: new Date(post.updated || post.date),
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  const seen = new Set<string>();
  for (const m of members) {
    if (!isMemberId(m._id) || seen.has(m._id) || isTestMember(m)) continue;
    seen.add(m._id);
    urls.push({ url: `${SITE_URL}/member/${m._id}`, changeFrequency: "weekly", priority: 0.8 });
  }

  return urls;
}
