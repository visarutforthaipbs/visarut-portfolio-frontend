import type { Metadata } from "next";
import { generateSEO } from "@/lib/seo";
import { siteConfig } from "@/lib/config";
import { JsonLd } from "@/components/JsonLd";
import ContactClient from "@/app/contact/ContactClient";
import { absoluteUrl, type Locale } from "@/lib/i18n";

const EN_DESCRIPTION =
  "Contact Visarut Sankham in Chiang Mai, Thailand, for photography, video, graphic design, websites and creative media.";

export const contactMetadata = (locale: Locale): Metadata => generateSEO({
  title: locale === "en" ? "Contact" : "ติดต่อ / Contact",
  description: locale === "en" ? EN_DESCRIPTION :
    "ติดต่อวิศรุต แสนคำ สำหรับงานถ่ายภาพ วิดีโอ กราฟิกดีไซน์ และสื่อสร้างสรรค์ Contact Visarut Sankham for photography, videography, graphic design, and creative media.",
  url: "/contact",
  locale,
});

const contactJsonLd = (locale: Locale) => ({
  "@context": "https://schema.org",
  "@type": "ContactPage",
  inLanguage: locale,
  name: locale === "en" ? "Contact Visarut Sankham" : "ติดต่อวิศรุต แสนคำ",
  url: absoluteUrl(locale, "/contact"),
  description: locale === "en" ? EN_DESCRIPTION :
    "ติดต่อวิศรุต แสนคำ สำหรับงานถ่ายภาพ วิดีโอ กราฟิกดีไซน์ และสื่อสร้างสรรค์",
  mainEntity: {
    "@type": "Person",
    name: siteConfig.authorTh,
    alternateName: siteConfig.authorEn,
    email: siteConfig.social.email,
    telephone: siteConfig.social.phone,
    url: siteConfig.url,
  },
});

export function ContactView({ locale }: { locale: Locale }) {
  return (
    <>
      <JsonLd data={contactJsonLd(locale)} />
      <ContactClient />
    </>
  );
}
