import type { Metadata } from "next";
import PortfolioClient from "./PortfolioClient";
import { generateSEO, generateHubPageSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { WordPressAPI } from "@/lib/wordpress";
export const revalidate = 300;

const DESCRIPTION =
  "รวมผลงานที่ผ่านมา แสดงความเชี่ยวชาญในการถ่ายภาพ วิดีโอ การพัฒนาเว็บไซต์ และการออกแบบ โดย วิศรุต แสนคำ";

export const metadata: Metadata = generateSEO({
  title: "ผลงาน",
  description: DESCRIPTION,
  url: "/portfolio",
});

export default async function PortfolioPage() {
  const { items, total, totalPages } = await WordPressAPI.getAllPortfolios();

  return (
    <>
      <JsonLd
        data={generateHubPageSchema({
          type: "CollectionPage",
          path: "/portfolio",
          name: "ผลงาน",
          description: DESCRIPTION,
        })}
      />
      <PortfolioClient
        initialPortfolios={items}
        initialTotal={total}
        initialTotalPages={totalPages}
      />
    </>
  );
}
