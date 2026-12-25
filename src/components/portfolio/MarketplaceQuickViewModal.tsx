"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import Link from "next/link";
import {
  X,
  ExternalLink,
  Calendar,
  Building2,
  MapPin,
  Camera,
  Code,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  User,
  Palette,
  Printer,
  Share2,
  Check,
  ArrowRight,
  MessageSquare,
} from "lucide-react";
import { useLocale } from "@/hooks/useLocale";
import { categoryLabel as labelFor } from "@/lib/i18n";
import type { PortfolioItem, ImageMedia } from "@/types/portfolio";
import { WordPressAPI } from "@/lib/wordpress";
import { sanitizeHtml } from "@/lib/sanitize";

interface MarketplaceQuickViewModalProps {
  portfolio: PortfolioItem | null;
  onClose: () => void;
}

const SPEC_ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  Client: Building2,
  Date: Calendar,
  Location: MapPin,
  "Camera / Equipment": Camera,
  Style: Palette,
  Technologies: Code,
  "Print Specs": Printer,
  Role: User,
};

const SPEC_LABELS_TH: Record<string, string> = {
  Client: "องค์กร / ลูกค้า",
  Date: "วันที่ดำเนินโครงการ",
  Location: "สถานที่",
  "Camera / Equipment": "อุปกรณ์ / กล้อง",
  Style: "สไตล์ / โทนงาน",
  Technologies: "เทคโนโลยี / ซอฟต์แวร์",
  "Print Specs": "ขนาดสิ่งพิมพ์ / วัสดุ",
  Role: "บทบาทหน้าที่",
};

/** Helper to extract image URLs from HTML */
function extractImageUrlsFromHtml(html: string): string[] {
  if (!html) return [];
  const urls: string[] = [];
  const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
  let match;
  while ((match = imgRegex.exec(html)) !== null) {
    if (match[1]) urls.push(match[1]);
  }
  return urls;
}

/** Helper to clean right-side text HTML (stripping images, repeated titles, and legacy text dumps) */
function cleanRightPanelContent(html: string, title: string): string {
  if (!html) return "";

  let cleaned = html
    .replace(/<figure[^>]*>[\s\S]*?<\/figure>/gi, "")
    .replace(/<picture[^>]*>[\s\S]*?<\/picture>/gi, "")
    .replace(/<img[^>]*\/?>/gi, "")
    .replace(/<iframe[^>]*>[\s\S]*?<\/iframe>/gi, "")
    .replace(/<video[^>]*>[\s\S]*?<\/video>/gi, "");

  // Strip legacy plain-text label blocks like "ลูกค้า\nกรีนพีซ...", "งานที่ทำ\nภาพถ่าย"
  cleaned = cleaned
    .replace(/<p[^>]*>\s*(?:ลูกค้า|งานที่ทำ|หมวดหมู่|ประเภทงาน|Client|Work done)\s*<\/p>\s*<p[^>]*>[\s\S]*?<\/p>/gi, "")
    .replace(/(?:ลูกค้า|งานที่ทำ|หมวดหมู่|ประเภทงาน|Client|Work done)\s*<br\s*\/?>\s*[^<]*/gi, "");

  // Remove paragraph if text equals title
  const cleanTitleStr = title.trim().toLowerCase();
  cleaned = cleaned.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, (match, pText) => {
    const textOnly = pText.replace(/<[^>]*>/g, "").trim().toLowerCase();
    if (textOnly === cleanTitleStr || textOnly === "") {
      return "";
    }
    return match;
  });

  return cleaned.trim();
}

