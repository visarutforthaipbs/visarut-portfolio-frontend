"use client";

import { ArrowRight, Mail, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { Layout, PageHeader } from "@/components/layout";
import { fieldInputClass, fieldLabelClass } from "@/components/ui/formStyles";
import { siteConfig } from "@/lib/config";
import Link from "next/link";
import { useLocale } from "@/hooks/useLocale";
import { createContactMailto, submitContactForm } from "@/lib/contact";

export default function ContactClient({ initialSubject = "" }: { initialSubject?: string }) {
  const { locale, t } = useLocale();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: initialSubject,
    message: "",
    website: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");

  // ?project= prefill is read client-side so /contact can be statically
  // rendered (keeps <title>/<meta description> inside <head> — UX-009).
  useEffect(() => {
    if (initialSubject) return;
    const project = new URLSearchParams(window.location.search).get("project");
    if (project) {
      setFormData((prev) => (prev.subject ? prev : { ...prev, subject: project.slice(0, 200) }));
    }
  }, [initialSubject]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus("idle");
    setErrorMessage("");

    try {
      await submitContactForm(formData, locale);
      setSubmitStatus("success");
      setFormData({ name: "", email: "", subject: "", message: "", website: "" });
      setTimeout(() => setSubmitStatus("idle"), 10000);
    } catch (error) {
      setSubmitStatus("error");
      setErrorMessage(
        error instanceof Error ? error.message : t("ไม่สามารถส่งข้อความได้ในขณะนี้", "The message could not be sent right now")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      <PageHeader
        title={t("ติดต่อ", "Contact")}
        lead={t("เล่าโจทย์งาน ภาพที่อยากสื่อ หรือรายละเอียดโปรเจกต์ได้เลย เราจะคุยกันให้ชัดก่อนเริ่มผลิตงาน", "Tell me the brief, what you want to get across, or the details of your project. We will talk it through before any production starts.")}
      />

      <section
        className="bg-canvas max-w-6xl mx-auto w-full px-5 pb-16 md:px-6 md:pb-24"
        role="region"
        aria-label={t("ส่งข้อความ", "Send a message")}
      >
        <div className="mx-auto grid w-full max-w-6xl gap-12 border-t border-edge pt-10 md:grid-cols-[minmax(0,1fr)_320px] md:gap-16 md:pt-14">
          <div className="flex min-w-0 flex-col gap-8">
            <div className="flex flex-col gap-2">
              <h2 className="text-xl md:text-2xl font-bold text-content tracking-tight">
                {t("ส่งข้อความ", "Send a message")}
              </h2>
              <p className="max-w-xl text-sm leading-7 text-muted">
                {t("ใช้ฟอร์มนี้สำหรับงานถ่ายภาพ วิดีโอ เว็บไซต์ กราฟิก หรือโปรเจกต์สื่อสารที่ต้องการทีมผลิตเนื้อหา", "Use this form for photography, video, websites, graphics, or communication projects that need a content production team.")}
              </p>
            </div>

            {submitStatus === "success" && (
              <div role="alert" aria-live="polite">
                <span className="text-sm font-medium text-accent">
                  {t("ส่งข้อความสำเร็จ เราจะติดต่อกลับโดยเร็ว", "Message sent. I will get back to you soon.")}
                </span>
              </div>
            )}

            {submitStatus === "error" && (
              <div role="alert" aria-live="polite">
                <span className="text-sm font-medium text-danger">
                  {errorMessage}
                </span>
                <div>
                  <a
                    href={createContactMailto(formData, locale)}
                    className="text-sm text-content underline underline-offset-4"
                  >
                    {t("เปิดแอปอีเมลเพื่อส่งโดยตรง", "Open your email app to send it directly")}
                  </a>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="w-full">
              <div className="flex w-full flex-col gap-5">
                <div className="absolute -left-[9999px]" aria-hidden="true">
                  <label htmlFor="website">{t("เว็บไซต์", "Website")}</label>
                  <input
                    id="website"
                    name="website"
                    value={formData.website}
                    onChange={handleInputChange}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>
                <div>
                  <label htmlFor="name" className={fieldLabelClass}>{t("ชื่อ", "Name")}</label>
                  <input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder={t("ชื่อ-นามสกุล หรือหน่วยงาน", "Your full name or organisation")}
                    autoComplete="name"
                    minLength={2}
                    maxLength={100}
                    className={fieldInputClass}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="email" className={fieldLabelClass}>{t("อีเมล", "Email")}</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="yourname@domain.com"
                    autoComplete="email"
                    maxLength={254}
                    className={fieldInputClass}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="subject" className={fieldLabelClass}>{t("หัวข้อ", "Subject")}</label>
                  <input
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    placeholder={t("เช่น ถ่ายภาพ / พัฒนาเว็บ / ผลิตวิดีโอ", "e.g. photography / web development / video")}
                    minLength={2}
                    maxLength={160}
                    className={fieldInputClass}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="message" className={fieldLabelClass}>{t("ข้อความ", "Message")}</label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    placeholder={t("ข้อความ (อย่างน้อย 10 ตัวอักษร)", "Your message (at least 10 characters)")}
                    minLength={10}
                    maxLength={5000}
                    rows={5}
                    className={`${fieldInputClass} resize-y`}
                    required
                  />
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="group inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full bg-content px-6 py-3 text-sm font-semibold text-canvas transition-[opacity,transform] hover:opacity-85 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span>{isSubmitting ? t("กำลังส่ง...", "Sending...") : t("ส่งข้อความ", "Send message")}</span>
                    <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            </form>
          </div>

          <aside
            className="flex min-w-0 flex-col gap-8 border-t border-edge pt-8 md:border-l md:border-t-0 md:pl-10 md:pt-0"
            aria-label={t("ช่องทางติดต่อ", "Contact details")}
          >
            <div className="flex flex-col gap-2">
              <h2 className="text-xl md:text-2xl font-bold text-content tracking-tight">
                {t("ช่องทางติดต่อ", "Contact details")}
              </h2>
              <p className="text-sm leading-7 text-muted">
                {t("ถ้าต้องการคุยเร็ว ส่งอีเมลหรือโทรได้โดยตรง", "For a quicker answer, email or call directly.")}
              </p>
            </div>

            <div className="flex flex-col gap-5">
              <Link
                href="mailto:visarut298@gmail.com"
                className="group flex items-start gap-3 border-b border-edge pb-5"
              >
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-surface text-content">
                  <Mail size={16} aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="text-sm text-muted">{t("อีเมล", "Email")}</span>
                  <span className="break-words text-sm font-medium text-content transition-colors group-hover:text-muted md:text-[1rem]">
                    visarut298@gmail.com
                  </span>
                </span>
              </Link>

              <Link
                href="tel:+66627283058"
                className="group flex items-start gap-3 border-b border-edge pb-5"
              >
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-surface text-content">
                  <Phone size={16} aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="text-sm text-muted">{t("โทรศัพท์", "Phone")}</span>
                  <span className="text-sm font-medium text-content transition-colors group-hover:text-muted md:text-[1rem]">
                    {siteConfig.social.phoneDisplay}
                  </span>
                </span>
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </Layout>
  );
}
