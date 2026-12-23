"use client";

import { useState, useEffect, useRef } from "react";
import {
  Camera,
  Video,
  Film,
  Code,
  Palette,
  Briefcase,
  Megaphone,
  Printer,
  Sparkles,
  Building2,
  Tag,
  CheckCircle2,
  X,
  Layers,
  Mail,
  Phone,
  ChevronDown,
  ChevronUp,
  Award,
  Send,
  Radio,
  GraduationCap,
  FileSearch,
  PenTool,
  Gamepad2,
  AppWindow,
} from "lucide-react";
import { PORTFOLIO_CATEGORIES } from "@/types/portfolio";
import { workExperience, awards } from "@/constants/data";

interface MarketplaceSidebarProps {
  selectedCategory: string;
  onCategorySelect: (category: string) => void;
  selectedOrg?: string;
  onOrgSelect: (org: string) => void;
  categoryCounts?: Record<string, number>;
  orgCounts?: Record<string, number>;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
  onOpenContactModal?: () => void;
  /** Extra controls shown at the top of the phone drawer (sort, view). */
  mobileControls?: React.ReactNode;
}

const CATEGORY_ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  photography: Camera,
  videography: Video,
  "video-editing": Film,
  website: Code,
  "graphic-design": Palette,
  print: Printer,
  exhibition: Building2,
  campaign: Megaphone,
  producer: Layers,
  "live-stream": Radio,
  training: GraduationCap,
  research: FileSearch,
  writing: PenTool,
  game: Gamepad2,
  app: AppWindow,
};

export const ORGANIZATIONS = [
  { id: "all", label: "ทุกองค์กร / โครงการ" },
  { id: "thai-pbs", label: "ไทยพีบีเอส (Thai PBS)" },
  { id: "greenpeace", label: "กรีนพีซ (Greenpeace)" },
  { id: "realframe", label: "Realframe" },
  { id: "lanna", label: "โครงการล้านนา (Lanna Project)" },
  { id: "nation", label: "หนังสือพิมพ์เดอะเนชั่น (The Nation)" },
  { id: "ngo", label: "ภาคประชาสังคม / มูลนิธิ (NGOs)" },
];

