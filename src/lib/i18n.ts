import { siteConfig } from "@/lib/config";
import { PORTFOLIO_CATEGORIES } from "@/types/portfolio";

/** Thai lives at the root (unchanged URLs); English mirrors it under /en with the same slugs. */
export type Locale = "th" | "en";

export type Translate = (th: string, en: string) => string;

export function translator(locale: Locale): Translate {
  return (th, en) => (locale === "en" ? en : th);
}

/** "/portfolio" → "/en/portfolio" on the English site. External and hash links pass through. */
export function localePath(locale: Locale, path: string): string {
  if (locale !== "en" || !path.startsWith("/")) return path;
  return path === "/" ? "/en" : `/en${path}`;
}

export function localeFromPath(pathname: string | null | undefined): Locale {
  return pathname === "/en" || pathname?.startsWith("/en/") ? "en" : "th";
}

/** Same page in the other language: drop or add the /en prefix. */
export function switchLocalePath(rawPath: string): { locale: Locale; path: string } {
  // While prerendering, Next reports "/index" for the home page and encodes Thai slugs a second time.
  const pathname = rawPath.replace(/%25(?=[0-9a-f]{2})/gi, "%").replace(/^(\/en)?\/index$/, "$1") || "/";
  if (localeFromPath(pathname) === "en") return { locale: "th", path: pathname.slice(3) || "/" };
  return { locale: "en", path: localePath("en", pathname) };
}

export function absoluteUrl(locale: Locale, path: string): string {
  const p = localePath(locale, path);
  return p === "/" ? siteConfig.url : `${siteConfig.url}${p}`;
}

/** Canonical + hreflang pair. Both language versions must list each other, or Google ignores them. */
export function localeAlternates(locale: Locale, path: string, hasEnglish = true) {
  const canonical = absoluteUrl(locale, path);
  if (!hasEnglish) return { canonical };
  return {
    canonical,
    languages: {
      th: absoluteUrl("th", path),
      en: absoluteUrl("en", path),
      "x-default": absoluteUrl("th", path),
    },
  };
}

export const CATEGORY_NAMES_EN: Record<string, string> = {
  photography: "Photography",
  videography: "Videography",
  "video-editing": "Video editing",
  website: "Websites",
  "graphic-design": "Graphic design",
  print: "Print",
  exhibition: "Exhibitions",
  producer: "Producing",
  writing: "Writing",
  "live-stream": "Live streaming",
  game: "Games",
  app: "Apps",
  campaign: "Campaigns",
  training: "Training",
  research: "Research",
};

export function categoryLabel(category: string, locale: Locale): string {
  const th = (PORTFOLIO_CATEGORIES as Record<string, string>)[category];
  return (locale === "en" ? CATEGORY_NAMES_EN[category] : th) ?? th ?? category;
}

/** Project dates arrive as YYYYMMDD, ISO, or free text. English uses CE years. */
export function formatDateEn(value: string): string {
  const v = value.trim();
  const iso = /^\d{8}$/.test(v) ? `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}` : v;
  if (!/^\d{4}-\d{2}-\d{2}/.test(iso)) return v;
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return v;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
