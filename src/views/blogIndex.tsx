import type { Metadata } from "next";
import BlogClient from "@/app/blog/BlogClient";
import { siteConfig, wpApiUrl } from "@/lib/config";
import { generateSEO, generateHubPageSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import type { BlogPost, BlogCategory } from "@/types/wordpress";
import { englishBlogCategory, notNull, toEnglishPost } from "@/lib/english";
import { translator, type Locale } from "@/lib/i18n";

const TITLE = ["บทความ", "Writing"] as const;
const DESCRIPTION = [
  "บทความ ความคิดเห็น และประสบการณ์จากการทำงานสื่อของวิศรุต แสนคำ ผู้ผลิตสื่ออิสระ เชียงใหม่ ว่าด้วยภาพถ่าย วิดีโอ เว็บไซต์ และงานข่าว",
  "Essays, opinions and notes from the working life of Visarut Sankham, independent media producer in Chiang Mai, on photography, video, websites and journalism.",
] as const;

export const blogMetadata = (locale: Locale): Metadata =>
  generateSEO({ title: translator(locale)(...TITLE), description: translator(locale)(...DESCRIPTION), url: "/blog", locale });

async function getBlogData() {
  try {
    // Fetch posts with embedded media
    const postsResponse = await fetch(
      wpApiUrl(siteConfig.api.wordpress.blogPostsEndpoint, '_embed=true'),
      { next: { revalidate: 3600 } }
    );
    const posts: BlogPost[] = await postsResponse.json();

    // Fetch categories
    const categoriesResponse = await fetch(
      wpApiUrl(siteConfig.api.wordpress.blogCategoriesEndpoint),
      { next: { revalidate: 3600 } }
    );
    const categories: BlogCategory[] = await categoriesResponse.json();

    return { posts, categories };
  } catch (error) {
    console.error("Error fetching blog data:", error);
    return { posts: [], categories: [] };
  }
}

export async function BlogIndexView({ locale }: { locale: Locale }) {
  const t = translator(locale);
  const data = await getBlogData();
  const posts = locale === "en" ? data.posts.map(toEnglishPost).filter(notNull) : data.posts;
  const categories =
    locale === "en" ? data.categories.map((c) => ({ ...c, name: englishBlogCategory(c.id, c.name) })) : data.categories;

  return (
    <>
      <JsonLd
        data={generateHubPageSchema({
          type: "Blog",
          path: "/blog",
          name: t(...TITLE),
          description: t(...DESCRIPTION),
          locale,
        })}
      />
      <BlogClient initialPosts={posts} initialCategories={categories} />
    </>
  );
}
