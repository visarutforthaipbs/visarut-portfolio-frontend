"use client";

import { Layout } from "@/components/layout";
import dynamic from "next/dynamic";
import { useEffect } from "react";
import { JsonLd } from "@/components/JsonLd";
import { siteConfig } from "@/lib/config";
import { useLocale } from "@/hooks/useLocale";

// Dynamically import ReactCompareImage to avoid SSR issues
const ReactCompareImage = dynamic(() => import("react-compare-image"), {
  ssr: false,
});

// CTA Button Component
const CTAButton = () => {
  const { t } = useLocale();
  return (
  <a
    href="https://docs.google.com/forms/d/e/1FAIpQLSdxdTy2w99szZgmk6yvfiVkE4PZSv6N7-ofgFX8n3AZ3C5VlA/viewform"
    target="_blank"
    rel="noopener noreferrer"
    className="inline-block bg-brand text-on-brand hover:bg-signal hover:-translate-y-0.5 hover:shadow-lg active:bg-signal active:translate-y-0 transition-all duration-200 px-8 py-3 text-base md:text-lg font-semibold rounded-full focus:outline-none focus:ring-2 focus:ring-accent"
  >
    {t("โหลด Preset ได้ที่นี่", "Get the preset here")}
  </a>
  );
};

export default function PhotoForAirClient() {
  const { locale, t } = useLocale();
  useEffect(() => {
    // Scroll to top when page loads
    window.scrollTo(0, 0);
  }, []);

  // Structured Data for Social Campaign
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: t("#PHOTOFORAIR - เปลี่ยนภาพเพื่ออากาศที่เท่ากัน", "#PHOTOFORAIR: changing photos for equal air"),
    description:
      t("แคมเปญสังคมที่ใช้ Photography Preset เพื่อระดมทุนซื้อหน้ากาก N95 แจกจ่ายให้แรงงานข้ามชาติในเชียงใหม่ ช่วยลดความเหลื่อมล้ำในการเข้าถึงอากาศบริสุทธิ์", "A social campaign that uses a photography preset to raise money for N95 masks for migrant workers in Chiang Mai, to reduce inequality in access to clean air"),
    creator: {
      "@type": "Person",
      name: "Visarut Sankham",
      url: siteConfig.url,
    },
    datePublished: "2021-02-01",
    inLanguage: t("th-TH", "en"),
    about: {
      "@type": "Thing",
      name: t("วิกฤตฝุ่นควัน PM2.5 ในเชียงใหม่", "The PM2.5 haze crisis in Chiang Mai"),
    },
    keywords:
      t("PHOTOFORAIR, CNXPM2.5, ฝุ่นควัน, PM2.5, เชียงใหม่, แคมเปญสังคม, แรงงานข้ามชาติ, หน้ากาก N95", "PHOTOFORAIR, CNXPM2.5, haze, PM2.5, Chiang Mai, social campaign, migrant workers, N95 masks"),
    image: {
      "@type": "ImageObject",
      url: `${siteConfig.url}/image/pfa/x2-1-2.jpg`,
      width: 1200,
      height: 630,
    },
  };

  return (
    <Layout>
      <JsonLd data={structuredData} />

      {/* Hero Section with Background Image */}
      <section
        role="region"
        aria-label="#PHOTOFORAIR"
        className="relative w-full min-h-[45vh] md:min-h-[70vh] flex overflow-hidden"
      >
        {/* Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-bottom bg-no-repeat after:content-[''] after:absolute after:inset-0 after:bg-black/50"
          style={{ backgroundImage: "url('/image/pfa/x2-1-2.jpg')" }}
        />

        {/* Hero Content */}
        <div className="w-full relative z-[1] flex items-center justify-center px-5 md:px-6 py-10 md:py-16">
          <div className="flex flex-col gap-4 items-center w-full max-w-[1200px]">
            <div className="flex items-center gap-3 justify-center">
              <span className="bg-surface text-content px-4 py-2 rounded-full text-base">
                Social Campaign
              </span>
              <span className="bg-surface-hover text-content px-4 py-2 rounded-full text-base">
                Photography
              </span>
            </div>
            <h1 className="text-[1.75rem] md:text-[2.5rem] font-bold text-white text-center" style={{ textShadow: "0 2px 10px rgba(0,0,0,0.3)" }}>
              #PHOTOFORAIR
            </h1>
            <p className="text-xl md:text-2xl text-white text-center" style={{ textShadow: "0 2px 8px rgba(0,0,0,0.3)" }}>
              {t("เปลี่ยนภาพถ่ายเพื่ออากาศที่เท่ากัน", "Changing photos for equal air")}
            </p>
            {/* Campaign Stats */}
            <div className="grid grid-cols-2 gap-3 md:gap-6 w-full max-w-2xl">
              <div className="bg-surface p-4 md:p-6 rounded-lg border border-edge shadow-sm">
                <div className="flex flex-col gap-2 items-center">
                  <span className="text-sm text-dim thai-text">{t("จำนวนเงินที่ได้แล้ว", "Raised so far")}</span>
                  <p className="text-xl md:text-3xl text-content font-bold">{t("13,016 บาท", "13,016 baht")}</p>
                </div>
              </div>
              <div className="bg-surface p-4 md:p-6 rounded-lg border border-edge shadow-sm">
                <div className="flex flex-col gap-2 items-center">
                  <span className="text-sm text-dim thai-text">{t("จำนวนหน้ากาก N95", "N95 masks")}</span>
                  <p className="text-xl md:text-3xl text-content font-bold">{t("591 ชิ้น", "591")}</p>
                </div>
              </div>
            </div>

            {/* CTA Button in Hero */}
            <CTAButton />
          </div>
        </div>
      </section>

      <hr className="border-edge" />

      {/* Why We Do This - Rationale */}
      <section
        role="region"
        aria-label={t("ที่มาของแคมเปญ", "Why this campaign")}
        className="flex flex-col gap-6 items-start w-full max-w-3xl mx-auto px-5 md:px-6"
      >
        <h2 className="text-2xl md:text-3xl font-bold text-content text-center w-full pt-12 md:pt-20">
          {t("แม้แต่อากาศหายใจของเรายังไม่เท่ากัน", "Even the air we breathe is not equal")}
        </h2>

        <p className="text-base md:text-lg text-muted leading-[1.8] text-left">
          {t("ปัญหาฝุ่นควัน PM2.5 ในเชียงใหม่วิกฤตจนทำให้มีผู้เสียชีวิตจากการดับไฟป่า 5 คนในปีที่แล้ว และส่งผลกระทบโดยตรงต่อสุขภาพส่วนตัวของผู้เขียนจนเลือดกำเดาไหลขณะหาข้อมูลเรื่องนี้ การอยู่ในเชียงใหม่ 1 เดือน ในช่วงวิกฤตฝุ่นควัน เปรียบได้กับการสูบบุหรี่ 120 มวน หรือทำให้ชีวิตสั้นลงประมาณ 1 วันต่อเดือน", "PM2.5 haze in Chiang Mai reached the point where five people died fighting wildfires last year. It has affected my own health directly: my nose bled while I was researching this. Spending one month in Chiang Mai during the haze crisis is comparable to smoking 120 cigarettes, or to shortening your life by about one day per month.")}
        </p>

        <p className="text-base md:text-lg text-muted leading-[1.8] text-left">
          {t("หลายคนต้องใช้ชีวิตกว่า 3 เดือนภายใต้หมอกควันพิษตลอด 24 ชั่วโมง การป้องกันตัวด้วยเครื่องฟอกอากาศ (ราคาเริ่มต้นกว่า 3,000 บาท) และหน้ากาก N95 ได้กลายเป็น “ของหรูหรา” สำหรับคนจำนวนมาก โดยเฉพาะกลุ่มคนจนและแรงงานข้ามชาติที่มีรายได้จำกัดและไม่สามารถเข้าถึงอุปกรณ์เหล่านี้ได้ ทั้งที่ตามสถิติมีคนอย่างน้อยกว่า 100,000 คนในเชียงใหม่ที่ต้องการอากาศบริสุทธิ์", "Many people have to live under toxic haze 24 hours a day for more than three months. Protecting yourself with an air purifier (from more than 3,000 baht) and N95 masks has become a “luxury” for many, especially poor people and migrant workers, whose incomes are limited and who cannot get this equipment. Yet by the statistics, at least 100,000 people in Chiang Mai need clean air.")}
        </p>

        <p className="text-base md:text-lg text-muted leading-[1.8] text-left">
          {t("กลุ่มแรงงานข้ามชาติที่ทำงานเสี่ยงอยู่แล้ว มองว่าฝุ่นควัน PM2.5 เป็นเพียงปัญหาเล็กน้อยเมื่อเทียบกับปัญหาหลักด้านรายได้และความมั่นคง แต่ทำได้เพียงใช้หน้ากากอนามัยราคาถูก เพราะหน้ากาก N95 ราคาสูงเกินกำลังซื้อ ส่งผลให้แม้จะเผชิญวิกฤตเดียวกัน แต่ได้รับผลกระทบไม่เท่ากัน", "Migrant workers, who already do risky jobs, see PM2.5 haze as a small problem next to their main worries about income and security. All they can do is wear cheap surgical masks, because N95 masks cost more than they can afford. So although we face the same crisis, it does not affect us equally.")}
        </p>

        <div className="bg-surface p-4 md:p-6 rounded-lg border-l-[6px] border-accent w-full">
          <p className="text-base md:text-xl text-content leading-[1.8] font-semibold text-left">
            {t("ผมเชื่อว่า “เราไม่ควรที่จะต้องจ่ายเพื่อหายใจ” อากาศบริสุทธิ์ควรเป็นสิทธิ์ที่ทุกคนเข้าถึงได้เท่าเทียมกัน ในระหว่างที่รอการแก้ไขปัญหาฝุ่นควันอย่างยั่งยืน จึงต้องการลดความเหลื่อมล้ำนี้ผ่านแคมเปญระดมทุนจากการขาย Preset รูปถ่าย “CNXPM2.5” เพื่อนำเงินไปซื้อหน้ากาก N95 แจกจ่ายให้แรงงานข้ามชาติในเชียงใหม่ เพื่อให้ทุกคนได้หายใจในอากาศบริสุทธิ์ที่เท่าเทียมกันมากขึ้น", "I believe that “we should not have to pay to breathe”. Clean air should be a right that everyone has equally. While we wait for a lasting solution to the haze, I want to reduce this inequality with a fundraising campaign: selling the “CNXPM2.5” photo preset and using the money to buy N95 masks for migrant workers in Chiang Mai, so that everyone can breathe clean air a little more equally.")}
          </p>
        </div>

        {/* CTA Button after Rationale */}
        <div className="flex justify-center w-full mt-8">
          <CTAButton />
        </div>
      </section>

      <div className="flex justify-center w-full pt-12 md:pt-16">
        <hr className="border-edge w-[60%] max-w-[600px]" />
      </div>

      {/* Collaboration Section */}
      <section
        role="region"
        aria-label={t("ความร่วมมือ", "Collaboration")}
        className="flex flex-col gap-6 items-start w-full max-w-3xl mx-auto px-5 md:px-6 py-12 md:py-16"
      >
        <h2 className="text-2xl md:text-3xl font-bold text-content text-center w-full">
          {t("ความร่วมมือ", "Collaboration")}
        </h2>

        <div className="bg-surface p-4 sm:p-6 md:p-8 rounded-xl border border-edge w-full">
          <div className="flex flex-col gap-4 items-start">
            <div className="w-full">
              <h3 className="text-lg md:text-xl font-semibold text-content mb-2">
                {t("ร่วมมือกับ ตี่ต่าง", "Working with Titang")}
              </h3>
              <p className="text-base md:text-lg text-muted leading-[1.8] mb-4">
                {locale === "en" ? (
                  <>
                    This campaign is run together with <strong>Titang</strong>, who works closely with migrant worker communities in Chiang Mai. Titang helps collect the money from preset sales and gives the N95 masks directly to migrant workers, to make sure the help really reaches those who need it.
                  </>
                ) : (
                  <>
                แคมเปญนี้ดำเนินการร่วมกับ <strong>ตี่ต่าง</strong>
                ผู้ที่ทำงานใกล้ชิดกับชุมชนแรงงานข้ามชาติในเชียงใหม่
                โดยตี่ต่างเป็นผู้ช่วยจัดเก็บเงินที่ได้จากการขาย preset
                และดำเนินการแจกจ่ายหน้ากาก N95 ให้กับแรงงานข้ามชาติโดยตรง
                เพื่อให้มั่นใจว่าความช่วยเหลือไปถึงผู้ที่ต้องการอย่างแท้จริง
                  </>
                )}
              </p>
              <a
                href="https://www.facebook.com/profile.php?id=100068235085612"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-brand text-on-brand hover:bg-signal hover:-translate-y-px transition-all duration-200 px-4 py-2 text-sm md:text-base rounded-md w-full sm:w-auto justify-center"
              >
                <span className="text-base md:text-lg"></span>
                <span>{t("ดูโปรไฟล์ Facebook ของตี่ต่าง", "See Titang's Facebook profile")}</span>
              </a>
            </div>

            <div className="bg-canvas p-4 rounded-md border-l-4 border-accent w-full">
              <p className="text-sm text-dim leading-[1.7] italic">
                {t("การทำงานร่วมกับคนในพื้นที่ช่วยให้เราเข้าถึงและเข้าใจความต้องการของชุมชนได้อย่างแท้จริง และทำให้มั่นใจได้ว่าความช่วยเหลือไปถึงมือของผู้ที่ต้องการจริง ๆ", "Working with local people helps us reach communities and understand what they really need, and makes sure the help gets into the hands of those who need it.")}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="flex justify-center w-full pb-8 md:pb-12">
        <hr className="border-edge w-[60%] max-w-[600px]" />
      </div>

      {/* Media Coverage Section */}
      <section
        role="region"
        aria-label={t("ข่าวและการรายงาน", "News and coverage")}
        className="flex flex-col gap-6 items-start w-full max-w-4xl mx-auto px-5 md:px-6 py-12 md:py-16"
      >
        <div className="flex flex-col gap-3 w-full text-center px-2 md:px-0">
          <h2 className="text-2xl md:text-3xl font-bold text-content">
            {t("ข่าวและการรายงาน", "News and coverage")}
          </h2>
          <p className="text-base md:text-lg text-dim">
            {t("แคมเปญนี้ได้เริ่มต้นตั้งแต่ปี 2564 และได้รับความสนใจจากสื่อหลายแห่ง", "The campaign began in 2021 and has had attention from several media outlets")}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 w-full mt-6">
          {/* Prachatai */}
          <a
            href="https://prachatai.com/journal/2021/02/91510"
            target="_blank"
            rel="noopener noreferrer"
            className="block"
          >
            <div className="bg-surface p-5 md:p-6 rounded-lg border border-edge h-full transition-all duration-200 md:hover:-translate-y-1 hover:bg-surface-hover hover:border-accent">
              <div className="flex flex-col gap-3 items-start">
                <span className="bg-brand-dim text-accent-on-tint px-3 py-1 rounded-full text-xs">
                  {t("ข่าว", "News")}
                </span>
                <h3 className="text-lg md:text-xl font-semibold text-content leading-[1.4]">
                  Prachatai
                </h3>
                <p className="text-sm text-dim leading-relaxed">
                  {t("รายงานข่าวเกี่ยวกับแคมเปญ #PHOTOFORAIR และการช่วยเหลือแรงงานข้ามชาติ", "A news report on the #PHOTOFORAIR campaign and its help for migrant workers")}
                </p>
                <span className="text-xs text-dim thai-text">
                  {t("กุมภาพันธ์ 2564", "February 2021")}
                </span>
              </div>
            </div>
          </a>

          {/* Urban Creature */}
          <a
            href="https://urbancreature.co/whatsup-cnxpm25/"
            target="_blank"
            rel="noopener noreferrer"
            className="block"
          >
            <div className="bg-surface p-5 md:p-6 rounded-lg border border-edge h-full transition-all duration-200 md:hover:-translate-y-1 hover:bg-surface-hover hover:border-accent">
              <div className="flex flex-col gap-3 items-start">
                <span className="bg-brand-dim text-accent-on-tint px-3 py-1 rounded-full text-xs">
                  {t("บทความ", "Article")}
                </span>
                <h3 className="text-lg md:text-xl font-semibold text-content leading-[1.4]">
                  Urban Creature
                </h3>
                <p className="text-sm text-dim leading-relaxed">
                  {t("What's Up #CNXPM2.5 - บทความเจาะลึกเกี่ยวกับแคมเปญและปัญหาฝุ่นควันในเชียงใหม่", "What's Up #CNXPM2.5: an in-depth article on the campaign and the haze problem in Chiang Mai")}
                </p>
              </div>
            </div>
          </a>
        </div>

        <div className="bg-surface p-6 rounded-lg w-full mt-6">
          <p className="text-sm md:text-base text-muted leading-[1.8] text-center">
            {t("แคมเปญ #PHOTOFORAIR ดำเนินการมาตั้งแต่ปี 2564 จนถึงปัจจุบัน และได้รับการตอบรับที่ดีจากสังคม ช่วยให้เราสามารถแจกจ่ายหน้ากาก N95 ให้กับแรงงานข้ามชาติในเชียงใหม่ได้อย่างต่อเนื่อง", "The #PHOTOFORAIR campaign has run from 2021 to the present and has been well received. That has let us keep giving out N95 masks to migrant workers in Chiang Mai.")}
          </p>
        </div>
      </section>

      <div className="flex justify-center w-full pb-12 md:pb-16">
        <hr className="border-edge w-[60%] max-w-[600px]" />
      </div>

      {/* Main Content */}
      <div className="bg-canvas py-16 md:py-20 w-full flex justify-center">
        <div className="max-w-[1200px] px-4 md:px-8 w-full">
          <div className="flex flex-col gap-12 items-center w-full">
            {/* #PHOTOFORAIR Project */}
            <div className="flex flex-col gap-8 items-center w-full">
              {/* Preset Sections */}
              <div className="flex flex-col gap-8 items-center w-full">
                <div className="w-full max-w-3xl px-2 md:px-0">
                  <h2 className="text-lg md:text-2xl font-semibold text-content mb-3 text-left">
                    {t("3 ลักษณะเด่นของ “ฤดูฝุ่นควัน” ในเชียงใหม่", "Three marks of the “haze season” in Chiang Mai")}
                  </h2>

                  <p className="text-base md:text-lg text-muted leading-[1.8] mb-4 text-left">
                    {t("ความสามารถพิเศษของคนที่อาศัยอยู่ในเชียงใหม่แบบผม คือสามารถที่จะบอกได้ว่าฝุ่นควันที่เห็นอยู่ตรงหน้านี้น่าจะมีค่า AQI เท่าไหร่ โดยสังเกตจากลักษณะของแสง สี และคอนทราสต์ที่มองเห็น และผมได้นำลักษณะเด่นเหล่านี้มาออกแบบ เป็น preset ชุด “CNXPM2.5” เพื่อให้ทุกคนได้สัมผัสกับ “ฤดูฝุ่นควัน” ในเชียงใหม่ผ่านภาพถ่ายของตัวเอง โดยมี 3 ลักษณะเด่นที่สำคัญดังนี้", "People who live in Chiang Mai, like me, have a special talent: we can tell roughly what the AQI is from the haze in front of us, by looking at the light, the colour and the contrast. I turned those marks into a preset set called “CNXPM2.5”, so that everyone can experience Chiang Mai's “haze season” through their own photographs. There are three main marks:")}
                  </p>
                </div>
                {/* Soft-Box from Haze */}
                <div className="w-full max-w-3xl px-2 md:px-0">
                  <h3 className="text-lg md:text-2xl font-semibold text-content mb-3 text-left">
                    {t("1.แสงนุ่ม ๆ จากฝุ่นควันที่ปกคลุม (Soft-Box from Haze)", "1. Soft light from the haze that covers everything (Soft-Box from Haze)")}
                  </h3>

                  <p className="text-base md:text-lg text-muted leading-[1.8] mb-4 text-left">
                    {t("ทุกวันนี้ ชีวิตชาวเชียงใหม่ในช่วงเดือนมีนาคม-พฤษภาคม รู้จักมักคุ้นกับสภาพอากาศระดับ 150 – 500 AQI เป็นอย่างดี เพราะบรรยากาศเช่นนี้ ปกคลุมเมืองเชียงใหม่ตั้งแต่เช้ายันเช้า กินข้าว ปวดขี้ ก็ต้องพบเจอกับฝุ่นนี้อย่างหลีกหนีไม่ได้ ด้วยสภาพการณ์อย่างนี้เอง มันจึงเปรียบเสมือนการใช้ Softbox ครอบคลุมดวงอาทิตย์อันร้อนแรงในหน้าแล้งเอาไว้ ทำให้ภาพที่คนเชียงใหม่เห็นค่อนข้างนุ่มนวล Low-contrast จนแทบขาดอากาศหายใจ", "These days, people in Chiang Mai know air of 150 to 500 AQI very well from March to May, because it covers the city from morning until morning. Eating a meal or running to the toilet, you meet this dust and cannot get away from it. It is like putting a softbox over the fierce dry-season sun: what people in Chiang Mai see is rather soft and low-contrast, to the point of hardly being able to breathe.")}
                  </p>

                  {/* Before/After Image Comparison */}
                  <div className="mb-4 rounded-lg overflow-hidden">
                    <ReactCompareImage
                      leftImage="/image/pfa/DSC00094-scaled.jpg"
                      rightImage="/image/pfa/DSC00094-1-scaled.jpg"
                      sliderLineWidth={3}
                      sliderLineColor="white"
                      handleSize={50}
                      hover={true}
                    />
                  </div>

                  <div className="bg-surface p-4 rounded-md border-l-4 border-edge">
                    <p className="text-sm font-semibold text-muted mb-2">
                      Creative tip
                    </p>
                    <p className="text-sm text-muted leading-[1.7]">
                      {t("ลองปรับภาพถ่ายของคุณที่สดใสด้วยการลด saturation และ exposure หลังจากใช้ CNXPM2.5 จะทำให้คุณได้ภาพถ่ายที่หม่นหมองเหมือนอยู่ในเชียงใหม่ในทุก ๆ วัน", "Try lowering the saturation and exposure of a bright photo after applying CNXPM2.5. You will get a gloomy picture, just like being in Chiang Mai every day.")}
                    </p>
                  </div>
                </div>

                {/* Warm Tone by Wildfire */}
                <div className="w-full max-w-3xl px-2 md:px-0">
                  <h3 className="text-lg md:text-2xl font-semibold text-content mb-3 text-left">
                    {t("2.โทนอุ่น ๆ จากไฟป่ายามพระอาทิตย์ตก (Warm Tone by Wildfire)", "2. Warm tones from wildfires at sunset (Warm Tone by Wildfire)")}
                  </h3>

                  <p className="text-base md:text-lg text-muted leading-[1.8] mb-4 text-left">
                    {t("อีกจุดเด่นสำคัญของ CNXPM2.5 คือสีเหลืองอบอวนอยู่ในจังหวัดเชียงใหม่ โดยได้รับแรงบัลดาลใจมากจากสีของท้องฟ้ายามเย็นและไฟป่าที่ไหม้อยู่บนดอยสุเทพ ทำให้ท้องฟ้าเชียงใหม่ปกคลุมไปด้วยสีเหลืองที่ดูเหมือตอนจบของหนังรักโรแมนติก แต่พระเอกต้องใส่หน้ากากอนามัยระหว่างจูบนางเอก", "Another important mark of CNXPM2.5 is the yellow that hangs over Chiang Mai. It was inspired by the colour of the evening sky and the wildfires burning on Doi Suthep, which cover the sky in a yellow that looks like the end of a romantic film, except that the hero has to wear a face mask while kissing the heroine.")}
                  </p>
                  {/* Before/After Image Comparison */}
                  <div className="mb-4 rounded-lg overflow-hidden">
                    <ReactCompareImage
                      leftImage="/image/pfa/DSC00084-scaled.jpg"
                      rightImage="/image/pfa/DSC00084-1-scaled.jpg"
                      sliderLineWidth={3}
                      sliderLineColor="white"
                      handleSize={50}
                      hover={true}
                    />
                  </div>
                  <div className="bg-surface p-4 rounded-md border-l-4 border-edge">
                    <p className="text-sm font-semibold text-muted mb-2">
                      Creative tip
                    </p>
                    <p className="text-sm text-muted leading-[1.7]">
                      {t("เพื่อที่จะทำให้ได้โทนสีเหลืองปนส้มคล้ายกับท้องฟ้ายามเย็นช่วงไฟป่าดอยสุเทพ แนะนำให้ปรับ Temp ไปที่ช่วง 5500 และ Tint ไปที่ช่วงสีเขียวเพิ่ม", "For an orange-yellow like the evening sky during the Doi Suthep wildfires, set Temp to around 5500 and move Tint further towards green.")}
                    </p>
                  </div>
                </div>

                {/* Faded Look by Air pollution */}
                <div className="w-full max-w-3xl px-2 md:px-0">
                  <h3 className="text-lg md:text-2xl font-semibold text-content mb-3 text-left">
                    {t("3.โทนหม่น ๆ จากฝุ่นควัน 500 AQI (Faded Look by Air pollution)", "3. Gloomy tones from 500 AQI haze (Faded Look by Air Pollution)")}
                  </h3>

                  <p className="text-base md:text-lg text-muted leading-[1.8] mb-4 text-left">
                    {t("faded look นี้จะเห็นได้เฉพาะช่วงที่ฝุ่นควันมีความหนาแน่นสูงหรือตั้งแต่ 500 AQI ขึ้นไป ลักษณะสำคัญคือ Faded look ที่ลอกแบบมาจนแทบจะถูกฟ้องลิขสิทธิ์จากฝุ่นควันอันลอยล่องไม่พร่องจากท้องฟ้าเชียงใหม่ ควันที่พร้อมร่วมทุกกิจกรรมที่คุณได้ทำ ไม่ว่าจะเดินซื้อเห็ดโคนในตลาดหรือใส่บาตรยามเช้า หรือกินข้าวตอนกลางวันหรือนอนฝันที่โรงเรียน หรือเวียนเทียนวันพระใหญ่ แน่นอนว่ามันจะทำให้ทุกภาพของคนดูเบา เหมือนทาทับด้วยสีเทาบาง ๆ ไว้ จนใครเห็นภาพจำต้องไอ เพราะมันไปสะกิดต่อมอะไรในลำคอ และโพรงจมูก", "You only see this faded look when the haze is very dense, at 500 AQI and above. It is copied so closely that the haze, which never leaves the Chiang Mai sky, could almost sue for copyright. This is smoke that joins in everything you do: buying termite mushrooms at the market, giving alms in the morning, eating lunch, dreaming at school, or walking with candles around the temple on a holy day. It makes every picture look light, as if brushed over with thin grey, until anyone who sees it has to cough, because it tickles something in the throat and the nose.")}
                  </p>
                  {/* Before/After Image Comparison */}
                  <div className="mb-4 rounded-lg overflow-hidden">
                    <ReactCompareImage
                      leftImage="/image/pfa/DSC00527-2-scaled.jpg"
                      rightImage="/image/pfa/DSC00527-1-scaled.jpg"
                      sliderLineWidth={3}
                      sliderLineColor="white"
                      handleSize={50}
                      hover={true}
                    />
                  </div>
                  <div className="bg-surface p-4 rounded-md border-l-4 border-edge">
                    <p className="text-sm font-semibold text-muted mb-2">
                      Creative tip
                    </p>
                    <p className="text-sm text-muted leading-[1.7]">
                      {t("preset นี้จะเหมาะเจาะอย่างยิ่งกับภาพ Landscape ที่ไม่ได้มีผู้คนเป็นจุดสนใจ เพราะด้านบนของภาพมีการเพิ่ม dehaze", "This preset is perfect for landscapes where people are not the point of interest, because dehaze is added to the top of the picture.")}
                    </p>
                  </div>
                </div>
              </div>

              {/* CTA Button after Presets */}
              <div className="flex justify-center w-full my-8">
                <CTAButton />
              </div>

              <div className="flex justify-center w-full pt-12 md:pt-16">
                <hr className="border-edge w-[60%] max-w-[600px]" />
              </div>

              {/* Campaign Call to Action */}
              <div className="flex flex-col gap-6 items-start w-full max-w-3xl mx-auto px-4 md:px-0">
                <h2 className="text-xl md:text-2xl font-semibold text-content text-center w-full">
                  {t("ตัวอย่างภาพที่ใช้ CNXPM2.5", "Photos made with CNXPM2.5")}
                </h2>
                <p className="text-base md:text-lg text-muted leading-[1.8] text-left">
                  {t("สามารถใช้ preset ตัวนี้แล้ว tag #cnxpm25 และ #photoforair ใน instagram ได้เลย", "Use the preset, then tag #cnxpm25 and #photoforair on Instagram")}
                </p>
                {/* The third-party feed now refuses to be embedded, so link to Instagram instead. */}
                <a
                  href="https://www.instagram.com/explore/tags/photoforair/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full border border-edge bg-canvas text-sm font-semibold text-content hover:bg-surface transition-colors self-center"
                >
                  {t("ดูภาพ #photoforair บน Instagram", "See #photoforair photos on Instagram")}
                </a>

                {/* Final CTA Button */}
                <div className="flex justify-center w-full mt-8">
                  <CTAButton />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
