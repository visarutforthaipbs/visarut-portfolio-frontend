import { Metadata } from "next";
import { siteConfig } from "@/lib/config";
import { absoluteUrl, localeAlternates, type Locale } from "@/lib/i18n";

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: "website" | "article" | "profile";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  tags?: string[];
  /** `url` stays the Thai path; the /en prefix is added here. */
  locale?: Locale;
}

export function generateSEO({
  title,
  description,
  image = "/image/social-thumbnail.jpg",
  url,
  type = "website",
  publishedTime,
  modifiedTime,
  authors,
  tags,
  locale = "th",
}: SEOProps): Metadata {
  const siteTitle = locale === "en" ? siteConfig.titleEn : siteConfig.titleTh;
  const metaTitle = title
    ? `${title} | ${siteTitle}`
    : siteTitle;
  const metaDescription = description || (locale === "en" ? siteConfig.descriptionEn : siteConfig.descriptionTh);
  const metaUrl = absoluteUrl(locale, url || "/");
  const metaImage = image.startsWith("http")
    ? image
    : `${siteConfig.url}${image}`;

  const metadata: Metadata = {
    title: title || { absolute: siteTitle },
    description: metaDescription,
    alternates: localeAlternates(locale, url || "/"),
    openGraph: {
      type,
      locale: locale === "en" ? "en_US" : "th_TH",
      alternateLocale: [locale === "en" ? "th_TH" : "en_US"],
      url: metaUrl,
      title: metaTitle,
      description: metaDescription,
      siteName: siteTitle,
      images: [
        {
          url: metaImage,
          width: 1200,
          height: 630,
          alt: metaTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: metaTitle,
      description: metaDescription,
      creator: "@visarutsankham",
      images: [metaImage],
    },
  };

  // Add article-specific metadata
  if (
    type === "article" &&
    (publishedTime || modifiedTime || authors || tags)
  ) {
    metadata.openGraph = {
      ...metadata.openGraph,
      type: "article",
      publishedTime,
      modifiedTime,
      authors: authors?.map((author) => `${siteConfig.url}/about/${author}`),
      tags,
    };
  }

  return metadata;
}

// Structured Data helpers
export function generatePersonSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteConfig.url}/#person`,
    name: siteConfig.authorTh,
    alternateName: siteConfig.authorEn,
    url: siteConfig.url,
    image: `${siteConfig.url}/image/visarut-sankham-2026.jpg`,
    sameAs: [
      siteConfig.social.facebook,
      siteConfig.social.instagram,
      siteConfig.social.linkedin,
      siteConfig.social.youtube,
    ],
    jobTitle: "ผู้ผลิตสื่อ",
    worksFor: {
      "@type": "Organization",
      name: "Freelance",
    },
    knowsAbout: [
      "Photography",
      "Videography",
      "Web Development",
      "Graphic Design",
      "Media Production",
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Chiang Mai",
      addressRegion: "Chiang Mai",
      addressCountry: "TH",
    },
    email: siteConfig.social.email,
    telephone: siteConfig.social.phone,
  };
}

export function generateOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteConfig.url}/#organization`,
    name: siteConfig.titleTh,
    alternateName: siteConfig.titleEn,
    url: siteConfig.url,
    logo: `${siteConfig.url}/logo/logo-1.svg`,
    image: `${siteConfig.url}/image/social-thumbnail.jpg`,
    description: siteConfig.descriptionTh,
    founder: { "@id": `${siteConfig.url}/#person` },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: siteConfig.social.phone,
      email: siteConfig.social.email,
      contactType: "customer service",
      availableLanguage: ["Thai", "English"],
    },
    sameAs: [
      siteConfig.social.facebook,
      siteConfig.social.instagram,
      siteConfig.social.linkedin,
      siteConfig.social.youtube,
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Chiang Mai",
      addressRegion: "Chiang Mai",
      addressCountry: "TH",
    },
  };
}

export function generateWebsiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteConfig.url}/#website`,
    name: siteConfig.titleTh,
    alternateName: siteConfig.titleEn,
    url: siteConfig.url,
    description: siteConfig.descriptionTh,
    inLanguage: ["th-TH", "en"],
    publisher: { "@id": `${siteConfig.url}/#person` },
  };
}

export function generateCreativeWorkSchema(work: {
  title: string;
  description: string;
  image: string;
  dateCreated: string;
  category: string;
  url: string;
  locale?: Locale;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${work.url}#creativework`,
    name: work.title,
    description: work.description,
    image: work.image,
    dateCreated: work.dateCreated,
    creator: { "@id": `${siteConfig.url}/#person`, "@type": "Person", name: siteConfig.authorTh },
    author: { "@id": `${siteConfig.url}/#person` },
    genre: work.category,
    url: work.url,
    mainEntityOfPage: work.url,
    inLanguage: work.locale === "en" ? "en" : "th-TH",
    isPartOf: { "@id": `${siteConfig.url}/#website` },
  };
}

/** Structured data for hub/listing pages: the page node plus its breadcrumb trail. */
export function generateHubPageSchema({
  type,
  path,
  name,
  description,
  crumbs = [],
  mainEntity,
  locale = "th",
}: {
  type: "CollectionPage" | "AboutPage" | "Blog";
  path: string;
  name: string;
  description: string;
  /** Trail between the home page and this page. */
  crumbs?: { name: string; path: string }[];
  mainEntity?: Record<string, unknown>;
  locale?: Locale;
}) {
  const url = absoluteUrl(locale, path);
  const trail = [{ name: locale === "en" ? "Home" : "หน้าหลัก", path: "/" }, ...crumbs, { name, path }];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": type,
        "@id": `${url}#page`,
        url,
        name,
        description,
        inLanguage: locale === "en" ? "en" : "th-TH",
        isPartOf: { "@id": `${siteConfig.url}/#website` },
        ...(mainEntity ? { mainEntity } : { author: { "@id": `${siteConfig.url}/#person` } }),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: trail.map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.name,
          item: absoluteUrl(locale, crumb.path),
        })),
      },
    ],
  };
}
