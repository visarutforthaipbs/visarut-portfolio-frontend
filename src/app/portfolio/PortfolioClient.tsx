"use client";

import { useState, useMemo } from "react";
import { Layout, PageHeader } from "@/components/layout";
import { usePortfolios } from "@/hooks/useWordPress";
import { MarketplaceSearchBar, SortAndView } from "@/components/portfolio/MarketplaceSearchBar";
import { MarketplaceSidebar, ORGANIZATIONS } from "@/components/portfolio/MarketplaceSidebar";
import { MarketplaceGrid } from "@/components/portfolio/MarketplaceGrid";
import { MarketplaceQuickViewModal } from "@/components/portfolio/MarketplaceQuickViewModal";
import { PhotoForAirLink } from "@/components/portfolio/PhotoForAirLink";
import { matchOrganization } from "@/lib/portfolioOrganization";
import type { PortfolioItem } from "@/types/portfolio";

interface PortfolioClientProps {
  initialPortfolios: PortfolioItem[];
  initialTotal: number;
  initialTotalPages: number;
}

export default function PortfolioClient({
  initialPortfolios,
  initialTotal,
}: PortfolioClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedOrg, setSelectedOrg] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState<string>("latest");
  const [activeQuickView, setActiveQuickView] = useState<PortfolioItem | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12; // fills 2- and 3-column rows; keeps the phone page short

  const { portfolios, loading, error, hasLoaded, retry } = usePortfolios({ all: true });
  const sourcePortfolios = hasLoaded ? portfolios : initialPortfolios;
  // Filter items by Search Query and Selected Organization
  const filteredPortfolios = useMemo(() => {
    return sourcePortfolios.filter((item) => {
      // Category filter
      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        return false;
      }

      // Organization filter
      if (selectedOrg !== "all") {
        if (!matchOrganization(item, selectedOrg)) {
          return false;
        }
      }

      // Search Query filter
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const titleStr = typeof item.title === "string" ? item.title : item.title.rendered;
        const excerptStr = item.excerpt
          ? typeof item.excerpt === "string"
            ? item.excerpt
            : item.excerpt.rendered
          : "";
        const acfStr = JSON.stringify(item.acf || {});

        const combined = (titleStr + " " + excerptStr + " " + acfStr).toLowerCase();
        return combined.includes(q);
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === "oldest") {
        return new Date(a.date || 0).getTime() - new Date(b.date || 0).getTime();
      }
      if (sortBy === "title") {
        const titleA = typeof a.title === "string" ? a.title : a.title.rendered;
        const titleB = typeof b.title === "string" ? b.title : b.title.rendered;
        return titleA.localeCompare(titleB, "th");
      }
      // default: latest
      return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime();
    });
  }, [sourcePortfolios, selectedCategory, selectedOrg, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredPortfolios.length / itemsPerPage));
  const page = Math.min(currentPage, totalPages);
  const visiblePortfolios = filteredPortfolios.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  // Calculate category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: sourcePortfolios.length };
    sourcePortfolios.forEach((item) => {
      if (item.category) {
        counts[item.category] = (counts[item.category] || 0) + 1;
      }
    });
    return counts;
  }, [sourcePortfolios]);

  return (
    <Layout>
      <PageHeader
        title="คลังผลงาน"
        lead={
          <>
            ภาพถ่าย วิดีโอ เว็บไซต์ และการสื่อสารข้อมูลเชิงภาพ โดย วิศรุต แสนคำ{" "}
            <span className="whitespace-nowrap">รวม {hasLoaded ? sourcePortfolios.length : initialTotal} ผลงาน</span>
          </>
        }
      />

      {/* Main Marketplace Area */}
      <section
        className="bg-canvas pb-12 md:pb-20 min-h-screen"
        role="region"
        aria-label="แคตตาล็อกผลงาน"
      >
        <div className="max-w-6xl mx-auto px-5 md:px-6">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Desktop & Mobile Filter Sidebar */}
            <MarketplaceSidebar
              selectedCategory={selectedCategory}
              onCategorySelect={(cat) => {
                setSelectedCategory(cat);
                setCurrentPage(1);
              }}
              selectedOrg={selectedOrg}
              onOrgSelect={(value) => { setSelectedOrg(value); setCurrentPage(1); }}
              categoryCounts={categoryCounts}
              isOpenMobile={isMobileSidebarOpen}
              onCloseMobile={() => setIsMobileSidebarOpen(false)}
              mobileControls={<SortAndView sortBy={sortBy} onSortChange={(value) => { setSortBy(value); setCurrentPage(1); }} viewMode={viewMode} onViewModeChange={setViewMode} />}
            />

            {/* Main Content Stream */}
            <div className="flex-1 flex flex-col gap-6 min-w-0">
              {/* Search & Toolbar */}
              <MarketplaceSearchBar
                searchQuery={searchQuery}
                onSearchChange={(value) => { setSearchQuery(value); setCurrentPage(1); }}
                selectedCategory={selectedCategory}
                onCategorySelect={(cat) => {
                  setSelectedCategory(cat);
                  setCurrentPage(1);
                }}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                sortBy={sortBy}
                onSortChange={(value) => { setSortBy(value); setCurrentPage(1); }}
                onToggleMobileSidebar={() => setIsMobileSidebarOpen(true)}
                totalCount={filteredPortfolios.length}
                hasAdditionalFilters={selectedOrg !== "all"}
                additionalFilterLabel={selectedOrg === "all" ? undefined : ORGANIZATIONS.find(org => org.id === selectedOrg)?.label}
                onClearAdditionalFilters={() => { setSelectedOrg("all"); setCurrentPage(1); }}
                hidePillsOnDesktop
              />

              {error && <div role="alert">โหลดข้อมูลล่าสุดไม่สำเร็จ <button onClick={retry} className="underline min-h-[44px]">ลองอีกครั้ง</button></div>}
              {/* Grid / List Results — sr-only h2 keeps heading order h1 → h2 → h3 (cards) */}
              <h2 className="sr-only">รายการผลงาน</h2>
              <MarketplaceGrid
                items={visiblePortfolios}
                viewMode={viewMode}
                onQuickView={(item) => setActiveQuickView(item)}
                isLoading={loading && sourcePortfolios.length === 0}
              />

              {/* Pagination */}
              {totalPages > 1 && (
                <nav
                  aria-label="การแบ่งหน้า"
                  className="flex items-center justify-center gap-2 mt-8 pt-6 border-t border-edge/60"
                >
                  <button
                    onClick={() => setCurrentPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className="px-4 min-h-[44px] rounded-xl text-sm font-medium border border-edge bg-surface/50 text-content disabled:opacity-40 disabled:cursor-not-allowed hover:bg-surface transition-colors cursor-pointer"
                  >
                    ← ก่อนหน้า
                  </button>

                  <span className="text-sm text-dim px-3">
                    หน้า {page} / {totalPages}
                  </span>

                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages}
                    className="px-4 min-h-[44px] rounded-xl text-sm font-medium border border-edge bg-surface/50 text-content disabled:opacity-40 disabled:cursor-not-allowed hover:bg-surface transition-colors cursor-pointer"
                  >
                    ถัดไป →
                  </button>
                </nav>
              )}

              <PhotoForAirLink />
            </div>
          </div>
        </div>
      </section>

      {/* Quick View Drawer Modal */}
      <MarketplaceQuickViewModal
        portfolio={activeQuickView}
        onClose={() => setActiveQuickView(null)}
      />
    </Layout>
  );
}
