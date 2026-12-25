"use client";

import { useState, useEffect, useRef } from "react";
import { X, Send, CheckCircle2, Mail, Phone } from "lucide-react";
import { fieldInputClass, fieldLabelClass } from "@/components/ui/formStyles";
import { createContactMailto, submitContactForm } from "@/lib/contact";
import { useLocale } from "@/hooks/useLocale";

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ContactModal({ isOpen, onClose }: ContactModalProps) {
  const { locale, t } = useLocale();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    website: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const focusable = () => Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button, a[href], input, textarea') || []).filter(el => !el.hasAttribute("disabled") && el.getClientRects().length > 0);
    focusable()[0]?.focus();
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const elements = focusable();
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (!first) { event.preventDefault(); return; }
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", trapFocus);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", trapFocus);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus("idle");
    setErrorMessage("");

    try {
      await submitContactForm(formData, locale);
      setSubmitStatus("success");
      setFormData({ name: "", email: "", subject: "", message: "", website: "" });
      setTimeout(() => {
        setSubmitStatus("idle");
        onClose();
      }, 2500);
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
    <div
      ref={dialogRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-lg bg-canvas border border-edge rounded-3xl shadow-2xl overflow-hidden z-10 my-auto p-6 md:p-8 flex flex-col gap-6">
        <div className="flex items-center justify-between pb-3 border-b border-edge/60">
          <div>
            <h3 id="contact-modal-title" className="text-lg font-bold text-content leading-tight">{t("ติดต่องาน & สอบถาม", "Contact about work")}</h3>
            <span className="text-sm text-muted">{t("วิศรุต แสนคำ", "Visarut Sankham")} • Visual Storyteller &amp; Producer</span>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 min-h-[44px] min-w-[44px] text-dim hover:text-content hover:bg-surface rounded-full transition-colors flex items-center justify-center"
            aria-label={t("ปิดหน้าต่างติดต่อ", "Close contact window")}
          >
            <X size={18} />
          </button>
        </div>

        {submitStatus === "success" ? (
          <div className="py-8 text-center flex flex-col items-center gap-3">
            <div className="p-3 bg-green-500/10 text-accent rounded-full">
              <CheckCircle2 size={32} />
            </div>
            <h4 className="text-base font-bold text-content">{t("ส่งข้อความสำเร็จ!", "Message sent")}</h4>
            <p className="text-sm text-muted max-w-xs">
              {t("ขอบคุณที่สนใจร่วมงาน เราจะติดต่อกลับทางอีเมลของคุณโดยเร็วที่สุด", "Thank you for your interest in working together. I will reply by email as soon as I can.")}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="absolute -left-[9999px]" aria-hidden="true">
              <label htmlFor="contact-website">{t("เว็บไซต์", "Website")}</label>
              <input
                id="contact-website"
                name="website"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            {submitStatus === "error" && (
              <div className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger" role="alert" aria-live="assertive">
                <p>{errorMessage}</p>
                <a
                  href={createContactMailto(formData, locale)}
                  className="mt-1 inline-block font-semibold underline underline-offset-2"
                >
                  {t("เปิดแอปอีเมลเพื่อส่งโดยตรง", "Open your email app to send it directly")}
                </a>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className={fieldLabelClass}>{t("ชื่อ / องค์กร", "Name / organisation")}</label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder={t("ชื่อ-นามสกุล หรือ หน่วยงาน", "Your full name or organisation")}
                  className={fieldInputClass}
                />
              </div>
              <div>
                <label htmlFor="contact-email" className={fieldLabelClass}>{t("อีเมล", "Email")}</label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="yourname@domain.com"
                  className={fieldInputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-subject" className={fieldLabelClass}>{t("หัวข้อ", "Subject")}</label>
              <input
                id="contact-subject"
                type="text"
                required
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder={t("เช่น ถ่ายภาพ / พัฒนาเว็บ / ผลิตวิดีโอ", "e.g. photography / web development / video")}
                className={fieldInputClass}
              />
            </div>

            <div>
              <label htmlFor="contact-message" className={fieldLabelClass}>{t("รายละเอียดข้อความ", "Message")}</label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder={t("ข้อความหรือรายละเอียดโครงการที่ต้องการหารือ...", "Your message, or details of the project you want to discuss...")}
                className={`${fieldInputClass} resize-y`}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 bg-content text-canvas font-semibold rounded-full min-h-[44px] text-sm hover:opacity-90 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-50 mt-1"
            >
              <Send size={14} />
              <span>{isSubmitting ? t("กำลังส่งข้อความ...", "Sending...") : t("ส่งข้อความ", "Send message")}</span>
            </button>
          </form>
        )}

        <div className="pt-3 border-t border-edge/60 flex flex-wrap items-center justify-between gap-2 text-sm text-dim">
          <span className="flex items-center gap-1">
            <Mail size={12} /> visarut298@gmail.com
          </span>
          <span className="flex items-center gap-1">
            <Phone size={12} /> 062-728-3058
          </span>
        </div>
      </div>
    </div>
  );
}
