import type { Metadata } from "next";
import AboutClient from "@/app/about/AboutClient";
import { translator, type Locale } from "@/lib/i18n";
import { generateSEO, generateHubPageSchema, generatePersonSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

const TITLE = ["เกี่ยวกับ", "About"] as const;
const DESCRIPTION = [
  "ประวัติและประสบการณ์การทำงานของ วิศรุต แสนคำ ผู้ผลิตสื่อ ช่างภาพ และนักพัฒนาเว็บไซต์",
  "The background and work experience of Visarut Sankham, media producer, photographer and web developer in Chiang Mai, Thailand.",
] as const;

export const aboutMetadata = (locale: Locale): Metadata =>
  generateSEO({ title: translator(locale)(...TITLE), description: translator(locale)(...DESCRIPTION), url: "/about", locale });

export function AboutView({ locale }: { locale: Locale }) {
  const t = translator(locale);
  return (
    <>
      <JsonLd
        data={generateHubPageSchema({
          type: "AboutPage",
          path: "/about",
          name: t(...TITLE),
          description: t(...DESCRIPTION),
          locale,
          mainEntity: generatePersonSchema(),
        })}
      />
      <AboutClient locale={locale} />
    </>
  );
}
