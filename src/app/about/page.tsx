import type { Metadata } from "next";
import AboutClient from "./AboutClient";
import { generateSEO, generateHubPageSchema, generatePersonSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

const DESCRIPTION =
  "ประวัติและประสบการณ์การทำงานของ วิศรุต แสนคำ ผู้ผลิตสื่อ ช่างภาพ และนักพัฒนาเว็บไซต์";

export const metadata: Metadata = generateSEO({
  title: "เกี่ยวกับ",
  description: DESCRIPTION,
  url: "/about",
});

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={generateHubPageSchema({
          type: "AboutPage",
          path: "/about",
          name: "เกี่ยวกับ",
          description: DESCRIPTION,
          mainEntity: generatePersonSchema(),
        })}
      />
      <AboutClient />
    </>
  );
}
