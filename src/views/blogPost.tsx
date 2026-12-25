import type { Metadata } from "next";
import { siteConfig, wpApiUrl } from "@/lib/config";
import type { BlogPost, WordPressFeaturedMedia } from "@/types/wordpress";
import { decodeHtmlEntities, getBlogPostImage, wpUtcIso } from "@/utils";
import { hasEnglishPost, toEnglishPost } from "@/lib/english";
import { absoluteUrl, localeAlternates, translator, type Locale } from "@/lib/i18n";
import BlogPostClient from "@/app/blog/[slug]/BlogPostClient";
import { JsonLd } from "@/components/JsonLd";
import { notFound, redirect } from "next/navigation";

async function getPost(slug: string, locale: Locale): Promise<BlogPost | null> {
  try {
    const postResponse = await fetch(
      wpApiUrl(siteConfig.api.wordpress.blogPostsEndpoint, `slug=${slug}`),
      { next: { revalidate: 3600 } }
    );
    if (!postResponse.ok) return null;
    const postData = await postResponse.json();
    if (postData.length === 0) return null;
    return locale === "en" ? toEnglishPost<BlogPost>(postData[0]) : postData[0];
  } catch (error) {
    console.error("Error fetching post:", error);
    return null;
  }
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

// Server-side metadata generation for SEO and social sharing
/**
 * Prerender every known slug so the page's <title>/<meta description> land in
 * <head>. Dynamically streamed routes emit metadata AFTER </head>, which Google
 * and Lighthouse treat as "no meta description" (Lighthouse SEO 92).
 * Returns [] on API failure: the route then falls back to on-demand rendering.
 */
export async function blogStaticParams(locale: Locale) {
  try {
    const res = await fetch(
      wpApiUrl(siteConfig.api.wordpress.blogPostsEndpoint, "per_page=100&_fields=id,slug"),
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return [];
    const rows: { id: number; slug: string }[] = await res.json();
    return rows.filter((row) => locale === "th" || hasEnglishPost(row.id)).map((row) => ({ slug: row.slug }));
  } catch {
    return [];
  }
}

export async function blogPostMetadata(slug: string, locale: Locale): Promise<Metadata> {
  const post = await getPost(slug, locale);

  if (!post) {
    return {
      title: "Post Not Found",
      description: "The requested blog post could not be found.",
    };
  }

  let featuredImageUrl = await getFeaturedImage(post.featured_media);

  if (!featuredImageUrl) {
    featuredImageUrl = getBlogPostImage(null, post.content.rendered);
  }

  // WordPress sends quotes as entities (&#8220;); decode them or they show up as code in search results.
  const title = decodeHtmlEntities(post.title.rendered);
  const description =
    decodeHtmlEntities(post.excerpt.rendered.replace(/<[^>]*>/g, "")).trim().slice(0, 160) || title;

  const path = `/blog/${post.slug}`;
  const postUrl = absoluteUrl(locale, path);
  const fallbackImage = locale === "en" ? `${siteConfig.url}/image/social-thumbnail.jpg` : `${siteConfig.url}${path}/opengraph-image`;

  return {
    title,
    description,
    openGraph: {
      title,
      url: postUrl,
      siteName: locale === "en" ? siteConfig.titleEn : siteConfig.titleTh,
      images: featuredImageUrl
        ? [
            {
              url: featuredImageUrl,
              width: 1200,
              height: 630,
              alt: title,
            },
          ]
        : [
            {
              url: fallbackImage,
              width: 1200,
              height: 630,
              alt: title,
            },
          ],
      locale: locale === "en" ? "en_US" : "th_TH",
      type: "article",
      publishedTime: post.date,
      modifiedTime: wpUtcIso(post.modified_gmt, post.modified),
      authors: [siteConfig.author],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: featuredImageUrl
        ? [featuredImageUrl]
        : [fallbackImage],
    },
    alternates: localeAlternates(locale, path, hasEnglishPost(post.id)),
  };
}

// Server component
export async function BlogPostView({ slug, locale }: { slug: string; locale: Locale }) {
  const t = translator(locale);
  const post = await getPost(slug, locale);

  if (!post) {
    // Not translated yet: show the Thai page instead of a dead end.
    const thai = locale === "en" ? await getPost(slug, "th") : null;
    if (thai) redirect(`/blog/${thai.slug}`);
    notFound();
  }

  const featuredImageUrl = await getFeaturedImage(post.featured_media);
  
  const title = decodeHtmlEntities(post.title.rendered);
  const description = decodeHtmlEntities(post.excerpt.rendered.replace(/<[^>]*>/g, "")).trim().substring(0, 160);
  const url = absoluteUrl(locale, `/blog/${post.slug}`);
  const author = locale === "en" ? siteConfig.authorEn : siteConfig.authorTh;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    inLanguage: locale,
    description: description,
    url,
    image: featuredImageUrl || `${siteConfig.url}/placeholder-image.jpg`,
    datePublished: post.date,
    dateModified: wpUtcIso(post.modified_gmt, post.modified),
    author: {
      "@type": "Person",
      name: author,
      url: siteConfig.url,
    },
    publisher: {
      "@type": "Person",
      name: author,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
  };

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
        name: t("บทความ", "Writing"),
        item: absoluteUrl(locale, "/blog"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: title,
        item: url,
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <BlogPostClient 
        slug={slug} 
        initialPost={post} 
      />
    </>
  );
}
