import type { Metadata } from "next";
import BlogClient from "./BlogClient";
import { siteConfig, wpApiUrl } from "@/lib/config";
import { generateSEO, generateHubPageSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import type { BlogPost, BlogCategory } from "@/types/wordpress";

const DESCRIPTION =
  "บทความ ความคิดเห็น และประสบการณ์จากการทำงานสื่อของวิศรุต แสนคำ ผู้ผลิตสื่ออิสระ เชียงใหม่ ว่าด้วยภาพถ่าย วิดีโอ เว็บไซต์ และงานข่าว";

export const metadata: Metadata = generateSEO({
  title: "บทความ",
  description: DESCRIPTION,
  url: "/blog",
});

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

export default async function BlogPage() {
  const { posts, categories } = await getBlogData();

  return (
    <>
      <JsonLd
        data={generateHubPageSchema({
          type: "Blog",
          path: "/blog",
          name: "บทความ",
          description: DESCRIPTION,
        })}
      />
      <BlogClient initialPosts={posts} initialCategories={categories} />
    </>
  );
}
