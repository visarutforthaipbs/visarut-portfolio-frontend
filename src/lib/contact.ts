import { translator, type Locale } from "@/lib/i18n";

export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string;
}

interface ContactApiResponse {
  sent?: boolean;
  message?: string;
}

export async function submitContactForm(data: ContactFormData, locale: Locale = "th"): Promise<void> {
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, locale }),
  });

  const result = (await response.json().catch(() => ({}))) as ContactApiResponse;

  if (!response.ok || !result.sent) {
    throw new Error(result.message || translator(locale)("ไม่สามารถส่งข้อความได้ในขณะนี้", "The message could not be sent right now"));
  }
}

export function createContactMailto(data: ContactFormData, locale: Locale = "th"): string {
  const t = translator(locale);
  const params = new URLSearchParams({
    subject: `[Portfolio] ${data.subject}`,
    body: `${t("ชื่อ", "Name")}: ${data.name}\n${t("อีเมล", "Email")}: ${data.email}\n\n${data.message}`,
  });

  return `mailto:visarut298@gmail.com?${params.toString()}`;
}
