"use client";

import Link from "next/link";
import { Layout } from "@/components/layout";
import type { PortfolioItem } from "@/types/portfolio";
import { PortfolioCaseStudy } from "@/components/portfolio/PortfolioCaseStudy";
import { MarketplaceGrid } from "@/components/portfolio/MarketplaceGrid";
import { preparePortfolioDetail } from "@/lib/portfolioDetailContent";
import { usePortfolioBySlug } from "@/hooks/useWordPress";
import { useLocale } from "@/hooks/useLocale";
import { categoryLabel as labelFor } from "@/lib/i18n";

interface PortfolioDetailClientProps {
  slug: string;
  initialData?: PortfolioItem;
  related?: PortfolioItem[];
}

const decodeEntities = (s: string) =>
  s
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");

const linkClass =
  "inline-flex items-center min-h-[44px] px-2 -mx-2 rounded-lg text-sm text-dim hover:text-content hover:bg-surface transition-colors duration-150";

export default function PortfolioDetailClient({
  slug,
  initialData,
  related = [],
}: PortfolioDetailClientProps) {
  const { locale, t, p } = useLocale();
  const { portfolio, loading, error } = usePortfolioBySlug(slug, initialData);

  if (loading) {
    return (
      <Layout>
        <div className="py-16 md:py-20 flex justify-center w-full">
          <div className="max-w-6xl mx-auto px-5 md:px-6 w-full">
            <div className="flex flex-col gap-6 items-start">
              <div className="h-10 w-3/5 animate-pulse bg-surface rounded" />
              <div className="h-[220px] md:h-[480px] w-full animate-pulse bg-surface rounded-2xl" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !portfolio) {
    return (
      <Layout>
        <div className="py-20 md:py-28 flex justify-center w-full">
          <div className="max-w-3xl mx-auto px-5 md:px-6 w-full">
            <div className="flex flex-col gap-4 text-center">
              <p className="text-sm text-muted">{t("ไม่พบผลงาน", "Project not found")}</p>
              <Link href={p("/portfolio")} className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl text-sm text-dim hover:text-content hover:bg-surface transition-colors">
                {t("← กลับไปผลงาน", "← Back to work")}
              </Link>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const detail = preparePortfolioDetail(portfolio, locale);
  const categoryLabel = labelFor(portfolio.category, locale);

  const breadcrumb = (
    <nav aria-label={t("เส้นทางหน้า", "Breadcrumb")} className="flex items-center gap-1 text-sm text-dim">
      <Link href={p("/portfolio")} className="inline-flex items-center min-h-[44px] px-1.5 -ml-1.5 rounded-md hover:text-content hover:bg-surface transition-colors duration-150">
        {t("ผลงาน", "Work")}
      </Link>
      <span aria-hidden="true">/</span>
      <Link href={p(`/portfolio/category/${portfolio.category}`)} className="inline-flex items-center min-h-[44px] px-1.5 rounded-md hover:text-content hover:bg-surface transition-colors duration-150">
        {categoryLabel}
      </Link>
    </nav>
  );

  return (
    <Layout>
      <PortfolioCaseStudy
        title={decodeEntities(portfolio.title.rendered)}
        categoryLabel={categoryLabel}
        detail={detail}
        breadcrumb={breadcrumb}
      />

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="bg-canvas border-t border-edge w-full">
          <div className="max-w-6xl mx-auto px-5 md:px-6 py-10 md:py-14 flex flex-col gap-5">
            <h2 id="related-title" className="text-xl md:text-2xl font-bold text-content tracking-tight">
              {t("ผลงานอื่นที่เกี่ยวข้อง", "Related work")}
            </h2>
            <MarketplaceGrid items={related} viewMode="grid" prioritizeFirst={false} />
          </div>
        </section>
      )}

      <section aria-label={t("ติดต่องาน", "Contact about work")} className="bg-surface w-full">
        <div className="max-w-6xl mx-auto px-5 md:px-6 py-8 md:py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-lg md:text-xl font-bold text-content">{t("สนใจงานลักษณะนี้", "Want something like this?")}</p>
          <Link
            href={p(`/contact?project=${encodeURIComponent(decodeEntities(portfolio.title.rendered))}`)}
            className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-content text-canvas text-sm font-semibold hover:opacity-85 active:scale-[0.98] transition-[opacity,transform]"
          >
            {t("ส่งข้อความติดต่องาน", "Send a message")}
          </Link>
        </div>
      </section>

      <nav aria-label={t("ผลงานอื่น", "More work")} className="bg-canvas border-t border-edge w-full">
        <div className="max-w-6xl mx-auto px-5 md:px-6 py-8 flex items-center justify-between gap-4">
          <Link href={p("/portfolio")} className={linkClass}>
            {t("← ผลงานทั้งหมด", "← All work")}
          </Link>
          <Link href={p(`/portfolio/category/${portfolio.category}`)} className={linkClass}>
            {t(`ผลงาน${categoryLabel}อื่น ๆ →`, `More ${categoryLabel.toLowerCase()} →`)}
          </Link>
        </div>
      </nav>
    </Layout>
  );
}
