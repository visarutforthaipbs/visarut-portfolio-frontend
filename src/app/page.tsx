import type { Metadata } from "next";
import HomeClient from "./HomeClient";
import { JsonLd } from "@/components/JsonLd";
import { generatePersonSchema, generateOrganizationSchema, generateWebsiteSchema } from "@/lib/seo";
import { WordPressAPI } from "@/lib/wordpress";
import { localeAlternates } from "@/lib/i18n";
import type { PortfolioItem } from "@/types/portfolio";

export const metadata: Metadata = { alternates: localeAlternates("th", "/") };
export const revalidate = 300;

export default async function HomePage() {
  // Throws if WordPress fails, so the last good page stays up.
  const portfolios: PortfolioItem[] = (await WordPressAPI.getAllPortfolios()).items;
  return (
    <>
      <JsonLd data={generatePersonSchema()} />
      <JsonLd data={generateOrganizationSchema()} />
      <JsonLd data={generateWebsiteSchema()} />
      <HomeClient portfolios={portfolios} />
    </>
  );
}
