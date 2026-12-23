"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { navigation } from "@/lib/config";

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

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
          <Link href="/" className="inline-flex items-center gap-2 min-h-[44px] min-w-[44px] -ml-1 px-1 rounded-lg" aria-label="หน้าแรก">
            <img
              src="/logo/logo-1.svg"
              alt="วิศรุต แสนคำ"
              className="h-6 w-auto object-contain"
            />
          </Link>

          {/* Desktop Nav */}
          <nav
            aria-label="เมนูหลัก"
            className="hidden md:flex items-center gap-1"
          >
            {navigation.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex items-center min-h-[36px] px-3 rounded-lg text-sm font-medium transition-colors duration-150 ${
                    isActive ? "text-content bg-surface" : "text-dim hover:text-content hover:bg-surface/50"
                  }`}
                >
                  {item.labelTh || item.label}
                </Link>
              );
            })}
          </nav>

          {/* Mobile toggle */}
          <button
            className="block md:hidden text-muted hover:text-content cursor-pointer p-2.5 -mr-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-surface/50 transition-colors"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "ปิดเมนู" : "เปิดเมนู"}
            aria-expanded={isOpen}
            aria-controls="mobile-nav"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile Nav */}
        {isOpen && (
          <nav
            aria-label="เมนูมือถือ"
            id="mobile-nav"
            className="flex flex-col items-start gap-1 pb-4 md:hidden border-t border-edge/40 pt-2"
          >
            {navigation.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setIsOpen(false)}
                  className="w-full"
                >
                  <span
                    className={`flex items-center w-full min-h-[44px] text-base px-3 rounded-lg ${
                      isActive ? "text-content bg-surface font-semibold" : "text-dim"
                    }`}
                  >
                    {item.labelTh || item.label}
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
