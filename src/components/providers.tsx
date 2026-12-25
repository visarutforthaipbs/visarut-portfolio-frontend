"use client";

import { useEffect } from "react";
import { useLocale } from "@/hooks/useLocale";

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  const { locale } = useLocale();
  // Keep <html lang> right when switching language without a full page load.
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return <>{children}</>;
}
