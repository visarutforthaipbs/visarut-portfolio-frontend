import localFont from "next/font/local";

/**
 * Noto Sans Thai (SIL OFL 1.1). Without it each device picks its own Thai font:
 * iPhones showed Apple's looped one. The file holds only Thai glyphs and spaces, so
 * Latin and digits fall through to the system font. Keep adjustFontFallback off:
 * the generated Arial fallback would take over Latin text.
 */
export const notoSansThai = localFont({
  src: "./noto-sans-thai-400-700.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-noto-thai",
  adjustFontFallback: false,
});
