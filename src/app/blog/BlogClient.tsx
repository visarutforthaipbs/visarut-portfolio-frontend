"use client";

import { useState } from "react";
import Link from "next/link";
import { Layout, PageHeader } from "@/components/layout";
import { sanitizeHtml } from "@/lib/sanitize";
import { getBlogPostImage, decodeHtmlEntities } from "@/utils";
import { useLocale } from "@/hooks/useLocale";
import type {
  BlogPost,
  BlogCategory,
  WordPressFeaturedMedia,
} from "@/types/wordpress";

interface BlogClientProps {
  initialPosts: BlogPost[];
  initialCategories: BlogCategory[];
}

export default function BlogClient({ initialPosts, initialCategories }: BlogClientProps) {
  const { t } = useLocale();
  const posts = initialPosts;
  const categories = initialCategories;
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const filteredPosts =
    selectedCategory === "all"
      ? posts
      : posts.filter((post) =>
        post.categories.some(
          (catId) =>
            categories.find((cat) => cat.id === catId)?.slug ===
            selectedCategory
        )
      );

  const filterOptions = [
    { value: "all", label: t("ทั้งหมด", "All") },
    ...categories.map((cat) => ({
      value: cat.slug,
      label: cat.name,
    })),
  ];

  return (
    <Layout>
      <PageHeader title={t("บทความ", "Writing")} lead={t("บทความ ความคิดเห็น และประสบการณ์จากการทำงานด้านสื่อ", "Essays, opinions and experiences from working in media")} />

      {/* Content */}
      <section
        className="bg-canvas pb-16 md:pb-24 flex justify-center w-full"
        role="region"
        aria-label={t("รายการบทความ", "Articles")}
      >
        <div className="max-w-6xl mx-auto px-5 md:px-6 w-full">
          <div className="flex flex-col gap-8 w-full">
            {/* Category Filter */}
            {categories.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap" role="group" aria-label={t("ตัวกรองหมวดหมู่", "Filter by category")}>
                {filterOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setSelectedCategory(option.value)}
                    className={`px-4 min-h-[44px] rounded-full border text-sm font-semibold transition-colors duration-150 cursor-pointer ${
                      selectedCategory === option.value
                        ? "bg-brand-dim text-accent-on-tint border-accent/40"
                        : "bg-canvas text-muted border-edge/60 hover:text-content hover:bg-surface"
                    }`}
                    aria-pressed={selectedCategory === option.value}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}

            {/* Blog Grid */}
            {filteredPosts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                {filteredPosts.map((post) => (
                  <BlogPostCard key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <button
                  className="text-sm text-dim hover:text-content cursor-pointer bg-transparent border-none transition-colors"
                  onClick={() => setSelectedCategory("all")}
                >
                  {t("ไม่พบบทความ — ดูทั้งหมด", "No articles found. View all")}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
}

function BlogPostCard({ post }: { post: BlogPost }) {
  const { t, p } = useLocale();
  const embedded = (post as BlogPost & { _embedded?: { "wp:featuredmedia"?: WordPressFeaturedMedia[] } })._embedded;
  const embeddedImage = embedded?.["wp:featuredmedia"]?.[0]?.source_url ?? null;
  const featuredImage = embeddedImage || getBlogPostImage(null, post.content.rendered);

  return (
    <Link href={p(`/blog/${post.slug}`)} aria-label={decodeHtmlEntities(post.title.rendered.replace(/<[^>]*>/g, ''))}>
      <article className="cursor-pointer group">
        {/* Image */}
        <div className="relative aspect-4/3 bg-surface overflow-hidden rounded-2xl flex items-center justify-center">
          {featuredImage ? (
            <img
              src={featuredImage}
              alt={decodeHtmlEntities(post.title.rendered)}
              className="absolute inset-0 w-full h-full object-cover transition-opacity duration-200 group-hover:opacity-85"
              loading="lazy"
            />
          ) : (
            <span className="text-dim text-sm" />
          )}
        </div>

        <div className="flex flex-col items-start gap-1.5 mt-3">
          <h2 className="text-base md:text-lg font-semibold text-content leading-[1.4] line-clamp-2">
            {decodeHtmlEntities(post.title.rendered)}
          </h2>

          <div className="flex items-center gap-2 text-sm text-dim">
            <span>
              {new Date(post.date).toLocaleDateString(t("th-TH", "en-GB"), {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>

          {post.excerpt.rendered && (
            <span
              className="text-sm text-muted leading-[1.6] line-clamp-2"
              dangerouslySetInnerHTML={{
                __html: sanitizeHtml(post.excerpt.rendered.replace(/<[^>]*>/g, "")),
              }}
            />
          )}
        </div>
      </article>
    </Link>
  );
}