export function MarketplaceSidebar({
  selectedCategory,
  onCategorySelect,
  selectedOrg = "all",
  onOrgSelect,
  categoryCounts = {},
  orgCounts = {},
  isOpenMobile = false,
  onCloseMobile,
  onOpenContactModal,
  mobileControls,
}: MarketplaceSidebarProps) {
  const [showExperience, setShowExperience] = useState(false);
  const [showAwards, setShowAwards] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeMobileRef = useRef(onCloseMobile);
  closeMobileRef.current = onCloseMobile;

  const categoriesList = [
    { key: "all", label: "ผลงานทั้งหมด", icon: Sparkles },
    ...Object.entries(PORTFOLIO_CATEGORIES).map(([key, label]) => ({
      key,
      label,
      icon: CATEGORY_ICONS[key] || Tag,
    })),
  ];

  const sidebarContent = (
    <div className="flex flex-col gap-5 w-full">
      {/* ── 1. PRODUCER CARD ── */}
      <div className="p-4 bg-surface/80 rounded-2xl border border-edge/80 flex flex-col gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-accent/40 bg-surface shrink-0">
            <img
              src="https://api.sankham.cv/wp-content/uploads/2025/08/visarut-profile-300x289.jpg"
              alt="วิศรุต แสนคำ"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/placeholder-image.svg";
              }}
            />
          </div>
          <div>
            <h3 className="text-sm font-bold text-content leading-tight">วิศรุต แสนคำ</h3>
            <span className="text-sm text-accent font-semibold">ผู้ผลิตสื่ออิสระ</span>
          </div>
        </div>

        {/* Contact buttons */}
        <div className="flex items-center gap-2">
          <a
            href="mailto:visarut298@gmail.com"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 bg-canvas hover:bg-surface border border-edge rounded-xl text-sm font-semibold text-content transition-colors min-h-[38px]"
          >
            <Mail size={13} className="text-accent" />
            <span>อีเมล</span>
          </a>
          <a
            href="tel:+66627283058"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 bg-canvas hover:bg-surface border border-edge rounded-xl text-sm font-semibold text-content transition-colors min-h-[38px]"
          >
            <Phone size={13} className="text-accent" />
            <span>โทรศัพท์</span>
          </a>
        </div>

        {/* Trigger Contact Modal */}
        {onOpenContactModal && (
          <button
            onClick={() => { onCloseMobile?.(); onOpenContactModal(); }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 bg-content text-canvas font-semibold rounded-full text-sm hover:opacity-85 active:scale-[0.98] transition-[opacity,transform] cursor-pointer min-h-[40px]"
          >
            <Send size={13} className="text-accent" />
            <span>ส่งข้อความติดต่องาน</span>
          </button>
        )}
      </div>

      {/* ── 2. CATEGORY NAVIGATION ── */}
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-bold text-dim px-2">
          หมวดหมู่ผลงาน
        </span>

        {categoriesList.map((cat) => {
          const Icon = cat.icon;
          const isSelected = selectedCategory === cat.key;
          const count = categoryCounts[cat.key];

          return (
            <button
              key={cat.key}
              onClick={() => {
                onCategorySelect(cat.key);
                if (onCloseMobile) onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                isSelected
                  ? "bg-brand/15 text-accent font-semibold border border-accent/30 shadow-2xs"
                  : "text-muted hover:text-content hover:bg-surface"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon size={16} className={isSelected ? "text-accent" : "text-dim"} />
                <span>{cat.label}</span>
              </span>
              {count !== undefined && (
                <span
                  className={`text-sm px-2 py-0.5 rounded-full ${
                    isSelected ? "bg-brand text-on-brand font-bold" : "bg-surface text-dim font-medium"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── 3. ORGANIZATION FILTER (FUZZY MATCHED) ── */}
      <div className="flex flex-col gap-2 pt-3 border-t border-edge/60">
        <span className="text-sm font-bold text-dim px-2 flex items-center gap-1.5">
          <Building2 size={13} />
          <span>องค์กร / โครงการ</span>
        </span>
        <div className="flex flex-col gap-1">
          {ORGANIZATIONS.map((org) => {
            const isSelected = selectedOrg === org.id;
            const count = orgCounts[org.id];

            return (
              <button
                key={org.id}
                onClick={() => {
                  onOrgSelect(org.id);
                  if (onCloseMobile) onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-surface text-content font-semibold border border-edge/80 shadow-2xs"
                    : "text-muted hover:text-content hover:bg-surface/50"
                }`}
              >
                <span>{org.label}</span>
                <div className="flex items-center gap-1.5">
                  {count !== undefined && count > 0 && (
                    <span className="text-sm px-1.5 py-0.5 rounded-full bg-surface text-dim">
                      {count}
                    </span>
                  )}
                  {isSelected && <CheckCircle2 size={14} className="text-accent shrink-0" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── 4. WORK EXPERIENCE COLLAPSIBLE ── */}
      <div className="flex flex-col gap-2 pt-3 border-t border-edge/60">
        <button
          onClick={() => setShowExperience(!showExperience)}
          className="w-full flex items-center justify-between px-2 min-h-[36px] rounded-lg text-sm font-bold text-dim cursor-pointer hover:text-content hover:bg-surface transition-colors"
          aria-expanded={showExperience}
        >
          <span className="flex items-center gap-1.5">
            <Briefcase size={13} />
            <span>ประวัติการทำงาน</span>
          </span>
          {showExperience ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>

        {showExperience && (
          <div className="flex flex-col gap-2 pt-1 pl-1">
            {workExperience.map((job, idx) => (
              <div key={idx} className="p-2.5 bg-surface/40 rounded-xl border border-edge/40 text-sm">
                <div className="flex items-center justify-between font-semibold text-content">
                  <span>{job.company}</span>
                  <span className="text-sm text-accent">{job.year}</span>
                </div>
                <div className="text-sm text-dim">{job.position}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── 5. AWARDS COLLAPSIBLE ── */}
      <div className="flex flex-col gap-2 pt-3 border-t border-edge/60">
        <button
          onClick={() => setShowAwards(!showAwards)}
          className="w-full flex items-center justify-between px-2 min-h-[36px] rounded-lg text-sm font-bold text-dim cursor-pointer hover:text-content hover:bg-surface transition-colors"
          aria-expanded={showAwards}
        >
          <span className="flex items-center gap-1.5">
            <Award size={13} />
            <span>รางวัล</span>
          </span>
          {showAwards ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>

        {showAwards && (
          <div className="flex flex-col gap-2 pt-1 pl-1">
            {awards.map((award, idx) => (
              <div key={idx} className="p-2.5 bg-surface/40 rounded-xl border border-edge/40 text-sm">
                <div className="font-semibold text-content">{award.title}</div>
                <div className="text-sm text-dim">{award.organization} ({award.year})</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  useEffect(() => {
    if (!isOpenMobile) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const drawer = drawerRef.current;
    const getFocusable = () => Array.from(drawer?.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, [tabindex="0"]') || []).filter(el => !el.hasAttribute("disabled") && el.getClientRects().length > 0);
    getFocusable()[0]?.focus();
    const inertElements: Array<{ element: HTMLElement; inert: boolean }> = [];
    let branch: HTMLElement | null = drawer;
    while (branch?.parentElement) {
      for (const sibling of Array.from(branch.parentElement.children)) {
        if (sibling instanceof HTMLElement && sibling !== branch) {
          inertElements.push({ element: sibling, inert: sibling.inert });
          sibling.inert = true;
        }
      }
      branch = branch.parentElement;
      if (branch === document.body) break;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMobileRef.current?.();
      if (e.key === "Tab") {
        const elements = getFocusable();
        const first = elements[0];
        const last = elements[elements.length - 1];
        if (!first) { e.preventDefault(); return; }
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      inertElements.forEach(({ element, inert }) => { element.inert = inert; });
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [isOpenMobile]);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 bg-surface/40 p-4 rounded-2xl border border-edge/60 sticky top-20 self-start max-h-[calc(100dvh-6rem)] overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isOpenMobile && (
        <div
          ref={drawerRef}
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="ตัวกรองและข้อมูล"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative ml-auto w-4/5 max-w-xs bg-canvas border-l border-edge p-5 h-full overflow-y-auto shadow-2xl z-10">
            <div className="flex items-center justify-between pb-3 border-b border-edge/60 mb-4">
              <span className="text-sm font-bold text-content">ตัวกรอง &amp; ข้อมูล</span>
              <button
                onClick={onCloseMobile}
                className="p-1.5 text-dim hover:text-content min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
                aria-label="ปิดตัวกรอง"
              >
                <X size={18} />
              </button>
            </div>
            {mobileControls && <div className="sm:hidden flex items-center justify-between gap-2 mb-5">{mobileControls}</div>}
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
