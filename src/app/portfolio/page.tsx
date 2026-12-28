import type { Metadata } from "next";
import PortfolioClient from "./PortfolioClient";
import { generateSEO, generateHubPageSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { WordPressAPI } from "@/lib/wordpress";
export const revalidate = 300;

const DESCRIPTION =
  "ผลงานภาพถ่ายสารคดี วิดีโอ เว็บไซต์ และงานออกแบบของ วิศรุต แสนคำ ผู้ผลิตสื่ออิสระในเชียงใหม่ เลือกดูตามประเภทงานหรือองค์กรที่ร่วมงาน";

export const metadata: Metadata = generateSEO({
  title: "ผลงานภาพถ่าย วิดีโอ และเว็บไซต์",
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
