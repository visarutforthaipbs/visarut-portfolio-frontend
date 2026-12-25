"use client";

import { Search, LayoutGrid, List, X, Filter } from "lucide-react";
import { PORTFOLIO_CATEGORIES } from "@/types/portfolio";
import { useLocale } from "@/hooks/useLocale";
import { categoryLabel } from "@/lib/i18n";

interface MarketplaceSearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: string;
  onCategorySelect: (category: string) => void;
  viewMode: "grid" | "list";
  onViewModeChange: (mode: "grid" | "list") => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  onToggleMobileSidebar?: () => void;
  totalCount: number;
  hasAdditionalFilters?: boolean;
  additionalFilterLabel?: string;
  onClearAdditionalFilters?: () => void;
  /** Hide the category chip row at ≥ lg (when a sidebar already offers categories). */
  hidePillsOnDesktop?: boolean;
}

type SortAndViewProps = Pick<MarketplaceSearchBarProps, "sortBy" | "onSortChange" | "viewMode" | "onViewModeChange">;

/** Sort + grid/list controls: in the toolbar from sm up, inside the filter drawer on phones. */
export function SortAndView({ sortBy, onSortChange, viewMode, onViewModeChange }: SortAndViewProps) {
  const { t } = useLocale();
  return (
    <>
          {/* Sort Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-dim hidden xl:inline-block">{t("เรียงตาม:", "Sort by:")}</span>
            <select
              aria-label={t("เรียงลำดับผลงาน", "Sort projects")}
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="bg-canvas border border-edge/80 rounded-xl px-3 py-2.5 sm:py-2 text-sm font-medium text-content focus:outline-none focus:border-accent cursor-pointer transition-colors min-h-[44px]"
            >
              <option value="latest">{t("ล่าสุด", "Newest")}</option>
              <option value="oldest">{t("เก่าสุด", "Oldest")}</option>
              <option value="title">{t("ตามชื่อ A-Z", "Title A-Z")}</option>
            </select>
          </div>

          {/* Grid / List View Toggle */}
          <div className="flex items-center bg-canvas p-1 rounded-xl border border-edge/80 min-h-[44px]">
            <button
              onClick={() => onViewModeChange("grid")}
              className={`p-2 rounded-lg transition-all min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer ${
                viewMode === "grid"
                  ? "bg-surface text-content shadow-sm"
                  : "text-dim hover:text-content"
              }`}
              title={t("มุมมองการ์ด (Grid)", "Grid view")}
              aria-label={t("มุมมองการ์ด", "Grid view")}
              aria-pressed={viewMode === "grid"}
            >
              <LayoutGrid size={16} />
            </button>
            <button
              onClick={() => onViewModeChange("list")}
              className={`p-2 rounded-lg transition-all min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer ${
                viewMode === "list"
                  ? "bg-surface text-content shadow-sm"
                  : "text-dim hover:text-content"
              }`}
              title={t("มุมมองรายการ (List)", "List view")}
              aria-label={t("มุมมองรายการ", "List view")}
              aria-pressed={viewMode === "list"}
            >
              <List size={16} />
            </button>
          </div>
    </>
  );
}

export function MarketplaceSearchBar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategorySelect,
  viewMode,
  onViewModeChange,
  sortBy,
  onSortChange,
  onToggleMobileSidebar,
  totalCount,
  hasAdditionalFilters = false,
  additionalFilterLabel,
  onClearAdditionalFilters,
  hidePillsOnDesktop = false,
}: MarketplaceSearchBarProps) {
  const { locale, t } = useLocale();
  const categoryPills = [
    { value: "all", label: t("ทั้งหมด", "All") },
    ...Object.entries(PORTFOLIO_CATEGORIES).map(([key]) => ({
      value: key,
      label: categoryLabel(key, locale),
    })),
  ];

  return (
    <div className="w-full flex flex-col gap-3.5 sm:gap-4 bg-surface/60 p-3.5 sm:p-5 rounded-2xl border border-edge/60 shadow-sm transition-all">
      {/* Top row: Search input + Controls (Mobile-First stack) */}
      <div className="flex flex-row items-center gap-2.5 sm:gap-3 w-full">
        {/* Search input (16px text on mobile prevents iOS auto-zoom) */}
        <div className="relative flex-1 min-w-0">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dim pointer-events-none"
          />
          <input
            id="portfolio-search"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t("ค้นหาผลงาน", "Search projects")}
            aria-label={t("ค้นหาผลงาน", "Search projects")}
            aria-keyshortcuts="Control+K Meta+K /"
            className="w-full pl-10 pr-9 py-2.5 sm:py-2.5 bg-canvas border border-edge/80 rounded-xl text-base sm:text-sm text-content placeholder:text-dim focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all min-h-[44px]"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-dim hover:text-content transition-colors p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label={t("ล้างคำค้นหา", "Clear search")}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Right side controls (Full touch targets on mobile) */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Mobile Filter Drawer Button */}
          {onToggleMobileSidebar && (
            <button
              onClick={onToggleMobileSidebar}
              className="lg:hidden flex items-center justify-center gap-2 px-3.5 py-2.5 bg-canvas border border-edge rounded-xl text-sm font-semibold text-content hover:bg-surface transition-colors min-h-[44px] cursor-pointer"
            >
              <Filter size={15} className="text-accent" />
              <span>{t("ตัวกรอง", "Filters")}</span>
            </button>
          )}

          <div className="hidden sm:flex items-center gap-2.5">
            <SortAndView sortBy={sortBy} onSortChange={onSortChange} viewMode={viewMode} onViewModeChange={onViewModeChange} />
          </div>
        </div>
      </div>

      {/* Category Pills (Touch-optimized horizontal scrolling) */}
      <div
        role="group"
        aria-label={t("กรองตามหมวดหมู่", "Filter by category")}
        className={`${hidePillsOnDesktop ? "lg:hidden " : ""}flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar pt-1 border-t border-edge/40 min-h-[44px] -mx-3.5 px-3.5 sm:mx-0 sm:px-0 [mask-image:linear-gradient(to_right,black_calc(100%-2.5rem),transparent)]`}
      >
        {categoryPills.map((pill) => {
          const isActive = selectedCategory === pill.value;
          return (
            <button
              key={pill.value}
              onClick={() => onCategorySelect(pill.value)}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer min-h-[44px] flex items-center shrink-0 ${
                isActive
                  ? "bg-brand-dim text-accent-on-tint border border-accent/40"
                  : "bg-canvas hover:bg-surface border border-edge/60 text-muted hover:text-content"
              }`}
              aria-pressed={isActive}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Active filters status bar */}
      {(searchQuery || selectedCategory !== "all" || hasAdditionalFilters) && (
        <div className="flex items-center justify-between pt-1 text-sm text-dim">
          <span role="status">
            {t("พบผลงาน", "Found")} <strong className="text-content">{totalCount}</strong> {t("รายการ", totalCount === 1 ? "project" : "projects")}
            {additionalFilterLabel && <span> · {additionalFilterLabel}</span>}
          </span>
          <button
            onClick={() => {
              onSearchChange("");
              onCategorySelect("all");
              onClearAdditionalFilters?.();
            }}
            className="text-accent hover:underline text-sm font-medium cursor-pointer min-h-[44px]"
          >
            {t("ล้างตัวกรองทั้งหมด", "Clear all filters")}
          </button>
        </div>
      )}
    </div>
  );
}