export function MarketplaceQuickViewModal({
  portfolio,
  onClose,
}: MarketplaceQuickViewModalProps) {
  const { locale, t, p } = useLocale();
  // 1. All hooks MUST be defined at the top unconditionally (React Rules of Hooks)
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const modalContainerRef = useRef<HTMLDivElement>(null);
  const isOpen = Boolean(portfolio);

  // Prepare data safely for hooks without early returns
  const normalized = useMemo(
    () => (portfolio ? WordPressAPI.normalizePortfolio(portfolio, locale) : null),
    [portfolio, locale]
  );
  const embeddedImages = useMemo(
    () => (portfolio ? extractImageUrlsFromHtml(portfolio.content?.rendered || "") : []),
    [portfolio]
  );

  const getFeaturedImageUrl = (
    image: string | ImageMedia | undefined
  ): string => {
    if (!image) return "/placeholder-image.svg";
    if (typeof image === "string") return image;
    return image.url || "/placeholder-image.svg";
  };

  const galleryImages: string[] = useMemo(() => {
    if (!normalized) return ["/placeholder-image.svg"];
    const images = [
      getFeaturedImageUrl(normalized.featuredImage),
      ...(normalized.galleryImages?.map((m) => m.url) || []),
      ...embeddedImages,
    ].filter((url, index, self) => self.indexOf(url) === index && url && url !== "/placeholder-image.svg");
    return images.length > 0 ? images : ["/placeholder-image.svg"];
  }, [normalized, embeddedImages]);

  // Hook 3: Keyboard navigation & Focus Trapping
  useEffect(() => {
    if (!portfolio) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && galleryImages.length > 1) {
        setActiveImageIndex((prev) => (prev === 0 ? galleryImages.length - 1 : prev - 1));
      }
      if (e.key === "ArrowRight" && galleryImages.length > 1) {
        setActiveImageIndex((prev) => (prev === galleryImages.length - 1 ? 0 : prev + 1));
      }
      // Focus Trap inside Modal
      if (e.key === "Tab" && modalContainerRef.current) {
        const focusableElements = Array.from(modalContainerRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )).filter(element => !element.hasAttribute("disabled") && element.getClientRects().length > 0);
        if (focusableElements.length > 0) {
          const firstElement = focusableElements[0];
          const lastElement = focusableElements[focusableElements.length - 1];

          if (e.shiftKey) {
            if (document.activeElement === firstElement) {
              e.preventDefault();
              lastElement.focus();
            }
          } else {
            if (document.activeElement === lastElement) {
              e.preventDefault();
              firstElement.focus();
            }
          }
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [portfolio, onClose, galleryImages.length]);

  // Hook 4: Reset image index on portfolio change
  useEffect(() => {
    setActiveImageIndex(0);
  }, [portfolio]);

  // Keep keyboard focus inside the modal flow and prevent background scrolling.
  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  // Memoized HTML text computation to avoid expensive regex/sanitization on slide change
  const { cleanTitle, textContentHtml } = useMemo(() => {
    if (!portfolio || !normalized) return { cleanTitle: "", textContentHtml: "" };
    const title = normalized.title.replace(/<[^>]*>/g, "");
    const cleanedContent = cleanRightPanelContent(portfolio.content?.rendered || "", title);
    const cleanedAcf = cleanRightPanelContent(normalized.meta.description || "", title);
    const cleanedExcerpt = cleanRightPanelContent(portfolio.excerpt?.rendered || "", title);

    const hasText = (html: string) => html.replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, "").trim().length > 0;

    let raw = "";
    if (hasText(cleanedContent)) {
      raw = cleanedContent;
    } else if (hasText(cleanedAcf)) {
      raw = cleanedAcf;
    } else if (hasText(cleanedExcerpt)) {
      raw = cleanedExcerpt;
    }

    if (hasText(cleanedAcf) && hasText(cleanedContent) && !cleanedContent.includes(cleanedAcf.trim())) {
      raw = `<div class="font-medium text-content/90">${cleanedAcf}</div>${cleanedContent}`;
    }

    return {
      cleanTitle: title,
      textContentHtml: sanitizeHtml(raw),
    };
  }, [portfolio, normalized]);

  // 2. Conditional early return AFTER all Hooks are defined
  if (!portfolio || !normalized) return null;

  const categoryLabel =
    labelFor(normalized.category, locale);

  const externalLink = normalized.meta.externalUrl;
  const clientName = normalized.meta.clientName;

  // Handle Share / Copy Link
  const handleShare = async () => {
    const shareUrl = new URL(p(`/portfolio/${portfolio.slug}`), window.location.origin).href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: cleanTitle,
          text: t(`ผลงาน: ${cleanTitle} โดย วิศรุต แสนคำ`, `${cleanTitle}, by Visarut Sankham`),
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard if share dialog is dismissed
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-300"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Container */}
      <div
        ref={modalContainerRef}
        className="relative w-full max-w-5xl bg-canvas border border-edge rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden z-10 my-0 sm:my-auto flex flex-col max-h-[94vh] sm:max-h-[92vh] transition-all"
      >
        {/* Mobile Drag Handle */}
        <div className="sm:hidden w-full flex justify-center py-2 bg-surface/90 border-b border-edge/30 cursor-grab">
          <div className="w-12 h-1 bg-edge rounded-full" />
        </div>

        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-edge/60 bg-surface/95 sticky top-0 z-20">
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap min-w-0 pr-2">
            <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 bg-brand/15 text-accent font-semibold rounded-full text-xs sm:text-xs uppercase tracking-wider">
              {categoryLabel}
            </span>
            {normalized.date && (
              <span className="flex items-center gap-1 text-xs sm:text-xs text-dim">
                <Calendar size={13} />
                {normalized.date}
              </span>
            )}
            {clientName && (
              <span className="flex items-center gap-1 text-xs sm:text-xs text-accent font-medium bg-surface px-2 py-0.5 rounded-full border border-edge truncate max-w-[140px] sm:max-w-[200px]">
                <Building2 size={12} />
                <span className="truncate">{clientName}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {/* Share / Copy Link Button */}
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-surface hover:bg-surface-hover border border-edge rounded-xl text-xs font-semibold text-content transition-colors cursor-pointer min-h-[38px]"
              title={t("แชร์ หรือ คัดลอกลิงก์ผลงานนี้", "Share or copy a link to this project")}
            >
              {copied ? (
                <>
                  <Check size={14} className="text-accent" />
                  <span className="text-accent text-xs">{t("คัดลอกลิงก์แล้ว!", "Link copied")}</span>
                </>
              ) : (
                <>
                  <Share2 size={14} className="text-accent" />
                  <span className="hidden sm:inline text-xs">{t("แชร์ลิงก์", "Share link")}</span>
                </>
              )}
            </button>

            {/* Close button */}
            <button
              ref={closeButtonRef}
              onClick={onClose}
              className="p-2 sm:p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center text-dim hover:text-content hover:bg-surface rounded-full transition-colors cursor-pointer shrink-0"
              aria-label={t("ปิดหน้าต่าง", "Close window")}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Modal Body: Split view */}
        <div className="grid grid-cols-1 md:grid-cols-12 overflow-y-auto divide-y md:divide-y-0 md:divide-x divide-edge/60">
          {/* Left Media Section */}
          <div className="md:col-span-7 p-3 sm:p-5 bg-black/40 flex flex-col gap-3 sm:gap-4 justify-between">
            {/* Slide Container */}
            <div className="relative min-h-[240px] sm:min-h-[340px] md:min-h-[400px] max-h-[45vh] sm:max-h-[55vh] w-full rounded-2xl overflow-hidden bg-black/90 group flex items-center justify-center border border-edge/40">
              <img
                src={galleryImages[activeImageIndex] || "/placeholder-image.svg"}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-30 pointer-events-none scale-110"
              />

              <img
                src={galleryImages[activeImageIndex] || "/placeholder-image.svg"}
                alt={cleanTitle}
                className="relative z-10 max-w-full max-h-[45vh] sm:max-h-[55vh] w-auto h-auto object-contain transition-all duration-300 shadow-2xl"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/placeholder-image.svg";
                }}
              />

              {galleryImages.length > 1 && (
                <>
                  <button
                    onClick={() =>
                      setActiveImageIndex((prev) =>
                        prev === 0 ? galleryImages.length - 1 : prev - 1
                      )
                    }
                    className="absolute z-20 left-2 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/70 text-white hover:bg-black transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                    aria-label={t("ภาพก่อนหน้า", "Previous image")}
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    onClick={() =>
                      setActiveImageIndex((prev) =>
                        prev === galleryImages.length - 1 ? 0 : prev + 1
                      )
                    }
                    className="absolute z-20 right-2 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/70 text-white hover:bg-black transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                    aria-label={t("ภาพถัดไป", "Next image")}
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail selector */}
            {galleryImages.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar justify-center min-h-[44px]">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-14 h-11 rounded-lg overflow-hidden border-2 transition-all shrink-0 cursor-pointer min-w-[56px] min-h-[44px] ${
                      activeImageIndex === idx
                        ? "border-accent scale-105"
                        : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={t(`ภาพที่ ${idx + 1}`, `Image ${idx + 1}`)}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Action buttons bar */}
            <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full">
              <Link
                href={p(`/contact?project=${encodeURIComponent(cleanTitle)}`)}
                className="w-full sm:flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-content text-canvas font-semibold rounded-xl text-xs hover:opacity-90 transition-all shadow-sm cursor-pointer min-h-[44px]"
              >
                <MessageSquare size={15} className="text-accent shrink-0" />
                <span>{t("สอบถามงานลักษณะนี้", "Ask about work like this")}</span>
              </Link>
              <Link
                href={p(`/portfolio/${portfolio.slug}`)}
                className="w-full sm:flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-surface hover:bg-surface-hover border border-edge text-content font-semibold rounded-xl text-xs transition-all shadow-sm cursor-pointer min-h-[44px]"
              >
                <span>{t("ดูหน้ารายละเอียดเต็ม", "See the full page")}</span>
                <ArrowRight size={15} className="text-muted shrink-0" />
              </Link>
              {externalLink && (
                <a
                  href={externalLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-surface hover:bg-surface-hover border border-edge text-content font-semibold rounded-xl text-xs transition-all shadow-sm cursor-pointer min-h-[44px]"
                >
                  <span>{t("เปิดดูสื่อจริง (Live)", "Open the live version")}</span>
                  <ExternalLink size={15} className="text-muted shrink-0" />
                </a>
              )}
            </div>
          </div>

          {/* Right Details Panel */}
          <div className="md:col-span-5 p-4 sm:p-6 flex flex-col gap-5 sm:gap-6 md:overflow-y-auto md:max-h-[75vh]">
            <div className="flex flex-col gap-2.5">
              <h2 id="quick-view-title" className="text-lg sm:text-xl md:text-2xl font-bold text-content leading-snug">
                {cleanTitle}
              </h2>

              {textContentHtml && (
                <div
                  className="text-xs sm:text-sm text-muted leading-relaxed space-y-2 prose prose-invert max-w-none border-b border-edge/60 pb-4"
                  dangerouslySetInnerHTML={{ __html: textContentHtml }}
                />
              )}
            </div>

            {normalized.specs.length > 0 && (
              <div className="flex flex-col gap-2.5 text-xs">
                <span className="font-bold text-content flex items-center gap-1.5 uppercase tracking-wider text-xs text-accent">
                  <Sparkles size={14} />
                  <span>{t("ข้อมูลและรายละเอียดเชิงลึก", "Project details")}</span>
                </span>

                <div className="grid grid-cols-1 gap-2 bg-surface/50 p-3.5 sm:p-4 rounded-2xl border border-edge/60">
                  {normalized.specs.map((spec, idx) => {
                    const Icon = SPEC_ICONS[spec.label] || Sparkles;
                    const labelTh = t(SPEC_LABELS_TH[spec.label] || spec.label, spec.label);

                    return (
                      <div key={idx} className="flex items-start justify-between text-muted gap-2 py-0.5">
                        <span className="flex items-center gap-1.5 text-dim shrink-0 font-medium">
                          <Icon size={14} className="text-accent" />
                          <span>{labelTh}:</span>
                        </span>
                        <span className="font-semibold text-content text-right">{spec.value}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
