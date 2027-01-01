import type { Metadata } from "next";
import { PORTFOLIO_SEO_OVERRIDES } from "@/lib/seoOverrides";
import { CATEGORY_IDS, siteConfig, wpApiUrl, langParam } from "@/lib/config";
import type { PortfolioItem, WordPressFeaturedMedia } from "@/types";
import { getBlogPostImage, decodeHtmlEntities, wpUtcIso } from "@/utils";
import PortfolioDetailClient from "@/app/portfolio/[slug]/PortfolioDetailClient";
import { JsonLd } from "@/components/JsonLd";
import { generateCreativeWorkSchema } from "@/lib/seo";
import { hasEnglishPortfolio, notNull, toEnglishPortfolio } from "@/lib/english";
import { absoluteUrl, categoryLabel, localeAlternates, translator, type Locale } from "@/lib/i18n";
import { WordPressAPI } from "@/lib/wordpress";
import { wpFetch } from "@/lib/wpFetch";
import { notFound, redirect } from "next/navigation";

function normalizeSlug(s: string): string {
  try {
    return decodeURIComponent(s).normalize("NFC").toLowerCase();
  } catch {
    return s.toLowerCase();
  }
}

/**
 * The WP host's firewall answers 403 to `?slug=` lookups for a few long Thai
 * slugs, while the same posts load fine by ID. Fall back to resolving the ID
 * from the (cached) slug list, then fetch by ID.
 */
async function getPortfolioByIdFallback(slug: string, locale: Locale): Promise<PortfolioItem | null> {
  const wanted = normalizeSlug(slug);
  for (let page = 1; page <= 5; page++) {
    const listRes = await wpFetch(
      wpApiUrl(siteConfig.api.wordpress.postsEndpoint, `per_page=100&page=${page}&_fields=id,slug`)
    );
    const list: { id: number; slug: string }[] = await listRes.json();
    const hit = list.find((p) => normalizeSlug(p.slug) === wanted);
    if (hit) {
      const res = await wpFetch(wpApiUrl(`${siteConfig.api.wordpress.postsEndpoint}/${hit.id}`, `_embed=true${langParam(locale)}`));
      return WordPressAPI.transformPortfolioPost(await res.json());
    }
    if (list.length < 100) return null;
  }
  return null;
}

/** null means WordPress has no such item. A failed request throws (see wpFetch). */
async function getCmsPortfolio(slug: string, locale: Locale): Promise<PortfolioItem | null> {
  const res = await wpFetch(wpApiUrl(siteConfig.api.wordpress.postsEndpoint, `slug=${slug}&_embed=true${langParam(locale)}`)).catch(
    () => null // some long Thai slugs were refused by ?slug=, so still try by ID
  );
  const data = res ? await res.json() : [];
  if (data.length === 0) return getPortfolioByIdFallback(slug, locale);
  return WordPressAPI.transformPortfolioPost(data[0]);
}

async function getPortfolio(slug: string, locale: Locale): Promise<PortfolioItem | null> {
  const item = await getCmsPortfolio(slug, locale);
  return item && locale === "en" ? toEnglishPortfolio(item) : item;
}

function stripText(htmlStr?: string): string {
  if (!htmlStr) return "";
  return decodeHtmlEntities(
    htmlStr
      .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]*>/g, " ")
      .replace(/\[[^\]]*\]/g, " ") // shortcodes / [&hellip;]
      .replace(/\s+/g, " ")
      .trim()
  );
}

function clip(text: string, max = 158): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trim() + "…";
}

/**
 * Meta description: prefer the ACF project description, then a real excerpt; skip excerpts that are just the
 * title or an image caption ("Screenshot"); fall back to body text, then to
 * a category sentence.
 */
