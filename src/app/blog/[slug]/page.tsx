import type { Metadata } from "next";
import { siteConfig, wpApiUrl } from "@/lib/config";
import type { BlogPost, WordPressFeaturedMedia } from "@/types/wordpress";
import { getBlogPostImage, wpUtcIso } from "@/utils";
import BlogPostClient from "./BlogPostClient";
import { JsonLd } from "@/components/JsonLd";
import { notFound } from "next/navigation";

async function getPost(slug: string): Promise<BlogPost | null> {
  try {
    const postResponse = await fetch(
      wpApiUrl(siteConfig.api.wordpress.blogPostsEndpoint, `slug=${slug}`),
      { next: { revalidate: 3600 } }
    );
    if (!postResponse.ok) return null;
    const postData = await postResponse.json();
    if (postData.length === 0) return null;
    return postData[0];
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
export async function generateStaticParams() {
  try {
    const res = await fetch(
      wpApiUrl(siteConfig.api.wordpress.blogPostsEndpoint, "per_page=100&_fields=slug"),
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return [];
    const rows: { slug: string }[] = await res.json();
    return rows.map((row) => ({ slug: row.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);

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

  const description =
    post.excerpt.rendered
      .replace(/<[^>]*>/g, "")
      .trim()
      .slice(0, 160) || post.title.rendered;

  const postUrl = `${siteConfig.url}/blog/${post.slug}`;

  return {
    title: post.title.rendered,
    description,
    openGraph: {
      title: post.title.rendered,
      url: postUrl,
      siteName: siteConfig.titleTh,
      images: featuredImageUrl
        ? [
            {
              url: featuredImageUrl,
              width: 1200,
              height: 630,
              alt: post.title.rendered,
            },
          ]
        : [
            {
              url: `${siteConfig.url}/blog/${post.slug}/opengraph-image`,
              width: 1200,
              height: 630,
              alt: post.title.rendered,
            },
          ],
      locale: "th_TH",
      type: "article",
      publishedTime: post.date,
      modifiedTime: wpUtcIso(post.modified_gmt, post.modified),
      authors: [siteConfig.author],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title.rendered,
      description,
      images: featuredImageUrl
        ? [featuredImageUrl]
        : [`${siteConfig.url}/blog/${post.slug}/opengraph-image`],
    },
    alternates: {
      canonical: postUrl,
    },
  };
}

// Server component
export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    notFound();
  }

  const featuredImageUrl = await getFeaturedImage(post.featured_media);
  
  const description = post.excerpt.rendered.replace(/<[^>]*>/g, "").substring(0, 160);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title.rendered,
    description: description,
    url: `${siteConfig.url}/blog/${post.slug}`,
    image: featuredImageUrl || `${siteConfig.url}/placeholder-image.jpg`,
    datePublished: post.date,
    dateModified: wpUtcIso(post.modified_gmt, post.modified),
    author: {
      "@type": "Person",
      name: siteConfig.authorTh,
      url: siteConfig.url,
    },
    publisher: {
      "@type": "Person",
      name: siteConfig.authorTh,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteConfig.url}/blog/${post.slug}`,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "หน้าแรก",
        item: siteConfig.url,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "บทความ",
        item: `${siteConfig.url}/blog`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title.rendered,
        item: `${siteConfig.url}/blog/${post.slug}`,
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
