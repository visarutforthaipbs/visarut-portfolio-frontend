import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Layout, PageHeader } from "@/components/layout";
import { PORTFOLIO_CATEGORIES, PortfolioCategory, PortfolioItem } from "@/types/portfolio";
import { WordPressAPI } from "@/lib/wordpress";
import { generateSEO, generateHubPageSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { getCategoryCounts } from "@/lib/categoryCounts";
import { MarketplaceGrid } from "@/components/portfolio/MarketplaceGrid";
import { notNull, toEnglishPortfolio } from "@/lib/english";
import { categoryLabel, localePath, translator, type Locale } from "@/lib/i18n";

export function categoryStaticParams() {
  return Object.keys(PORTFOLIO_CATEGORIES).map((category) => ({ category }));
}

const CATEGORY_DESCRIPTIONS: Partial<Record<PortfolioCategory, string>> = {
  photography:
    "ผลงานภาพถ่ายสารคดีและภาพข่าวของวิศรุต แสนคำ ช่างภาพอิสระเชียงใหม่ ให้ประชาธรรม เบนาร์นิวส์ กรีนพีซ และ IOM ในประเด็นชุมชน แรงงาน และสิ่งแวดล้อม",
  website:
    "ผลงานพัฒนาเว็บไซต์และระบบจัดการเนื้อหาให้องค์กรภาคประชาสังคม เช่น สมัชชาคนจน สมาคมแม่น้ำเพื่อชีวิต มูลนิธิศูนย์ข้อมูลชุมชน และ Yangnar Studio โดยวิศรุต แสนคำ",
  videography:
    "ผลงานถ่ายวิดีโอสารคดีและแคมเปญประเด็นสังคม ให้ Plan International ประชาธรรม ประชาไท และมูลนิธิเอ็มเพาเวอร์ เรื่องแรงงานข้ามชาติ ผู้ลี้ภัย และสิ่งแวดล้อม",
  "video-editing":
    "ผลงานตัดต่อวิดีโอสารคดีและพอดแคสต์ เช่น Migrant Mother, Breath Talk และอีสานแล้งในยุคโลกรวน ให้ประชาธรรม ประชาไท และ Plan International โดยวิศรุต แสนคำ",
  producer:
    "ผลงานโปรดิวเซอร์ของวิศรุต แสนคำ ดูแลการผลิตสื่อตั้งแต่ไอเดียถึงชิ้นงาน ทั้งวิดีโอองค์กร แคมเปญ #ส้นสูงส่งเสียง แผนที่ข้อมูลชุมชน และกราฟิกนิทรรศการ",
  writing:
    "งานเขียนสารคดีและข่าวของวิศรุต แสนคำ เผยแพร่กับประชาธรรม เช่น จากมาดริดถึงกรุงเทพ วิถีคนทำเพจ MMO ชาวกัมพูชา และน้ำผุดกลางหมู่บ้านรินหลวง เชียงดาว",
  "graphic-design":
    "ผลงานออกแบบกราฟิกเพื่อการรณรงค์ เช่น โปสเตอร์ให้แอมเนสตี้ แผนที่ทุ่งรับน้ำให้ HaRDstories และกราฟิกการศึกษาเพื่อทุกคน โดยวิศรุต แสนคำ ผู้ผลิตสื่ออิสระ",
  exhibition:
    "ผลงานนิทรรศการและการสื่อสารแคมเปญ เช่น Livable Chiangmai กับสภาลมหายใจเชียงใหม่ และยังฮ่วมใจ๊ : นวัตกรรมวัยยัง กับมูลนิธิโกมลคีมทอง โดยวิศรุต แสนคำ",
  print:
    "ผลงานสิ่งพิมพ์ของวิศรุต แสนคำ ผู้ผลิตสื่ออิสระ เชียงใหม่ เช่น คู่มือนักข่าวพลเมืองเพื่อติดตามโครงการพัฒนา ที่จัดทำร่วมกับประชาธรรม",
  game:
    "เกมที่พัฒนาโดยวิศรุต แสนคำ: Under Two Skies เกมวางแผนเอาตัวรอดว่าด้วยไร่หมุนเวียนและไฟของหมู่บ้านบนดอย ภายใต้การตรวจจับจุดความร้อนจากดาวเทียม",
  app:
    "แอปพลิเคชันที่พัฒนาโดยวิศรุต แสนคำ: บิลง่าย (BillNgai) แอปออกใบเสนอราคา ใบแจ้งหนี้ และใบเสร็จสำหรับฟรีแลนซ์ไทย ข้อมูลอยู่ในเครื่อง ใช้ได้บน Mac และ Windows",
  "live-stream":
    "ผลงานไลฟ์สดของวิศรุต แสนคำ ผู้ผลิตสื่ออิสระ เชียงใหม่ เช่น เชียงใหม่ : การย้ายถิ่นและการอยู่ร่วมกัน ถ่ายทอดสดให้ Burma Concern",
};

const CATEGORY_DESCRIPTIONS_EN: Partial<Record<PortfolioCategory, string>> = {
  photography:
    "Documentary and news photography by Visarut Sankham, a freelance photographer in Chiang Mai, for Prachatham, BenarNews, Greenpeace and IOM, on communities, labour and the environment.",
  website:
    "Websites and content management systems for civil society, including the Assembly of the Poor, Living River Association, Community Resource Centre Foundation and Yangnar Studio.",
  videography:
    "Documentary and campaign video on social issues for Plan International, Prachatham, Prachatai and the Empower Foundation: migrant workers, refugees and the environment.",
  "video-editing":
    "Editing for documentaries and podcasts, including Migrant Mother, Breath Talk and Isan drought in an age of climate breakdown, for Prachatham, Prachatai and Plan International.",
  producer:
    "Production work by Visarut Sankham, from first idea to finished piece: organisational video, the High Heels Speak Up campaign, community data maps and exhibition graphics.",
  writing:
    "Reporting and long-form writing by Visarut Sankham, published with Prachatham: From Madrid to Bangkok, the Cambodian MMO page runner, and the groundwater flood at Rin Luang.",
  "graphic-design":
    "Graphic design for campaigns: posters for Amnesty International, a map of floodwater retention fields for HaRDstories, and graphics for Education for all.",
  exhibition:
    "Exhibitions and campaign communication, including Livable Chiangmai with the Chiang Mai Breath Council and Yang Huam Jai with the Komol Keemthong Foundation.",
  print:
    "Print work by Visarut Sankham, independent media producer in Chiang Mai, including a citizen journalist's handbook on tracking development projects, made with Prachatham.",
  game:
    "Games by Visarut Sankham: Under Two Skies, a survival strategy game about rotational farming and fire in a hill village, under the eye of a heat-sensing satellite.",
  app:
    "Apps by Visarut Sankham: BillNgai, for quotations, invoices and receipts for Thai freelancers. Data stays on the user's machine. Runs on Mac and Windows.",
  "live-stream":
    "Live streaming by Visarut Sankham, independent media producer in Chiang Mai, including Chiang Mai: migration and living together, broadcast for Burma Concern.",
};

function categoryDescription(category: PortfolioCategory, name: string, locale: Locale): string {
  if (locale === "en")
    return (
      CATEGORY_DESCRIPTIONS_EN[category] ??
      `${name} by Visarut Sankham, independent media producer in Chiang Mai, Thailand.`
    );
  return (
    CATEGORY_DESCRIPTIONS[category] ??
    `หมวด${name}ในคลังผลงานของวิศรุต แสนคำ ผู้ผลิตสื่ออิสระ เชียงใหม่ ทั้งภาพถ่าย วิดีโอ เว็บไซต์ และงานเขียนเพื่อประเด็นสังคม`
  );
}

export async function categoryMetadata(category: string, locale: Locale): Promise<Metadata> {
  const t = translator(locale);

  if (!category || !(category in PORTFOLIO_CATEGORIES)) {
    return { title: t("ไม่พบหมวดหมู่", "Category not found") };
  }

  const categoryName = categoryLabel(category, locale);
  const meta = generateSEO({
    title: t(`ผลงานหมวด${categoryName}`, `${categoryName}: selected work`),
    description: categoryDescription(category as PortfolioCategory, categoryName, locale),
    url: `/portfolio/category/${category}`,
    locale,
  });
  // UX-012: an empty category is a thin page — keep it out of the index until it has work.
  const counts = await getCategoryCounts();
  if (counts && (counts[category] ?? 0) === 0) {
    return { ...meta, robots: { index: false, follow: true } };
  }
  return meta;
}

export async function CategoryView({ category, locale }: { category: string; locale: Locale }) {
  const t = translator(locale);

  // Validate category
  if (!category || !(category in PORTFOLIO_CATEGORIES)) {
    notFound();
  }

  const typedCategory = category as PortfolioCategory;
  const categoryName = categoryLabel(typedCategory, locale);

  let portfolios: PortfolioItem[] = [];
  try {
    const response = await WordPressAPI.getPortfolios({
      categories: typedCategory,
      per_page: 100,
    });
    portfolios = locale === "en" ? response.items.map(toEnglishPortfolio).filter(notNull) : response.items;
  } catch (err) {
    console.error("Error loading category portfolios:", err);
  }

  return (
    <Layout>
      <JsonLd
        data={generateHubPageSchema({
          type: "CollectionPage",
          path: `/portfolio/category/${typedCategory}`,
          name: t(`ผลงานหมวด${categoryName}`, `${categoryName}: selected work`),
          description: categoryDescription(typedCategory, categoryName, locale),
          crumbs: [{ name: t("คลังผลงาน", "Work"), path: "/portfolio" }],
          locale,
        })}
      />
      <PageHeader
        title={categoryName}
        lead={t(`${portfolios.length} ผลงาน`, `${portfolios.length} ${portfolios.length === 1 ? "project" : "projects"}`)}
        breadcrumb={
          <nav aria-label={t("เส้นทางหน้า", "Breadcrumb")} className="flex items-center gap-1 text-sm text-dim">
            <Link
              href={localePath(locale, "/portfolio")}
              className="inline-flex items-center min-h-[44px] px-1.5 -ml-1.5 rounded-md hover:text-content hover:bg-surface transition-colors duration-150"
            >
              {t("คลังผลงาน", "Work")}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="px-1.5 text-content">{categoryName}</span>
          </nav>
        }
      />
      <section aria-label={t("รายการผลงาน", "Projects")} className="max-w-6xl w-full mx-auto px-5 md:px-6 pb-16 md:pb-24">
        <h2 className="sr-only">{t("รายการผลงาน", "Projects")}</h2>
        <MarketplaceGrid items={portfolios} viewMode="grid" />
      </section>
    </Layout>
  );
}
