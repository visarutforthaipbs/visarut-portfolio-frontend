import portfolioEn from "@/content/en/portfolio.json";
import postsEn from "@/content/en/posts.json";
import { organizationIds } from "@/lib/portfolioOrganization";
import type { PortfolioItem } from "@/types/portfolio";

/**
 * English text for WordPress items, keyed by WP id. Import from server code only
 * (it holds every translated page body).
 *
 * `source` is a hash of the Thai text each translation was made from;
 * `scripts/check-english.py` compares it with WordPress and lists items that are new or have changed.
 */
type EnglishEntry = {
  source: string;
  title: string;
  description?: string;
  client?: string;
  date?: string;
  excerpt?: string;
  html?: string;
};

const PORTFOLIO = portfolioEn as Record<string, EnglishEntry>;
const POSTS = postsEn as Record<string, EnglishEntry>;

export const hasEnglishPortfolio = (id: number) => String(id) in PORTFOLIO;
export const hasEnglishPost = (id: number) => String(id) in POSTS;

type WpItem = {
  id: number;
  title: { rendered: string };
  content?: { rendered: string };
  excerpt?: { rendered: string };
  acf?: unknown;
  featured_image?: { alt?: string } | null;
  media?: Array<{ alt?: string }>;
};

/** Untranslated items return null, so they stay off the English site instead of showing Thai text. */
export function toEnglishPortfolio<T extends WpItem>(item: T): T | null {
  const en = PORTFOLIO[String(item.id)];
  if (!en) return null;
  const acf: Record<string, unknown> = { ...((item.acf as Record<string, unknown>) || {}) };
  if ("project_description" in acf || en.description) acf.project_description = en.description ?? "";
  acf.org_ids = organizationIds(item as unknown as PortfolioItem);
  if (en.client) acf.client_name = en.client;
  if (en.date) acf.project_date = en.date;
  return {
    ...item,
    title: { ...item.title, rendered: en.title },
    content: { ...item.content, rendered: en.html ?? "" },
    excerpt: { ...item.excerpt, rendered: en.description ?? "" },
    acf,
    ...(item.featured_image ? { featured_image: { ...item.featured_image, alt: en.title } } : {}),
    ...(item.media ? { media: item.media.map((m) => ({ ...m, alt: en.title })) } : {}),
  };
}

export function toEnglishPost<T extends WpItem>(post: T): T | null {
  const en = POSTS[String(post.id)];
  if (!en) return null;
  return {
    ...post,
    title: { ...post.title, rendered: en.title },
    content: { ...post.content, rendered: en.html ?? "" },
    excerpt: { ...post.excerpt, rendered: en.excerpt ?? "" },
  };
}

export const notNull = <T,>(value: T | null): value is T => value !== null;

/** Blog categories by WP term id. */
const BLOG_CATEGORIES: Record<number, string> = {
  1: "Reflections on making media",
  33: "Installation",
};

export const englishBlogCategory = (id: number, fallback: string) => BLOG_CATEGORIES[id] ?? fallback;
