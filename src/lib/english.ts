import portfolioEn from "@/content/en/portfolio.json";
import postsEn from "@/content/en/posts.json";
import { organizationIds } from "@/lib/portfolioOrganization";
import type { PortfolioItem } from "@/types/portfolio";

/**
 * English text comes from the CMS: EmDash sends it with each item (`has_en`, and `en` when asked with `lang=en`).
 * WordPress sends neither, so the files below, keyed by WP id, are the fallback if the site has to go back to it.
 * Import from server code only (it holds every translated page body).
 *
 * `source` is a hash of the Thai text each translation was made from;
 * `scripts/check-english.py` compares it with WordPress and lists items that are new or have changed.
 */
type EnglishEntry = {
  source?: string;
  title: string;
  description?: string;
  client?: string;
  date?: string;
  excerpt?: string;
  html?: string;
};

const PORTFOLIO = portfolioEn as Record<string, EnglishEntry>;
const POSTS = postsEn as Record<string, EnglishEntry>;

/** What EmDash adds to an item. */
type FromCms = { id: number; has_en?: boolean; en?: EnglishEntry };

const entryFor = (item: object, files: Record<string, EnglishEntry>): EnglishEntry | undefined => {
  const { id, has_en, en } = item as FromCms;
  return has_en === undefined ? files[String(id)] : en;
};
const hasEntry = (item: object, files: Record<string, EnglishEntry>): boolean =>
  (item as FromCms).has_en ?? String((item as FromCms).id) in files;

export const hasEnglishPortfolio = (item: { id: number }) => hasEntry(item, PORTFOLIO);
export const hasEnglishPost = (item: { id: number }) => hasEntry(item, POSTS);

/** The translation is copied into the item's own fields, so do not send it to the browser twice. */
const withoutEn = <T extends object>(item: T): T => {
  const rest = { ...item } as T & { en?: unknown };
  delete rest.en;
  return rest;
};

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
  const en = entryFor(item, PORTFOLIO);
  if (!en) return null;
  const acf: Record<string, unknown> = { ...((item.acf as Record<string, unknown>) || {}) };
  if ("project_description" in acf || en.description) acf.project_description = en.description ?? "";
  acf.org_ids = organizationIds(item as unknown as PortfolioItem);
  if (en.client) acf.client_name = en.client;
  if (en.date) acf.project_date = en.date;
  return {
    ...withoutEn(item),
    title: { ...item.title, rendered: en.title },
    content: { ...item.content, rendered: en.html ?? "" },
    excerpt: { ...item.excerpt, rendered: en.description ?? "" },
    acf,
    ...(item.featured_image ? { featured_image: { ...item.featured_image, alt: en.title } } : {}),
    ...(item.media ? { media: item.media.map((m) => ({ ...m, alt: en.title })) } : {}),
  };
}

export function toEnglishPost<T extends WpItem>(post: T): T | null {
  const en = entryFor(post, POSTS);
  if (!en) return null;
  return {
    ...withoutEn(post),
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
