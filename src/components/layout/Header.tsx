"use client";

import { Globe, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { navigation } from "@/lib/config";
import { useLocale } from "@/hooks/useLocale";
import { switchLocalePath } from "@/lib/i18n";

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { t, p } = useLocale();
  const other = switchLocalePath(pathname);

  // Close mobile menu on Escape key press or route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <header
      role="banner"
      className="sticky top-0 z-30 flex justify-center w-full border-b border-edge bg-canvas/90 backdrop-blur-md"
    >
      <div className="max-w-6xl w-full mx-auto px-5 md:px-6">
        <div className="flex items-center justify-between h-[52px] md:h-[56px]">
          {/* Logo */}
          <Link href={p("/")} className="inline-flex items-center gap-2 min-h-[44px] min-w-[44px] -ml-1 px-1 rounded-lg" aria-label={t("หน้าแรก", "Home")}>
            <img
              src="/logo/logo-1.svg"
              alt={t("วิศรุต แสนคำ", "Visarut Sankham")}
              className="h-6 w-auto object-contain"
            />
          </Link>

          <div className="flex items-center gap-1">
          {/* Desktop Nav */}
          <nav
            aria-label={t("เมนูหลัก", "Main menu")}
            className="hidden md:flex items-center gap-1"
          >
            {navigation.map((item) => {
              const href = p(item.href);
              const isActive =
                item.href === "/"
                  ? pathname === href
                  : pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={item.href}
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex items-center min-h-[36px] px-3 rounded-lg text-sm font-medium transition-colors duration-150 ${
                    isActive ? "text-content bg-surface" : "text-dim hover:text-content hover:bg-surface/50"
                  }`}
                >
                  {t(item.labelTh, item.label)}
                </Link>
              );
            })}
          </nav>

          {/* Same page in the other language */}
          <Link
            href={other.path}
            hrefLang={other.locale}
            lang={other.locale}
            prefetch={false}
            aria-label={t("English version", "ฉบับภาษาไทย")}
            className="group inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-1 md:ml-2 rounded-full"
          >
            {/* The pill is small; the link around it keeps a 44px touch target. */}
            <span className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-edge text-sm font-medium text-content group-hover:bg-surface group-active:scale-[0.98] transition duration-150">
              <Globe size={14} aria-hidden="true" />
              {t("EN", "ไทย")}
            </span>
          </Link>

          {/* Mobile toggle */}
          <button
            className="block md:hidden text-muted hover:text-content cursor-pointer p-2.5 -mr-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-surface/50 transition-colors"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? t("ปิดเมนู", "Close menu") : t("เปิดเมนู", "Open menu")}
            aria-expanded={isOpen}
            aria-controls="mobile-nav"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {isOpen && (
          <nav
            aria-label={t("เมนูมือถือ", "Mobile menu")}
            id="mobile-nav"
            className="flex flex-col items-start gap-1 pb-4 md:hidden border-t border-edge/40 pt-2"
          >
            {navigation.map((item) => {
              const href = p(item.href);
              const isActive =
                item.href === "/"
                  ? pathname === href
                  : pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={item.href}
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setIsOpen(false)}
                  className="w-full"
                >
                  <span
                    className={`flex items-center w-full min-h-[44px] text-base px-3 rounded-lg ${
                      isActive ? "text-content bg-surface font-semibold" : "text-dim"
                    }`}
                  >
                    {t(item.labelTh, item.label)}
                  </span>
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
