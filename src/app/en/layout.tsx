import type { Metadata } from "next";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: { default: siteConfig.titleEn, template: `%s | ${siteConfig.titleEn}` },
  description: siteConfig.descriptionEn,
  authors: [{ name: siteConfig.authorEn, url: siteConfig.url }],
  creator: siteConfig.authorEn,
  publisher: siteConfig.authorEn,
};

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <div lang="en">{children}</div>;
}
