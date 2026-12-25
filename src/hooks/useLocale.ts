"use client";

import { usePathname } from "next/navigation";
import { localeFromPath, localePath, translator } from "@/lib/i18n";

/** Language of the current page, taken from the URL so shared components need no extra props. */
export function useLocale() {
  const locale = localeFromPath(usePathname());
  return {
    locale,
    t: translator(locale),
    /** Prefix an internal link for the current language. */
    p: (path: string) => localePath(locale, path),
  };
}