function buildDescription(portfolio: PortfolioItem, cleanTitle: string, locale: Locale): string {
  const isUseful = (t: string) =>
    t.length >= 50 && t !== cleanTitle && !/^screenshot/i.test(t);
  // 1. ACF project description (written per project in WordPress)
  const acfDescription = stripText(
    WordPressAPI.normalizePortfolio(portfolio).meta.description
  );
  if (isUseful(acfDescription)) return clip(acfDescription);
  // 2. WP excerpt, 3. body text
  const excerpt = stripText(portfolio.excerpt?.rendered);
  if (isUseful(excerpt)) return clip(excerpt);
  const body = stripText(portfolio.content?.rendered);
  if (isUseful(body)) return clip(body);
  const category = categoryLabel(portfolio.category, locale);
  if (locale === "en") return `${cleanTitle}. ${category} by Visarut Sankham, independent media producer in Chiang Mai, Thailand.`;
  return `${cleanTitle} — ผลงาน${category} โดย วิศรุต แสนคำ ผู้ผลิตสื่ออิสระ`;
}

async function getFeaturedImage(mediaId: number): Promise<string | null> {
  if (!mediaId) return null;
  try {
    const mediaResponse = await fetch(
      wpApiUrl(`/media/${mediaId}`),
      { next: { revalidate: 3600 } }
    );
    if (mediaResponse.ok) {
      const media: WordPressFeaturedMedia = await mediaResponse.json();
      return media.media_details?.sizes?.large?.source_url || media.source_url;
    }
  } catch (error) {
    console.warn("Failed to fetch featured media:", error);
  }
  return null;
}

/** Up to 3 projects to read next: same category first, topped up with the latest. */
async function getRelated(portfolio: PortfolioItem, locale: Locale): Promise<PortfolioItem[]> {
  const load = async (params: string): Promise<PortfolioItem[]> => {
    try {
      const res = await fetch(wpApiUrl(siteConfig.api.wordpress.postsEndpoint, params), {
        next: { revalidate: 3600 },
      });
      if (!res.ok) return [];
      const items: PortfolioItem[] = (await res.json()).map(
        (post: Parameters<typeof WordPressAPI.transformPortfolioPost>[0]) => WordPressAPI.transformPortfolioPost(post)
      );
      return locale === "en" ? items.map(toEnglishPortfolio).filter(notNull) : items;
    } catch {
      return [];
    }
  };
  const pick = new Map<number, PortfolioItem>();
  const add = (items: PortfolioItem[]) =>
    items.forEach((item) => {
      if (item.id !== portfolio.id && pick.size < 3) pick.set(item.id, item);
    });
  add(await load(`portfolio_category=${CATEGORY_IDS[portfolio.category]}&per_page=4&_embed=true${langParam(locale)}`));
  if (pick.size < 3) add(await load(`per_page=7&_embed=true${langParam(locale)}`));
  // Cards do not use the body, so keep it out of the page payload.
  return [...pick.values()].map((item) => ({ ...item, content: { ...item.content, rendered: "" } }));
}

// Server-side metadata generation for SEO and social sharing
/**
 * Prerender every known slug so the page's <title>/<meta description> land in
 * <head>. Dynamically streamed routes emit metadata AFTER </head>, which Google
 * and Lighthouse treat as "no meta description" (Lighthouse SEO 92).
 * Returns [] on API failure: the route then falls back to on-demand rendering.
 */
