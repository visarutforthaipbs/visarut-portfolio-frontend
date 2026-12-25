import PortfolioClient from "@/app/portfolio/PortfolioClient";
import { JsonLd } from "@/components/JsonLd";
import { notNull, toEnglishPortfolio } from "@/lib/english";
import { generateHubPageSchema, generateSEO } from "@/lib/seo";
import { WordPressAPI } from "@/lib/wordpress";
import type { PortfolioItem } from "@/types/portfolio";

export const revalidate = 300;

const DESCRIPTION =
  "Selected work by Visarut Sankham in photography, video, web development and design, from Chiang Mai, Thailand.";

export const metadata = generateSEO({ title: "Work", description: DESCRIPTION, url: "/portfolio", locale: "en" });

export default async function EnglishPortfolioPage() {
  let items: PortfolioItem[] = [];
  try {
    items = (await WordPressAPI.getAllPortfolios()).items.map(toEnglishPortfolio).filter(notNull);
  } catch (error) {
    console.error("Error fetching portfolios:", error);
  }
  return (
    <>
      <JsonLd
        data={generateHubPageSchema({
          type: "CollectionPage",
          path: "/portfolio",
          name: "Work",
          description: DESCRIPTION,
          locale: "en",
        })}
      />
      <PortfolioClient initialPortfolios={items} initialTotal={items.length} initialTotalPages={1} />
    </>
  );
}
