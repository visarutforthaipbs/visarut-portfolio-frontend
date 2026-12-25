import { Layout, PageHeader } from "@/components/layout";
import { PhotoForAirLink } from "@/components/portfolio/PhotoForAirLink";
import { workExperience, awards } from "@/constants/data";
import { awardsEn, workExperienceEn } from "@/constants/data.en";
import { translator, type Locale } from "@/lib/i18n";
import { ExperienceItem } from "@/components/ui/ExperienceItem";

export default function AboutClient({ locale }: { locale: Locale }) {
  const t = translator(locale);
  const jobs = locale === "en" ? workExperienceEn : workExperience;
  const prizes = locale === "en" ? awardsEn : awards;
  return (
    <Layout>
      <PageHeader
        title={t("เกี่ยวกับผู้ผลิต", "About")}
        lead={t(
          "วิศรุต แสนคำ ผู้ผลิตสื่อหลายรูปแบบ โดยมีความเชี่ยวชาญเป็นพิเศษกับภาคประชาสังคม องค์กรพัฒนาเอกชน และสถาบันการศึกษามากกว่า ซึ่งเขาได้ร่วมทำงานมายาวนานกว่า 10 ปี (ตั้งแต่ปี พ.ศ. 2560) โดยการทำงานของวิศรุตมุ่งมั่นในการเล่าเรื่องประเด็นทางสังคมผ่านงานสื่อที่เหมาะสมกับเนื้อหา เพื่อส่งเสริมการรับรู้และขับเคลื่อนการเปลี่ยนแปลงเชิงสังคม",
          "Visarut Sankham is a media producer who works in many formats, with particular experience with civil society, non-governmental organisations and educational institutions, which he has worked with since 2017. His work sets out to tell stories about social issues in whatever medium suits the content, to raise awareness and help move social change forward."
        )}
      />

      {/* Experience */}
      <section
        className="max-w-6xl w-full mx-auto px-5 md:px-6 py-8 md:py-12"
        role="region"
        aria-label={t("ประสบการณ์", "Experience")}
      >
        <div className="max-w-3xl">
          <div className="flex flex-col gap-8">
            <h2 className="text-xl md:text-2xl font-bold text-content tracking-tight">
              {t("ประสบการณ์", "Experience")}
            </h2>
            <div className="flex flex-col gap-4">
              {jobs.map((job, index) => (
                <ExperienceItem key={index} {...job} locale={locale} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Awards */}
      <section
        className="max-w-6xl w-full mx-auto px-5 md:px-6 py-8 md:py-12"
        role="region"
        aria-label={t("รางวัล", "Awards")}
      >
        <div className="max-w-3xl">
          <div className="flex flex-col gap-8">
            <h2 className="text-xl md:text-2xl font-bold text-content tracking-tight">
              {t("รางวัล", "Awards")}
            </h2>
            <div className="flex flex-col gap-6">
              {prizes.map((award, index) => (
                <div
                  key={index}
                  className="flex justify-between items-start py-2 flex-wrap gap-2"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm md:text-base font-medium text-content">
                      {award.title}
                    </span>
                    <span className="text-sm text-muted">
                      {award.organization}
                      {award.category && t(` — ${award.category}`, `, ${award.category}`)}
                    </span>
                  </div>
                  <span className="text-sm text-dim shrink-0">
                    {award.year}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="personal-title" className="max-w-6xl w-full mx-auto px-5 md:px-6 pt-8 md:pt-12 pb-16 md:pb-24">
        <div className="max-w-3xl flex flex-col gap-8">
          <h2 id="personal-title" className="text-xl md:text-2xl font-bold text-content tracking-tight">
            {t("โครงการส่วนตัว", "Personal project")}
          </h2>
          <PhotoForAirLink />
        </div>
      </section>
    </Layout>
  );
}