export async function portfolioStaticParams(locale: Locale) {
  try {
    const res = await fetch(
      wpApiUrl(siteConfig.api.wordpress.postsEndpoint, "per_page=100&_fields=id,slug,has_en"),
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return [];
    const rows: { id: number; slug: string; has_en?: boolean }[] = await res.json();
    return rows.filter((row) => locale === "th" || hasEnglishPortfolio(row)).map((row) => ({ slug: row.slug }));
  } catch {
    return [];
  }
}

export async function portfolioMetadata(slug: string, locale: Locale): Promise<Metadata> {
  const portfolio = await getPortfolio(slug, locale);

  if (!portfolio) {
    return {
      title: "Portfolio Not Found",
      description: "The requested portfolio item could not be found.",
    };
  }

  let featuredImageUrl = await getFeaturedImage(portfolio.featured_media);

  // Fallback to first image in content if no featured image
  if (!featuredImageUrl) {
    featuredImageUrl = getBlogPostImage(null, portfolio.content.rendered);
  }

  const pageTitle = decodeHtmlEntities(portfolio.title.rendered);
  // Overrides are Thai; English titles are written to length in src/content/en.
  const override = locale === "th" ? PORTFOLIO_SEO_OVERRIDES[portfolio.id] : undefined;
  const cleanTitle = override?.title ?? pageTitle;

  const description = override?.description ?? buildDescription(portfolio, pageTitle, locale);

  const path = `/portfolio/${portfolio.slug}`;
  const portfolioUrl = absoluteUrl(locale, path);
  // The generated card is Thai, so English falls back to the site image.
  const fallbackImage = locale === "en" ? `${siteConfig.url}/image/social-thumbnail.jpg` : `${siteConfig.url}${path}/opengraph-image`;

  return {
    title: cleanTitle,
    description,
    openGraph: {
      title: cleanTitle,
      description,
      url: portfolioUrl,
      siteName: locale === "en" ? siteConfig.titleEn : siteConfig.titleTh,
      images: featuredImageUrl
        ? [
            {
              url: featuredImageUrl,
              width: 1200,
              height: 630,
              alt: cleanTitle,
            },
          ]
        : [
            {
              url: fallbackImage,
              width: 1200,
              height: 630,
              alt: cleanTitle,
            },
          ],
      locale: locale === "en" ? "en_US" : "th_TH",
      type: "article",
      publishedTime: portfolio.date,
      modifiedTime: wpUtcIso(portfolio.modified_gmt, portfolio.modified),
      authors: [siteConfig.author],
    },
    twitter: {
      card: "summary_large_image",
      title: cleanTitle,
      description,
      images: featuredImageUrl
        ? [featuredImageUrl]
        : [fallbackImage],
    },
    alternates: localeAlternates(locale, path, hasEnglishPortfolio(portfolio)),
  };
}

// Server component
export async function PortfolioDetailView({ slug, locale }: { slug: string; locale: Locale }) {
  const t = translator(locale);
  const portfolio = await getPortfolio(slug, locale);

  if (!portfolio) {
    // Not translated yet: show the Thai page instead of a dead end.
    const thai = locale === "en" ? await getCmsPortfolio(slug, "th") : null;
    if (thai) redirect(`/portfolio/${thai.slug}`);
    notFound();
  }

  const [featuredImageUrl, related] = await Promise.all([
    getFeaturedImage(portfolio.featured_media),
    getRelated(portfolio, locale),
  ]);

  const pageTitle = decodeHtmlEntities(portfolio.title.rendered);
  const description = buildDescription(portfolio, pageTitle, locale);

  const jsonLd = generateCreativeWorkSchema({
    title: pageTitle,
    description: description,
    image: featuredImageUrl || `${siteConfig.url}/placeholder-image.jpg`,
    dateCreated: portfolio.date,
    category: categoryLabel(portfolio.category, locale),
    url: absoluteUrl(locale, `/portfolio/${portfolio.slug}`),
    locale,
  });

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: t("หน้าแรก", "Home"),
        item: absoluteUrl(locale, "/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: t("ผลงาน", "Work"),
        item: absoluteUrl(locale, "/portfolio"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: categoryLabel(portfolio.category, locale),
        item: absoluteUrl(locale, `/portfolio/category/${portfolio.category}`),
      },
      {
        "@type": "ListItem",
        position: 4,
        name: pageTitle,
        item: absoluteUrl(locale, `/portfolio/${portfolio.slug}`),
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <PortfolioDetailClient slug={slug} initialData={portfolio} related={related} />
    </>
  );
}
