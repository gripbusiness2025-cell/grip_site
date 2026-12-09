import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

/*
 * Blog posts are Markdown files in /content/blog (one file per post).
 * The file name (without .md) is the URL: content/blog/my-post.md → /blog/my-post
 * See content/blog/README.md for the front-matter fields.
 */

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

export const DEFAULT_BLOG_IMAGE = "/assets/images/grip/blog2.png";

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  updated?: string;
  author: string;
  image: string;
  imageAlt: string;
  tags: string[];
  draft: boolean;
  html: string;
  readingMinutes: number;
};

/** Minimal front-matter reader: `key: value` lines between --- markers; tags as [a, b]. */
function parseFrontMatter(raw: string): { data: Record<string, string>; body: string } {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: raw };
  const data: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i < 1) continue;
    const key = line.slice(0, i).trim();
    let value = line.slice(i + 1).trim();
    if (/^(['"]).*\1$/.test(value)) value = value.slice(1, -1);
    data[key] = value;
  }
  return { data, body: m[2] };
}

function parseTags(v?: string): string[] {
  if (!v) return [];
  return v
    .replace(/^\[|\]$/g, "")
    .split(",")
    .map((t) => t.trim().replace(/^['"]|['"]$/g, ""))
    .filter(Boolean);
}

function readPost(file: string): BlogPost {
  const slug = file.replace(/\.md$/, "");
  const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf8");
  const { data, body } = parseFrontMatter(raw);
  const words = body.split(/\s+/).filter(Boolean).length;
  return {
    slug,
    title: data.title || slug,
    description: data.description || "",
    date: data.date || "1970-01-01",
    updated: data.updated || undefined,
    author: data.author || "GRIP Team",
    image: data.image || DEFAULT_BLOG_IMAGE,
    imageAlt: data.imageAlt || data.title || "GRIP blog",
    tags: parseTags(data.tags),
    draft: data.draft === "true",
    html: marked.parse(body, { async: false }) as string,
    readingMinutes: Math.max(1, Math.round(words / 200)),
  };
}

let cache: BlogPost[] | null = null;

/** Published posts, newest first. Drafts are hidden from the live site. */
export function getAllPosts(): BlogPost[] {
  if (!cache) {
    const files = fs.existsSync(BLOG_DIR)
      ? fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith(".md") && f.toLowerCase() !== "readme.md")
      : [];
    cache = files
      .map(readPost)
      .filter((p) => !p.draft)
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  }
  return cache;
}

export function getPost(slug: string): BlogPost | null {
  return getAllPosts().find((p) => p.slug === slug) || null;
}

export function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
