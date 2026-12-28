/**
 * Records in Google Analytics that someone reached out. Only the method is sent:
 * never a name, address or message. GA4 adds the page by itself.
 */
export function trackContact(method: "form" | "email" | "phone") {
  window.gtag?.("event", method === "form" ? "generate_lead" : "contact_click", { method });
}
