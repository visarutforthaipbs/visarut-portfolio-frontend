import HomeClient from "@/app/HomeClient";
import { JsonLd } from "@/components/JsonLd";
import { notNull, toEnglishPortfolio } from "@/lib/english";
import { generateOrganizationSchema, generatePersonSchema, generateSEO, generateWebsiteSchema } from "@/lib/seo";
import { WordPressAPI } from "@/lib/wordpress";
import type { PortfolioItem } from "@/types/portfolio";

export const metadata = generateSEO({ url: "/", locale: "en" });
export const revalidate = 300;

export default async function EnglishHomePage() {
  const portfolios: PortfolioItem[] = (await WordPressAPI.getAllPortfolios(undefined, "en")).items.map(toEnglishPortfolio).filter(notNull);
  return (
    <>
      <JsonLd data={generatePersonSchema()} />
      <JsonLd data={generateOrganizationSchema()} />
      <JsonLd data={generateWebsiteSchema()} />
      <HomeClient portfolios={portfolios} />
    </>
  );
}
