"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

/** Entry point to the #PHOTOFORAIR campaign page, which no other page linked to. */
export function PhotoForAirLink() {
  const { t, p } = useLocale();
  return (
    <Link
      href={p("/personal-projects")}
      className="group flex flex-col sm:flex-row overflow-hidden rounded-2xl border border-edge/60 bg-surface/40 hover:bg-surface/90 hover:border-accent/40 transition-[background-color,border-color] duration-200"
    >
      <img
        src="/image/pfa/facebook-thumnail.jpg"
        alt={t("ภาพก่อนและหลังใช้ Preset CNXPM2.5 ที่ดอยสุเทพ เชียงใหม่", "Before and after the CNXPM2.5 preset, at Doi Suthep, Chiang Mai")}
        width={1200}
        height={630}
        loading="lazy"
        className="w-full sm:w-64 aspect-[1200/630] object-cover shrink-0"
      />
      <span className="flex flex-col justify-center gap-1 p-4 sm:px-6 min-w-0">
        <span className="text-lg font-bold text-content group-hover:text-accent transition-colors">
          #PHOTOFORAIR
        </span>
        <span className="text-sm text-muted">{t("เปลี่ยนภาพถ่ายเพื่ออากาศที่เท่ากัน", "Changing photos for equal air")}</span>
        <span className="inline-flex items-center gap-1 pt-1 text-sm font-semibold text-accent">
          {t("ดูโครงการ", "See the project")}
          <ArrowRight size={14} aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}
