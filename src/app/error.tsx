"use client";

import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { useLocale } from "@/hooks/useLocale";
import { reportError } from "@/lib/errorReporting";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t, p } = useLocale();
  useEffect(() => {
    reportError(error, { context: "global-error-boundary", metadata: { digest: error.digest } });
  }, [error]);

  return (
    <main id="main-content" role="alert" className="min-h-screen flex items-center justify-center bg-canvas">
      <div className="max-w-md mx-auto py-16 px-4">
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="text-accent">
            <AlertTriangle size={64} />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-content">
            {t("เกิดข้อผิดพลาด", "Something went wrong")}
          </h1>
          <p className="text-base md:text-lg text-muted">
            {t("ขออภัย เกิดข้อผิดพลาดบางอย่าง กรุณาลองใหม่อีกครั้ง", "Sorry, something went wrong. Please try again.")}
          </p>
          <p className="text-sm text-dim">
            Something went wrong. Please try again.
          </p>
          <div className="flex flex-col gap-3 w-full max-w-xs">
            <button
              onClick={reset}
              className="w-full bg-brand text-on-brand font-semibold hover:bg-signal py-3 rounded-md flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RefreshCw size={18} />
              {t("ลองใหม่อีกครั้ง", "Try again")}
            </button>
            <Link
              href={p("/")}
              className="w-full border border-edge text-muted hover:text-content hover:bg-surface py-3 rounded-md flex items-center justify-center gap-2 transition-colors"
            >
              <Home size={18} />
              {t("กลับหน้าแรก", "Back to home")}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
